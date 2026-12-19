# Profecías curadas

Un archivo por libro: `<OSIS>.json` (por ejemplo `Isa.json`). Numeración **BSB** (`data/generated/canon.json`).
Validación: `npm run check:prophecies` (o `npm run check:prophecies -- Isa Jer`).

Cada entrada es **una profecía**, no un versículo. Varios versículos que hablan del mismo
anuncio forman una sola entrada con uno o varios pasajes.

```json
{
  "book": "Isa",
  "prophecies": [
    {
      "id": "Isa-7-14",
      "title": "La virgen concebirá: Emanuel",
      "summary": "Señal a Acaz: una virgen dará a luz un hijo llamado Emanuel.",
      "passages": ["7:14-16"],
      "status": "cumplida",
      "tags": ["mesianica", "primera_venida"],
      "fulfillment": ["Matt 1:22-23"],
      "note": "Opcional: justificación breve del estado."
    }
  ]
}
```

- `id`: `<OSIS>-<capítulo>-<versículo>` del **primer** pasaje.
- `passages`: del mismo libro, en formato `C:V`, `C:V-V` o `C:V-C:V`.
- `fulfillment`: opcional, `"<OSIS> C:V-V"` (por ejemplo `"Matt 1:22-23"`, `"2Kgs 25:1-11"`).
- `title` y `summary` en español. `summary` es una paráfrasis propia de 1–2 frases, nunca una cita literal de una traducción.

## Qué es una profecía

Un anuncio de algo **futuro en el momento en que se dice**, hecho por Dios, un profeta, un ángel, Jesús o un apóstol. Ejemplos:

- Oráculos proféticos (contra Israel, Judá o las naciones; de restauración; mesiánicos; escatológicos).
- Predicciones dentro de relatos: Elías anuncia la sequía, Jesús anuncia la negación de Pedro, Agabo anuncia el hambre.
- Promesas del pacto con contenido futuro concreto: la descendencia de Abraham, la tierra, el trono de David.
- Salmos mesiánicos o proféticos citados como tales en el NT (por ejemplo Sal 2, 16, 22, 110).
- Bendiciones y maldiciones del pacto **cuando anuncian lo que sucederá** (por ejemplo Deut 28:64, Deut 30:1-5, Deut 31:16-29).

Lo que **no** es una profecía:

- Leyes y mandamientos.
- Proverbios o promesas generales.
- Relatos del pasado y oraciones.
- Avisos condicionales sin anuncio concreto.
- Las notas de cumplimiento ("esto sucedió para que se cumpliese…"). Esas notas se usan como `fulfillment` de la profecía original y no se cuentan como profecías nuevas.

## Granularidad

- Versículos contiguos sobre el mismo anuncio forman **una** entrada.
- El mismo anuncio repetido en el mismo libro se une en **una** entrada con varios pasajes. Por ejemplo, Jesús anuncia su muerte y resurrección en Marcos 8:31, 9:31 y 10:33-34.
- Un oráculo largo que anuncia eventos **distintos** con estados distintos se divide por evento. Por ejemplo, Dan 11:2-35, ya cumplido, y Dan 11:36-45, futuro.
- Los paralelos en otros libros (por ejemplo el discurso del monte de los Olivos en Mateo, Marcos y Lucas) se registran en **cada** libro.

## Estado

El estado se refiere a si queda contenido **sin cumplir** y, si queda, a qué falta para que se cumpla.

- `cumplida` (verde): todo su contenido se cumplió, según la propia Escritura o hechos históricos bien establecidos. Ejemplos: la caída de Babilonia en 539 a. C., la destrucción de Jerusalén en 586 a. C. y en 70 d. C., el nacimiento, la muerte y la resurrección de Cristo. También cuentan como `cumplida` las **promesas perpetuas** que se han venido cumpliendo («nunca más diluvio», Israel no dejará de ser nación, los descendientes de Jonadab) y los **fenómenos anunciados que ya aparecieron**, aunque se sigan repitiendo (falsos maestros, burladores, «todas las generaciones me llamarán bienaventurada»).
- `parcial` (verde claro): una parte **central** del anuncio ya se cumplió (no un simple anticipo o tipo), y lo que falta requiere otros eventos profetizados. Ejemplos: Gén 3:15 (cruz / derrota final de Satanás), 2 Sam 7:16 (Hijo de David ya vino / trono visible), Sal 110:1 (entronización / sujeción de los enemigos), Zac 12:10 (traspasado / duelo de Israel), Jer 31:31 (nuevo pacto inaugurado / conversión nacional de Israel).
- `en_curso` (azul): un proceso que avanza ahora hacia una **meta todavía pendiente**. Ejemplos: el evangelio a todas las naciones, la edificación de la iglesia, la reunión moderna de Israel en su tierra (Ezeq 36-37), los «principios de dolores» del discurso del monte de los Olivos, que preceden al fin.
- `puede_cumplirse` (amarillo, «se puede cumplir ya»): nada se ha cumplido todavía y ningún evento profetizado tiene que ocurrir antes; es inminente. Ejemplo: el arrebatamiento de la iglesia (1 Tes 4:16-17; Juan 14:3).
- `no_cumplida` (rojo, «aún no se puede cumplir»): lo pendiente requiere antes otros eventos profetizados y no hay una parte central cumplida. Ejemplos: la segunda venida, el reino milenial, la tribulación con el anticristo revelado, el juicio final, los cielos nuevos y la tierra nueva.
- `dudosa` (morado): el estado no se puede afirmar con seguridad ni siquiera dentro del marco adoptado: cumplimiento no documentado (Ezeq 29 «cuarenta años» de Egipto, Fil 1:25), identificación histórica muy discutida (Zac 1:18-21; 5:5-11; Isa 66:7-8 y 1948) o dichos difíciles (Mat 10:23). `note` debe explicar la duda.
- `evitada` (gris): anuncio condicional de juicio que no se ejecutó porque los destinatarios se arrepintieron y la Escritura lo registra (Jer 18:7-8). No está cumplida ni pendiente. Ejemplo: Jonás 3:4 (Nínive, 3:10). Si el juicio solo se aplazó y luego llegó (Acab en 1 Re 21:29), es `cumplida`.

Un anticipo o cumplimiento tipológico (por ejemplo los magos como anticipo de Isa 60) no convierte una profecía en `parcial`. Las profecías con doble cumplimiento se clasifican como `parcial` si el cumplimiento cercano realiza una parte central del texto, y `note` explica ambas.

El marco interpretativo es el futurista habitual en la tradición evangélica conservadora (no preterista): el Apocalipsis desde el cap. 4, la semana 70 de Daniel y el discurso del monte de los Olivos sobre la gran tribulación siguen pendientes. Cuando haya una interpretación alternativa importante, se menciona en `note`, pero no cambia el estado.

## Etiquetas

| Etiqueta | Uso |
| --- | --- |
| `mesianica` | Sobre el Mesías. |
| `primera_venida` | Sobre la primera venida de Cristo. |
| `segunda_venida` | Sobre la segunda venida de Cristo. |
| `ultimos_tiempos` | Sobre los últimos tiempos. |
| `reino` | Sobre el reino. |
| `juicio_israel` | Juicio sobre Israel o Judá. |
| `juicio_naciones` | Juicio sobre las naciones. |
| `exilio` | Sobre el exilio. |
| `restauracion_israel` | Restauración de Israel. |
| `pacto` | Promesas del pacto. |
| `iglesia` | Sobre la iglesia. |
| `personal` | Predicciones sobre individuos o hechos puntuales. |
