// La clasificación contra la DCN es automática. El eje es un candidato
// revisable, sin nombre de Hoy ni ancho histórico deducido del núcleo.
import { createHash } from 'node:crypto'
import { distanciaASegmento } from '../src/trenes/tocar.js'
import { etapaDePlano, SISTEMA_RED, validarRedVial, VERSION_RED } from './red-vial-lib.mjs'

function idDe(puntos) {
  const normal = [JSON.stringify(puntos), JSON.stringify([...puntos].reverse())].sort()[0]
  return 'eje36:' + createHash('sha256').update(normal).digest('hex').slice(0, 24)
}

export function importarEjes(datos, fuentes) {
  const { año, m_por_px, ejes, tramos_sha256 } = datos
  if (año !== 1936 || m_por_px !== .5 || !Array.isArray(ejes) || !ejes.length ||
      ejes.length !== datos.tramos || !/^[a-f0-9]{64}$/.test(tramos_sha256) ||
      ejes.reduce((n, eje) => n + eje.length, 0) !== datos.puntos)
    throw new Error('Núcleos de 1936 incompletos o de otro plano')
  const tramos = ejes.map((puntos, i) => ({
    id: idDe(puntos), tipo: 'calle',
    procedencia: { archivo: 'public/datos/calles-1936.json', eje: 'C1936-' + i, tramos_sha256 },
    etapas: [etapaDePlano(fuentes, 1936, {
      puntos: structuredClone(puntos), certeza: 'inferida', error_m: null,
      fuentes: ['plano1936', 'plano1936b'],
    })],
  }))
  return validarRedVial({ version: VERSION_RED, sistema: SISTEMA_RED, fuentes, tramos })
}

// Se ejecuta después de validar el paquete. Mide proximidad geométrica en planta.
// Ni un contacto ni un cruce garantizan que se pudiera pasar de una calle a la otra.
export function auditarExtremos({ ejes, m_por_px, tramos_sha256 }) {
  const extremos = new Map()
  const segmentos = []
  const xy = ([x, y]) => ({ x, y })
  const anillos = []
  for (const [i, puntos] of ejes.entries()) {
    const eje = 'C1936-' + i
    const cerrado = puntos[0].join() === puntos.at(-1).join()
    if (cerrado) anillos.push(eje)
    for (const punto of cerrado ? [puntos[0]] : [puntos[0], puntos.at(-1)]) {
      const clave = punto.join()
      if (!extremos.has(clave)) extremos.set(clave, [])
      extremos.get(clave).push({ eje, punto, cerrado })
    }
    for (let j = 1; j < puntos.length; j++)
      segmentos.push({ eje, a: xy(puntos[j - 1]), b: xy(puntos[j]) })
  }
  const contactos = [], libres = []
  let nudosCompartidos = 0
  for (const grupo of extremos.values()) {
    if (grupo.length > 1) {
      nudosCompartidos++
      continue
    }
    const [{ eje, punto, cerrado }] = grupo
    if (cerrado) continue
    const p = xy(punto)
    let minimo = Infinity, vecino = null
    for (const s of segmentos) {
      if (s.eje === eje) continue
      const d = distanciaASegmento(p, s.a, s.b)
      if (d < minimo) {
        minimo = d
        vecino = s.eje
      }
    }
    // Margen aritmético en píxeles, muy inferior a la precisión del mosaico.
    if (minimo < 1e-8) contactos.push({ eje, punto, vecino })
    else libres.push({ eje, punto, vecino, distancia_m: vecino ? minimo * m_por_px : null })
  }
  libres.sort((a, b) => a.distancia_m - b.distancia_m)
  return { tramos_sha256, nudosCompartidos, anillos, contactos, libres }
}
