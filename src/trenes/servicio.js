/**
 * Qué tren corre en cada época (#554, T82.TREN.2). Por línea, el año en que nace y en que muere su servicio, cada uno
 * con su fuente, y las contradicciones sin resolver, copiados de `docs/evidencias/rieles.json` (las claves de
 * `fuentes` son las de esa ficha, con su enlace; el relato está en `docs/rieles-evidencia.md`). Lo que no es
 * `documentado` lleva `incierto: true`. tests/unit/trenes-servicio.test.js coteja cada fecha con la ficha.
 *
 * La regla: una línea corre en una época si nace antes o en su año, muere después y la época no está en `sinResolver`
 * (un año en que las fuentes no dejan decir si había servicio: mientras no se resuelva, no lleva tren). Un año de
 * `probables` sí lleva tren, marcado como reconstrucción probable (`probable: true`): las fuentes escritas lo hacen
 * correr, pero ninguna de ese año lo atestigua.
 *
 * No entra en el JS de entrada (tests/unit/trenes-rutas.test.js).
 */
import { RUTAS } from './rutas.js'

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** El año de cada época de la línea de tiempo (el mismo que `AÑOS_DE_EPOCA` de src/fichas.js, sin cargarlo). */
export const AÑOS = Object.freeze([1578, 1772, 1843, 1889, 1911, 1936, 1946])

const fecha = (año, certeza, fuentes, dice, disputa = null) => ({
  año, certeza, incierto: certeza !== 'documentada', fuentes, dice, ...(disputa ? { disputa } : {}),
})

/** Las tres líneas con tren (#554), en el orden de su tabla. */
export const LINEAS_SERVICIO = congelar([
  {
    linea: 'la-guaira',
    nombre: 'Ferrocarril La Guaira–Caracas',
    evidencia: 'riel:fc-la-guaira',
    nace: fecha(1883, 'documentada', ['css', 'dhv', 'cil'], 'Abre en 1883, con vía de 914 mm: en el año coinciden las cuatro fuentes'),
    muere: fecha(1951, 'dudosa', ['lcs'], 'El gobierno lo compra en 1950; tras las tormentas de 1951 no vuelve a operar', 'Cuándo deja de funcionar'),
    sinResolver: [],
    probables: [],
    contradicciones: [
      {
        asunto: 'Fecha de la apertura de 1883',
        afirmaciones: [
          { dice: 'Llega a la capital en junio de 1883', fuente: 'css' },
          { dice: 'Lleva pasajeros desde julio de 1883', fuente: 'lcs' },
          { dice: 'Guzmán Blanco lo inaugura el 25 de julio de 1883', fuente: 'dhv' },
          { dice: 'Entra en servicio de carga y pasajeros el 27 de septiembre de 1883', fuente: 'cil' },
        ],
      },
      {
        asunto: 'Cuándo deja de funcionar',
        afirmaciones: [
          { dice: 'Tormentas de 1951 dañan la línea y no vuelve a operar', fuente: 'lcs' },
          { dice: '«La misma suerte correría el Ferrocarril Caracas-La Guaira en 1952»', fuente: 'f46' },
        ],
      },
    ],
  },
  {
    linea: 'central',
    nombre: 'Ferrocarril Central de Venezuela',
    evidencia: 'riel:fc-central',
    nace: fecha(1886, 'documentada', ['css'], 'Abre en septiembre de 1886 de la estación Santa Rosa a Petare: 10 km, a vapor'),
    muere: fecha(1953, 'inferida', ['fsr', 'cil21'], 'Circuló hasta 1953 entre Santa Rosa y Ocumare del Tuy', 'Cuándo deja de funcionar'),
    sinResolver: [],
    probables: [
      {
        año: 1946,
        fuentes: ['plano1946', 'fsr', 'cil21', 'f46', 'stiles49'],
        motivo: 'En 1946 corre como reconstrucción probable: la FAC y Cilento lo hacen circular hasta 1953 y la otra entrada '
          + 'de la FAC hasta 1947, las dos fechas después de 1946; Stiles todavía cuenta la línea Caracas–Ocumare del Tuy en '
          + 'enero de 1949, y el plano de 1946 rotula «Est. F.C. Central» y dibuja la vía. No hay horario de 1946: el '
          + 'movimiento es ilustrativo.',
      },
    ],
    contradicciones: [
      {
        asunto: 'Cuándo deja de funcionar',
        afirmaciones: [
          { dice: 'Levanta sus rieles en 1953', fuente: 'css' },
          { dice: 'Dejó de funcionar en 1947, con los tranvías', fuente: 'f46' },
          { dice: 'Circuló hasta 1953 entre Santa Rosa y Ocumare del Tuy', fuente: 'fsr' },
          { dice: 'Dejó de operar en 1953', fuente: 'cil21' },
        ],
      },
    ],
  },
  {
    linea: 'gran-ferrocarril',
    nombre: 'Gran Ferrocarril de Venezuela',
    evidencia: 'riel:gran-ferrocarril',
    nace: fecha(1890, 'documentada', ['css'], 'El primer tramo abre en 1890'),
    muere: fecha(1966, 'documentada', ['css'], 'Deja de correr trenes a Valencia en 1966'),
    sinResolver: [
      {
        año: 1889,
        fuentes: ['plano1889', 'css', 'cil'],
        motivo: 'En 1889 la línea va «en obra»: el plano de Mestre dibuja la vía y su texto cuenta la línea a Antímano '
          + 'entre las que «parten» de la ciudad, pero Morrison abre el primer tramo en 1890 y Cilento llega a Las Adjuntas '
          + 'en febrero de 1890. Mientras no se resuelva, no lleva tren.',
      },
    ],
    probables: [],
    contradicciones: [
      {
        asunto: 'Cuándo queda completa la línea a Valencia',
        afirmaciones: [
          { dice: 'Llega a Valencia el 30 de diciembre de 1893', fuente: 'cil' },
          { dice: 'Se completa en febrero de 1894', fuente: 'wen' },
          { dice: 'Inauguración el 1 de febrero de 1894', fuente: 'wes' },
        ],
      },
      {
        asunto: 'Si en 1889 la vía ya estaba en servicio',
        afirmaciones: [
          { dice: 'El texto del plano de 1889 cuenta la línea a Antímano entre las cuatro que «parten» de la ciudad, y el plano dibuja su vía', fuente: 'plano1889' },
          { dice: 'El primer tramo abre en 1890', fuente: 'css' },
          { dice: 'Llega a Las Adjuntas en febrero de 1890', fuente: 'cil' },
        ],
      },
      {
        asunto: 'Largo del túnel de El Calvario',
        afirmaciones: [
          { dice: 'Mide 240 m y enlaza con la terminal de Caracas junto al ferrocarril de La Guaira (informe de 1891, no cotejado)', fuente: 'gfv1891' },
          { dice: 'Mide 285 m y está en el kilómetro 1 (1909)', fuente: 'eng1909' },
          { dice: 'Mide 285 m; es el primero que pasa el tren al salir de Caracas (1913)', fuente: 'bpau1913' },
          { dice: 'Mide unos 100 m y se hizo antes de 1896 para comunicar el Ferrocarril Central con Caño Amarillo (2004)', fuente: 'perri04' },
        ],
      },
      {
        asunto: 'Si el túnel del Gran Ferrocarril se construyó',
        afirmaciones: [
          { dice: 'Un túnel de 250 m bajo El Calvario para unir el Gran Ferrocarril con Caño Amarillo se planificó y nunca se construyó', fuente: 'perri04' },
          { dice: 'En 1891 el túnel de El Calvario enlaza la línea con la terminal de Caracas (no cotejado)', fuente: 'gfv1891' },
          { dice: 'En 1909 el túnel de El Calvario está en el kilómetro 1 del Gran Ferrocarril', fuente: 'eng1909' },
          { dice: 'El plano de 1911 corta el signo de la vía del Gran Ferrocarril entre una barra al sur de la Estación Caracas y otra al sur de El Calvario', fuente: 'plano1911' },
        ],
      },
    ],
  },
])

const NO_HAY = Object.freeze({ corre: false, incierto: false, probable: false, motivo: 'Ni la línea ni la época están en la tabla de #554.', fuentes: Object.freeze([]) })

/** Una fila de la tabla: si la línea corre en la época, por qué y con qué fuentes. */
function fila(l, epoca) {
  const año = AÑOS[epoca]
  const base = { linea: l.linea, epoca, año, probable: false }
  const duda = l.sinResolver.find((s) => s.año === año)
  if (duda) return { ...base, corre: false, incierto: true, motivo: duda.motivo, fuentes: duda.fuentes }
  if (año < l.nace.año) {
    return { ...base, corre: false, incierto: l.nace.incierto, motivo: `En ${año} todavía no corre: ${l.nace.dice.toLowerCase()}.`, fuentes: l.nace.fuentes }
  }
  if (año >= l.muere.año) {
    return { ...base, corre: false, incierto: l.muere.incierto, motivo: `En ${año} ya no corre: ${l.muere.dice.toLowerCase()}.`, fuentes: l.muere.fuentes }
  }
  const probable = l.probables.find((p) => p.año === año)
  if (probable) return { ...base, corre: true, incierto: true, probable: true, motivo: probable.motivo, fuentes: probable.fuentes }
  return {
    ...base,
    corre: true,
    incierto: l.nace.incierto,
    motivo: `Corre de ${l.nace.año} (${l.nace.dice.toLowerCase()}) a ${l.muere.año} (${l.muere.dice.toLowerCase()}).`,
    fuentes: [...new Set([...l.nace.fuentes, ...l.muere.fuentes])],
  }
}

const TABLA = congelar(AÑOS.flatMap((_, epoca) => LINEAS_SERVICIO.map((l) => fila(l, epoca))))

/** La tabla entera: una fila por época y línea, en el orden de las épocas y de LINEAS_SERVICIO. */
export const tablaDeServicio = () => TABLA

/** ¿La línea corre en la época? Devuelve su fila ({ corre, incierto, probable, motivo, fuentes, … }). */
export const servicio = (linea, epoca) => TABLA.find((f) => f.linea === linea && f.epoca === epoca) ?? NO_HAY

/** Las rutas que llevan tren en la época, de `rutas` (por omisión, las de src/trenes/rutas.js). */
export const rutasConTren = (epoca, rutas = RUTAS) => rutas.filter((r) => r.epoca === epoca && servicio(r.linea, epoca).corre)
