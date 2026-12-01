# Tournament day hours are separate from court exceptions

Organizers need some dates to use different Tournament hours, for example a Friday that ends early because of a dinner. The model already has per-date court exceptions (`calendar.overrides`), and reusing them would have been the smallest change. We decided to model Tournament day hours as a separate, tournament-level concept that replaces the general Tournament hours on a specific date. Court exceptions describe the physical court, so they also block manual moves. Tournament day hours only steer automatic generation, so the organizer can still move a match by hand into time the court has open.

## Consequences

- A Tournament day hours entry must fit inside that date's Court availability and must fall on one of the Tournament days. It can never add a playing day.
- Later changes to the general hours, period, or Tournament days never delete entries. Entries that fall out of range are ignored, and the organizer sees a warning.
- Like the rest of the configuration, entries can only be edited before the first generation.
