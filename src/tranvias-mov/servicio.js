/**
 * Qué tranvía corre en cada época (#735): por línea de `src/tranvias-mov/rutas.js`, si hay coche en esa época.
 * Las rutas de 1889 son la red de caballos del plano de Mestre; las de 1911, la eléctrica del de Razetti.
 * 1936 y 1946 no llevan coche: el plano DCN no dibuja la red (RUTAS_FUERA). Fechas de servicio de Morrison y
 * del cierre de 1947; el movimiento es ilustrativo. tests/unit/tranvias-mov-servicio.test.js.
 *
 * No entra en el JS de entrada.
 */
import { RUTAS, RUTAS_FUERA } from './rutas.js'

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** El año de cada época de la línea de tiempo (el mismo que `AÑOS_DE_EPOCA` de src/fichas.js). */
export const AÑOS = Object.freeze([1578, 1772, 1843, 1889, 1911, 1936, 1946])

const fecha = (año, certeza, fuentes, dice) => ({
  año, certeza, incierto: certeza !== 'documentada', fuentes, dice,
})

/**
 * Una entrada por línea de RUTAS. Las de caballos solo viven en la época 3 (el hito de 1889 muere en 4); las
 * eléctricas, en la 4 (solo hay ejes verificados del plano de 1911). Nacimiento y muerte del servicio urbano
 * según Morrison; no se inventan recorridos en 1936–1946.
 */
export const LINEAS_SERVICIO = congelar(
  [...new Map(RUTAS.map((r) => [r.linea, r])).values()].map((r) => {
    const animal = r.año === 1889
    return {
      linea: r.linea,
      nombre: r.nombre,
      traccion: animal ? 'animal' : 'electrico',
      epocaRuta: r.epoca,
      nace: r.linea === 'caballos-este'
        ? fecha(1886, 'inferida', ['cilento', 'plano1889'],
          'Cilento sitúa el servicio de Plaza Bolívar a la estación de La Guaira en 1885 y su extensión a Santa Rosa en 1886. Mestre dibuja el trazado oriental completo en 1889')
        : animal
        ? fecha(1882, 'documentada', ['css', 'plano1889'],
          'El Tranvía Caracas abre hacia 1882 (Morrison); el plano de Mestre de 1889 dibuja la red de caballos')
        : fecha(1907, 'documentada', ['css', 'plano1911'],
          'Servicio eléctrico desde 1907; el plano de Razetti de 1911 dibuja la red con el signo «Tranvías Eléctricos»'),
      muere: animal
        ? fecha(1908, 'documentada', ['css', 'fac1908'],
          'La electrificación (1906–1908) sustituye la tracción animal; la red de 1889 no se dibuja en 1911')
        : fecha(1947, 'documentada', ['css'],
          'El servicio de tranvías de Caracas termina el 13 de agosto de 1947 (Morrison)'),
      sinResolver: [],
      probables: [],
      contradicciones: [],
    }
  }),
)

const NO_HAY = Object.freeze({
  corre: false, incierto: false, probable: false,
  motivo: 'Ni la línea ni la época están en la tabla de #735.', fuentes: Object.freeze([]),
})

function fila(l, epoca) {
  const año = AÑOS[epoca]
  const base = { linea: l.linea, epoca, año, probable: false, traccion: l.traccion }
  // la ruta solo existe en su época de plano
  if (epoca !== l.epocaRuta) {
    if (año < l.nace.año) {
      return { ...base, corre: false, incierto: l.nace.incierto, motivo: `En ${año} todavía no corre: ${l.nace.dice.toLowerCase()}.`, fuentes: l.nace.fuentes }
    }
    if (año >= l.muere.año) {
      return { ...base, corre: false, incierto: l.muere.incierto, motivo: `En ${año} ya no corre: ${l.muere.dice.toLowerCase()}.`, fuentes: l.muere.fuentes }
    }
    const fuera = RUTAS_FUERA.find((f) => f.epoca === epoca)
    return {
      ...base,
      corre: false,
      incierto: true,
      motivo: fuera?.motivo
        ?? `En ${año} el servicio pudo existir, pero no hay rieles verificados de ese plano para esta línea (#735).`,
      fuentes: fuera ? ['plano1936', 'plano1946', 'css'] : l.nace.fuentes,
    }
  }
  return {
    ...base,
    corre: true,
    incierto: l.nace.incierto,
    motivo: `Corre en ${año}: ${l.nace.dice}.`,
    fuentes: [...new Set([...l.nace.fuentes, ...l.muere.fuentes])],
  }
}

const TABLA = congelar(AÑOS.flatMap((_, epoca) => LINEAS_SERVICIO.map((l) => fila(l, epoca))))

export const tablaDeServicio = () => TABLA

export const servicio = (linea, epoca) => TABLA.find((f) => f.linea === linea && f.epoca === epoca) ?? NO_HAY

/** Las rutas que llevan coche en la época. */
export const rutasConTranvia = (epoca, rutas = RUTAS) => rutas.filter((r) => r.epoca === epoca && servicio(r.linea, epoca).corre)

/** 'animal' en 1889; 'electrico' desde la red de 1911. */
export const traccionDe = (año) => (año < 1907 ? 'animal' : 'electrico')
