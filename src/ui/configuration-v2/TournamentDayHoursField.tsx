import { Alert, Button, Group, Select, Stack, Text, TextInput } from '@mantine/core'
import type { TournamentDayHours } from '../../domain/types'
import { HourEntryInput } from '../read-v2/HourEntryInput'
import { WarningIcon } from '../icons'

type Kind = TournamentDayHours['kind']
const kindOptions = [{ value: 'custom', label: 'Horario distinto' }, { value: 'closed', label: 'Sin partidos' }]

/** Date-specific Tournament hours. Errors are shown together, above the list, so they are easy to spot. */
export function TournamentDayHoursField({ value, disabled, defaultHours, period, errors, onChange, onBlur }: {
  value: TournamentDayHours[]; disabled: boolean
  defaultHours: { startsAt: string; endsAt: string }; period: { startDate: string; endDate: string }
  errors: string[]; onChange: (value: TournamentDayHours[]) => void; onBlur: () => void
}) {
  const update = (index: number, entry: TournamentDayHours) => onChange(value.map((current, i) => i === index ? entry : current))
  const setKind = (index: number, kind: Kind) => {
    const { date } = value[index]
    update(index, kind === 'closed' ? { date, kind } : { date, kind, startsAt: defaultHours.startsAt, endsAt: defaultHours.endsAt })
  }
  return <Stack gap="xs" mt="sm">
    <Text size="sm" fw={500}>Horario del torneo por día</Text>
    <Text size="xs" c="dimmed">Reemplaza el horario del torneo en una fecha puntual. Solo afecta a la generación automática.</Text>
    {!!errors.length && <Alert icon={<WarningIcon />} color="red" title="Revisá los horarios por día">
      <Stack gap={2}>{errors.map(message => <Text key={message} size="sm">{message}</Text>)}</Stack>
    </Alert>}
    {value.map((entry, index) => <Group key={index} align="flex-end" gap="sm" wrap="wrap" aria-label={`Horario del torneo por día ${index + 1}`} role="group">
      <TextInput label="Fecha" type="date" value={entry.date} min={period.startDate || undefined} max={period.endDate || undefined} disabled={disabled}
        onBlur={onBlur} onChange={event => update(index, { ...entry, date: event.currentTarget.value })} />
      <Select label="Tipo" data={kindOptions} value={entry.kind} allowDeselect={false} disabled={disabled}
        onBlur={onBlur} onChange={kind => kind && setKind(index, kind as Kind)} />
      {entry.kind === 'custom' && <>
        <HourEntryInput label="Desde" value={entry.startsAt} disabled={disabled} onBlur={onBlur} onChange={startsAt => update(index, { ...entry, startsAt })} />
        <HourEntryInput label="Hasta" value={entry.endsAt} allow24 disabled={disabled} onBlur={onBlur} onChange={endsAt => update(index, { ...entry, endsAt })} />
      </>}
      <Button type="button" variant="subtle" color="red" disabled={disabled} onClick={() => { onChange(value.filter((_, i) => i !== index)); onBlur() }}>Quitar</Button>
    </Group>)}
    {!disabled && <Group><Button type="button" variant="light" onClick={() => onChange([...value, { date: '', kind: 'custom', startsAt: defaultHours.startsAt, endsAt: defaultHours.endsAt }])}>+ Agregar horario por día</Button></Group>}
  </Stack>
}
