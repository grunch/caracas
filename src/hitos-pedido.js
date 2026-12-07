/**
 * Construir los hitos fuera del hilo de la página: son decenas de edificios modelados pieza por pieza y arman
 * casi un millón de vértices, lo que al arrancar congelaba la página más de un segundo y medio.
 * `pedirHitos` se lo pide a un worker (src/hitos-trabajador.js), que contesta los arrays de construirHitos
 * transferidos sin copia. Si no hay worker, o falla, se construyen acá.
 */
import { construirHitos } from './hitos/construir.js'
import { repartirHitosEnBaldosas, LADO_BALDOSA_HITOS_M } from './hitos/baldosas-hitos.js'
import { LADO_BALDOSA_M } from './baldosas.js'
import { HITOS_GEOMETRIA } from './hitos/datos/index.js'
import { crearCoords } from './coords.js'
import { compactarHitos } from './hitos/compactar.js'

/** De qué lado son las baldosas de un juego de hitos: el de 1946 (`soloSilencio`), como las de las casas. */
export const ladoDeBaldosasDeHitos = (soloSilencio) => (soloSilencio ? LADO_BALDOSA_M : LADO_BALDOSA_HITOS_M)

/**
 * Los arrays de los hitos, en este hilo, con sus baldosas (src/hitos/baldosas-hitos.js): `indicesPorBaldosa`,
 * los índices de nuevo, baldosa tras baldosa, y `baldosas`, lo que cada una dibuja.
 */
export function datosDeHitos(plano, soloSilencio = false, nivel = null) {
  // (compactos antes de repartirlos: las baldosas miden sus distancias con los mismos valores que verá el shader)
  const datos = compactarHitos(construirHitos(HITOS_GEOMETRIA.filter(h=>soloSilencio ? h.nace===6 : h.nace<6), crearCoords(plano), { nivel }))
  const { indices: indicesPorBaldosa, baldosas } = repartirHitosEnBaldosas(datos, ladoDeBaldosasDeHitos(soloSilencio))
  return { ...datos, indicesPorBaldosa, baldosas }
}

/** Los búferes de los arrays tipados de unos datos, para transferirlos. */
const transferibles = (datos) => Object.values(datos).filter((v) => ArrayBuffer.isView(v)).map((v) => v.buffer)

/** Del lado del worker: contesta `{ datos }` o `{ error }`. */
export function atenderHitos({ plano, soloSilencio = false, nivel = null }, responder) {
  try {
    const datos = datosDeHitos(plano, soloSilencio, nivel)
    responder({ datos }, transferibles(datos))
  } catch (e) {
    responder({ error: e.message })
  }
}

/** Del lado de la página: la promesa de los arrays de los hitos. `crearTrabajador()`: un worker nuevo, o null. */
export function pedirHitos({ plano, soloSilencio = false, nivel = null, crearTrabajador = null, avisar = (m) => console.warn(m) }) {
  const aMano = (motivo) => {
    if (motivo) avisar(`hitos: se construyen en el hilo de la página (${motivo})`)
    return datosDeHitos(plano, soloSilencio, nivel)
  }
  if (!crearTrabajador) return Promise.resolve().then(() => aMano(null))
  return new Promise((listo, mal) => {
    let trabajador
    const respaldo = (motivo) => {
      trabajador?.terminate()
      try { listo(aMano(motivo)) } catch (e) { mal(e) }
    }
    try {
      trabajador = crearTrabajador()
    } catch (e) {
      respaldo(e.message)
      return
    }
    trabajador.onmessage = ({ data }) => {
      trabajador.terminate()
      if (data.error) mal(new Error(data.error)); else listo(data.datos)
    }
    trabajador.onerror = (e) => { e.preventDefault?.(); respaldo(e.message || 'el worker no arrancó') }
    trabajador.postMessage(soloSilencio ? {plano,soloSilencio:true,...(nivel ? {nivel} : {})} : {plano})
  })
}
