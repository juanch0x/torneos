import { describe, expect, it } from 'vitest'
import { readySample as sample } from './fixtures/v2Tournament'
import { generateV2Calendar } from '../v2Generation'
import { applyV2Configuration, getV2ConfigurationDraft, v2ConfigurationIssues } from '../v2Configuration'
import type { TournamentDayHours } from '../types'

// 2026-10-05 is a Monday, 2026-10-06 a Tuesday.
function source() {
  const t = sample()
  t.calendar = { startDate: '2026-10-05', endDate: '2026-10-06', defaultWindow: { startsAt: '15:00', endsAt: '23:00' }, overrides: [] }
  t.slots = []; t.categories[0].matches = []
  t.fixtureSettings = { matchDurationMinutes: 30, automaticWindow: { startsAt: '18:00', endsAt: '22:00' }, automaticWeekdays: [1, 2, 3, 4, 5] }
  return t
}
function firstMatchStart(t: ReturnType<typeof source>) {
  const result = generateV2Calendar(t)
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error('generation failed')
  return new Date(result.document.categories[0].matches[0].scheduledAt!)
}

describe('tournament day hours in automatic generation', () => {
  it('uses the date-specific hours instead of the general tournament hours', () => {
    const t = source()
    t.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'custom', startsAt: '20:30', endsAt: '21:00' }]
    const start = firstMatchStart(t)
    expect([start.getDate(), start.getHours(), start.getMinutes()]).toEqual([5, 20, 30])
  })

  it('places no matches on a date marked without matches', () => {
    const t = source()
    t.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'closed' }]
    const start = firstMatchStart(t)
    expect([start.getDate(), start.getHours()]).toEqual([6, 18])
  })

  it('may extend beyond the general tournament hours but never beyond court availability', () => {
    const wider = source()
    wider.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'custom', startsAt: '22:30', endsAt: '23:00' }]
    const start = firstMatchStart(wider)
    expect([start.getDate(), start.getHours(), start.getMinutes()]).toEqual([5, 22, 30])

    const outsideCourt = source()
    outsideCourt.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'custom', startsAt: '23:00', endsAt: '23:30' }]
    const next = firstMatchStart(outsideCourt)
    expect([next.getDate(), next.getHours()]).toEqual([6, 18])
  })

  it('ignores an entry on a date that is not one of the tournament days', () => {
    const t = source()
    t.fixtureSettings!.automaticWeekdays = [2]
    t.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'custom', startsAt: '18:00', endsAt: '18:30' }]
    const start = firstMatchStart(t)
    expect([start.getDate(), start.getHours()]).toEqual([6, 18])
  })
})

const draft = { startDate: '2026-10-05', endDate: '2026-10-06', opensAt: '15:00', closesAt: '23:00', tournamentOpensAt: '18:00', tournamentClosesAt: '22:00', duration: '30', automaticWeekdays: [1, 2, 3, 4, 5] }

describe('tournament day hours in the configuration', () => {
  it('saves the entries and reads them back into the draft', () => {
    const entries: TournamentDayHours[] = [{ date: '2026-10-05', kind: 'custom', startsAt: '19:00', endsAt: '20:00' }, { date: '2026-10-06', kind: 'closed' }]
    const result = applyV2Configuration(source(), { ...draft, tournamentDayHours: entries })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.document.fixtureSettings!.tournamentDayHours).toEqual(entries)
    expect(getV2ConfigurationDraft(result.document).tournamentDayHours).toEqual(entries)
  })

  function rejected(entries: TournamentDayHours[], changes: Partial<typeof draft> = {}) {
    const result = applyV2Configuration(source(), { ...draft, ...changes, tournamentDayHours: entries })
    expect(result.ok).toBe(false)
    return result.ok ? [] : (result.issues ?? []).filter(issue => issue.path.startsWith('tournamentDayHours'))
  }

  it('blocks saving hours outside court availability', () => {
    expect(rejected([{ date: '2026-10-05', kind: 'custom', startsAt: '14:00', endsAt: '19:00' }])).toHaveLength(1)
  })

  it('blocks saving a date outside the tournament period, also after shortening the period', () => {
    expect(rejected([{ date: '2026-10-07', kind: 'closed' }])).toHaveLength(1)
    expect(rejected([{ date: '2026-10-06', kind: 'closed' }], { endDate: '2026-10-05' })).toHaveLength(1)
  })

  it('blocks saving a date that is not one of the tournament days, also after changing them', () => {
    expect(rejected([{ date: '2026-10-05', kind: 'closed' }], { automaticWeekdays: [2] })).toHaveLength(1)
  })

  it('explains which condition each blocked entry breaks', () => {
    // 2026-10-10 is a Saturday.
    const messages = (entries: TournamentDayHours[], changes: Partial<typeof draft> = {}) => rejected(entries, changes).map(issue => issue.message)
    expect(messages([{ date: '2026-10-10', kind: 'closed' }], { endDate: '2026-10-10' })).toEqual([
      'Horario del torneo por día sábado 10/10/2026: el sábado no es un día del torneo (se juega lunes, martes, miércoles, jueves y viernes). Quitalo o agregá el sábado.',
    ])
    expect(messages([{ date: '2026-10-05', kind: 'custom', startsAt: '14:00', endsAt: '19:00' }])).toEqual([
      'Horario del torneo por día lunes 05/10/2026: 14:00–19:00 queda fuera de la disponibilidad de la cancha (15:00–23:00).',
    ])
    expect(messages([{ date: '2026-10-07', kind: 'closed' }])).toEqual([
      'Horario del torneo por día miércoles 07/10/2026: queda fuera del período del torneo (05/10/2026–06/10/2026). Quitalo o ampliá el período.',
    ])
  })

  it('blocks saving two entries for the same date', () => {
    expect(rejected([{ date: '2026-10-05', kind: 'closed' }, { date: '2026-10-05', kind: 'custom', startsAt: '18:00', endsAt: '19:00' }])).toHaveLength(1)
  })

  it('blocks saving hours whose end is not after their start', () => {
    expect(rejected([{ date: '2026-10-05', kind: 'custom', startsAt: '20:00', endsAt: '19:00' }])).toHaveLength(1)
  })
})

describe('tournament day hours in the configuration issues', () => {
  it('warns about stored entries that no longer apply, without removing them', () => {
    const t = source()
    t.fixtureSettings!.automaticWeekdays = [1]
    t.fixtureSettings!.tournamentDayHours = [{ date: '2026-10-05', kind: 'closed' }, { date: '2026-10-06', kind: 'closed' }, { date: '2026-10-09', kind: 'closed' }]
    const warnings = v2ConfigurationIssues(t).filter(issue => issue.kind === 'tournament-day-hours')
    expect(warnings.map(issue => issue.id)).toEqual(['2026-10-06', '2026-10-09'])
    expect(t.fixtureSettings!.tournamentDayHours).toHaveLength(3)
  })
})
