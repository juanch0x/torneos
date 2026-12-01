# Tournament Scheduling

Organizing a pelota-paleta tournament played on a single shared court: who plays whom, and when.

## Language

### Time

**Tournament period**:
The range of dates, from first to last, in which the tournament is played.
UI: "Período del torneo".
_Avoid_: Tournament duration, date range

**Court availability**:
The daily hours in which the physical court exists and can host a match, normally the same for every date of the Tournament period. It has no weekday selection. Neither automatic generation nor a manual move may place a match outside it.
UI: "Disponibilidad de la cancha".
_Avoid_: Court hours, opening hours, tournament hours

**Tournament hours**:
The daily hours, always inside Court availability, that automatic generation uses to place matches. A manual move may leave them.
UI: "Horario del torneo".
_Avoid_: Automatic window, court hours, tournament duration

**Tournament day hours**:
A specific date, always one that falls on the Tournament days, whose Tournament hours replace the general ones for that date only: either different hours, always inside that date's Court availability, or no matches at all.
UI: "Horario del torneo por día", with the options "Horario distinto" and "Sin partidos".
_Avoid_: Special day, override, exception, court closed

**Tournament days**:
The weekdays on which the tournament is played.
UI: "Días del torneo".
_Avoid_: Automatic weekdays, playing days

### Pairs

**Pair restriction**:
A date-time range in which a specific pair cannot play.
_Avoid_: Unavailability window, availability constraint
