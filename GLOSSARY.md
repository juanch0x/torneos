# Programación del torneo | Tournament Scheduling

Organizar un torneo de pelota paleta jugado en una única cancha compartida: quién juega contra quién, y cuándo.

Cada término se escribe `Español | English`. El término en español es el canónico al conversar y en la interfaz; el término en inglés es el que se usa en el código, los commits, los PRs y las ADR. Son el mismo concepto, no sinónimos.

## Lenguaje

### Tiempo

**Período del torneo | Tournament period**:
El rango de fechas, de la primera a la última, en el que se juega el torneo.
_Evitar_: Duración del torneo, rango de fechas

**Disponibilidad de la cancha | Court availability**:
Las horas de cada día en las que la cancha física existe y puede recibir un partido; normalmente son las mismas para todas las fechas del Período del torneo. No tiene selección de días de la semana. Ni la generación automática ni un movimiento manual pueden ubicar un partido fuera de ella.
_Evitar_: Horario de la cancha, horario de apertura, horario del torneo

**Horario del torneo | Tournament hours**:
Las horas de cada día, siempre dentro de la Disponibilidad de la cancha, que usa la generación automática para ubicar partidos. Un movimiento manual puede salir de ellas.
_Evitar_: Ventana automática, horario de la cancha, duración del torneo

**Horario del torneo por día | Tournament day hours**:
Una fecha puntual, siempre dentro de los Días del torneo, cuyo Horario del torneo reemplaza al general solo en esa fecha: con un horario distinto ("Horario distinto"), siempre dentro de la Disponibilidad de la cancha de esa fecha, o sin partidos ("Sin partidos").
_Evitar_: Día especial, override, excepción, cancha cerrada

**Días del torneo | Tournament days**:
Los días de la semana en los que se juega el torneo.
_Evitar_: Días automáticos, días de juego

### Parejas

**Restricción de pareja | Pair restriction**:
Un rango de fecha y hora en el que una pareja determinada no puede jugar.
_Evitar_: Ventana de indisponibilidad, restricción de disponibilidad
