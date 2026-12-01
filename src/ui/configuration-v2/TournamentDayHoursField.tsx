import { ActionIcon, Alert, Button, Group, Paper, Select, Stack, Text, TextInput } from '@mantine/core'
import type { TournamentDayHours } from '../../domain/types'
import { HourEntryInput } from '../read-v2/HourEntryInput'
import { INPUT_LABEL_OFFSET, PlusIcon, TrashIcon, WarningIcon } from '../icons'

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
    <Text size="md" fw={500}>Horario del torneo por día</Text>
    <Text size="xs" c="dimmed">Reemplaza el horario del torneo en una fecha puntual. Solo afecta a la generación automática.</Text>
    {!!errors.length && <Alert icon={<WarningIcon />} color="red" title="Revisá los horarios por día">
      <Stack gap={2}>{errors.map(message => <Text key={message} size="sm">{message}</Text>)}</Stack>
    </Alert>}
    {value.map((entry, index) => <Paper key={index} withBorder radius="md" p="sm">
      <Group align="flex-start" gap="sm" wrap="nowrap" aria-label={`Horario del torneo por día ${index + 1}`} role="group">
        {/* Fields wrap on narrow screens; the remove button stays pinned to the right. */}
        <Group align="flex-start" gap="sm" wrap="wrap" miw={0} style={{ flex: 1 }}>
          <TextInput label="Fecha" withAsterisk type="date" value={entry.date} min={period.startDate || undefined} max={period.endDate || undefined} disabled={disabled} w={{ base: '100%', xs: 170 }}
            onBlur={onBlur} onChange={event => update(index, { ...entry, date: event.currentTarget.value })} />
          <Select label="Tipo" withAsterisk data={kindOptions} value={entry.kind} allowDeselect={false} disabled={disabled} w={{ base: '100%', xs: 190 }}
            onBlur={onBlur} onChange={kind => kind && setKind(index, kind as Kind)} />
          {entry.kind === 'custom' && <>
            <HourEntryInput label="Desde" value={entry.startsAt} disabled={disabled} onBlur={onBlur} onChange={startsAt => update(index, { ...entry, startsAt })} />
            <HourEntryInput label="Hasta" value={entry.endsAt} allow24 disabled={disabled} onBlur={onBlur} onChange={endsAt => update(index, { ...entry, endsAt })} />
          </>}
        </Group>
        {!disabled && <ActionIcon variant="subtle" color="red" size="input-md" mt={INPUT_LABEL_OFFSET} aria-label={`Quitar horario del ${entry.date || 'día sin fecha'}`}
          onClick={() => { onChange(value.filter((_, i) => i !== index)); onBlur() }}><TrashIcon size={18} /></ActionIcon>}
      </Group>
    </Paper>)}
    {!disabled && <Group><Button type="button" variant="subtle" leftSection={<PlusIcon size={16} />} onClick={() => onChange([...value, { date: '', kind: 'custom', startsAt: defaultHours.startsAt, endsAt: defaultHours.endsAt }])}>Agregar horario por día</Button></Group>}
  </Stack>
}
