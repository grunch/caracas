/**
 * Por dónde se anda en un puente (#600), sin DOM ni three.js: la superficie que pisan el modo a pie (src/a-pie-modo.js) y
 * el de manejar (src/manejar-modo.js). Sobre el tablero, la altura es la de la rasante que se dibuja (recta entre el
 * terreno de las dos cabezas, src/hitos/rasante.js), no la del relieve de debajo; fuera de él, el terreno, hundido lo
 * que baja el lecho abierto del puente. Donde ese lecho es hondo (el cauce bajo el tablero y a sus lados), no se pasa:
 * el río se cruza por el puente, no por el aire ni por debajo. Tampoco se vadea la franja de agua que cruza ese lecho,
 * aunque por el borde el talud sea bajo. El puente no se vuelve una caja sólida: se cierra el cauce, no el tablero.
 *
 * Solo cuenta lo que se dibuja: cada parte con alzado en su época (src/hitos/puentes-guaire-datos.js). En una época sin
 * alzado no hay tablero ni cauce, y se anda sobre el terreno. El cauce cerrado es solo el lecho de cada puente
 * modelado: el resto del Guaire, que el suelo de la ciudad pinta con la máscara de 1936 pero no excava, se puede
 * pisar. Cerrarlo con esa máscara en toda época sería dejar que el agua de 1936 decida por las demás (#595).
 */
import { puentesGuaire } from './hitos/datos/puentes-guaire.js'
import { estadoPuente, medidasDeModelo } from './hitos/puentes-guaire-datos.js'
import { cotaDeRasante, lechoDe } from './hitos/rasante.js'

/** Lo que el material de los hitos levanta todo lo que dibuja (LEVANTE_M de src/hitos/material.js). */
export const SOBRE_TABLERO_M = 0.12
/** El bordillo de piedra a cada lado del tablero (puentes-guaire-modelo.js): se anda entre los dos. */
export const BORDILLO_M = 0.8
/** Más hondo que esto, el lecho ya es el cauce: no se baja a él. Lo menos hondo es la orilla, y se pisa. */
export const HONDO_M = 0.5

/**
 * Los tramos de los puentes por época, en los datos (cabezas en píxeles, medidas en metros): un `tablero` por cada parte
 * que dibuja la estructura y un `cauce` por cada parte que abre el lecho. → [{ tipo, nace, muere, cabezas, … }]
 */
export function tramosDePuentes(puentes = puentesGuaire) {
  return Object.freeze(puentes.flatMap(({ cabezas, partes = [] }) => {
    if (!cabezas) return []
    return partes.filter((p) => p.tipo === 'puente').flatMap((parte) => {
      const { modelo } = estadoPuente(parte.id, parte.anio)
      if (!modelo) return []
      const { ancho, cotaTablero, ensanche } = medidasDeModelo(modelo)
      const vida = { nace: parte.nace, muere: parte.muere ?? 0, cabezas }
      const tablero = parte.capa === 'cauce' ? [] : [Object.freeze({ tipo: 'tablero', ...vida, ancho, ensanche })]
      const cauce = parte.capa === 'estructura' || !parte.vano ? [] : [Object.freeze({
        tipo: 'cauce', ...vida, vano: parte.vano, anchoCauce: parte.anchoCauce, taludAncho: parte.taludAncho, fondo: cotaTablero,
        agua: parte.agua ?? null, sesgoAgua: parte.sesgoAgua ?? 0,
      })]
      return [...tablero, ...cauce]
    })
  }))
}

const vivoEn = ({ nace, muere }, epoca) => nace <= epoca && !(muere && muere <= epoca)

/** El marco de un tramo en el mundo: las dos cabezas, el centro, el eje de la primera a la segunda y el largo. */
function enElMundo(tramo, aMundo) {
  const [a, b] = tramo.cabezas.map(([px, py]) => aMundo(px, py))
  const largo = Math.hypot(b.x - a.x, b.z - a.z)
  return { ...tramo, a, b, largo, centro: { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, eje: { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo } }
}

/** (x, z) en el marco del tramo: [a lo largo desde el centro, a lo ancho]. */
function enMarco({ centro, eje }, x, z) {
  const [dx, dz] = [x - centro.x, z - centro.z]
  return [dx * eje.x + dz * eje.z, -dx * eje.z + dz * eje.x]
}

/**
 * La superficie de los puentes en la época `epoca`, sobre el terreno `suelo(x, z)` (el que se dibuja: lo lee en cada
 * consulta, así sigue a la ola y a la exageración). `aMundo` pasa de píxeles a metros del mundo (src/coords.js).
 * → { alturaEn(x, z), alturaDeRueda(rueda, centro), cierra(x, z, radio) }: la altura que se pisa, la de una rueda del
 * vehículo que está en `centro` y si un círculo de `radio` centrado ahí cae al cauce.
 */
export function crearSuperficie(tramos, { epoca, aMundo, suelo }) {
  const vivos = tramos.filter((t) => vivoEn(t, epoca)).map((t) => enElMundo(t, aMundo))
  const tableros = vivos.filter((t) => t.tipo === 'tablero')
  const cauces = vivos.filter((t) => t.tipo === 'cauce').map((t) => ({
    ...t, lecho: lechoDe({ vano: t.vano, ancho: t.anchoCauce, fondo: t.fondo, taludAncho: t.taludAncho }),
  }))

  /**
   * El tablero que pisa un círculo de `radio` en (x, z), entero entre los bordillos o dentro del ensanche circular del
   * medio (los miradores del Restaurador, cercados por su baranda); null si no pisa ninguno.
   */
  function tableroEn(x, z, radio) {
    return tableros.find((t) => {
      const [u, v] = enMarco(t, x, z)
      if (Math.hypot(u, v) <= (t.ensanche ?? 0) - radio) return true
      return Math.abs(u) <= t.largo / 2 && Math.abs(v) <= t.ancho / 2 - BORDILLO_M - radio
    }) ?? null
  }
  /** Cuánto baja el lecho en (x, z): el del cauce más hondo ahí (0 fuera de todos). */
  function hondura(x, z) {
    return cauces.reduce((h, t) => Math.max(h, t.lecho(...enMarco(t, x, z))), 0)
  }
  /**
   * ¿(x, z) cae en la franja de agua de algún lecho? Cruza el lecho de orilla a orilla (src/hitos/puente.js,
   * sueloDelPuente), también donde el talud es bajo: sin esto, se vadearía el río por el borde del cauce.
   */
  function enElAgua(x, z) {
    return cauces.some((t) => {
      if (!t.agua) return false
      const [u, v] = enMarco(t, x, z)
      const w = u - t.sesgoAgua * v // al sesgo, la franja se corre a lo largo lo que avanza a lo ancho
      return Math.abs(v) <= t.anchoCauce / 2 && w >= t.agua[0] && w <= t.agua[1]
    })
  }

  function alturaDeTablero(t, x, z) {
    const [a, b] = [{ ...t.a, cota: suelo(t.a.x, t.a.z) }, { ...t.b, cota: suelo(t.b.x, t.b.z) }]
    return cotaDeRasante(a, b, { x, z }) + SOBRE_TABLERO_M
  }
  function alturaEn(x, z) {
    const t = tableroEn(x, z, 0)
    return t ? alturaDeTablero(t, x, z) : suelo(x, z) - hondura(x, z)
  }

  return Object.freeze({
    alturaEn,
    /** Si el vehículo va por un tablero, sus ruedas también, aunque una pise el bordillo: no cae al cauce de al lado. */
    alturaDeRueda(rueda, centro) {
      const t = tableroEn(centro.x, centro.z, 0)
      const sigue = t && Math.abs(enMarco(t, rueda.x, rueda.z)[0]) <= t.largo / 2
      return sigue ? alturaDeTablero(t, rueda.x, rueda.z) : alturaEn(rueda.x, rueda.z)
    },
    cierra(x, z, radio = 0) {
      return !tableroEn(x, z, radio) && (hondura(x, z) > HONDO_M || enElAgua(x, z))
    },
  })
}
