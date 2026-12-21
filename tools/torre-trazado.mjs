/** Desde la raíz del repositorio, con los datos publicados en public/datos. */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { runnerImport } from 'vite'
import { ALA, esDePatio } from '../src/alas.js'
import { enPieEntre } from '../src/vida.js'
import { decodificarPak } from '../src/pak.js'
import { puntoEnPoligono, suprimirTechos, zonasDeSupresion } from '../src/hitos/suprimir.js'
import { HITOS_CON_HUELLAS } from '../src/hitos/huellas.js'
import { TIPOS_DEL_PAK } from './auditar-viviendas-lib.mjs'
import { partesDeCiudad } from '../src/ciudad-partes.js'
import { prepararCasas } from '../src/ciudad.js'
import { crearCoords } from '../src/coords.js'

// Vite resuelve las importaciones de JSON del piloto como lo hace el visor.
const { module: { trazarTorre, frentesTorre } } = await runnerImport('./src/graficos/torre-trazado.js', { configFile: false })
const pak = readFileSync('public/datos/ciudad-centro.pak')
const sha256 = createHash('sha256').update(pak).digest('hex')
const { plano } = JSON.parse(readFileSync('public/datos/ciudad.json'))
const datos = decodificarPak(Uint8Array.from(gunzipSync(pak)).buffer, TIPOS_DEL_PAK, () => {})
const zonas = zonasDeSupresion(HITOS_CON_HUELLAS), coords = crearCoords(plano)
const vida = suprimirTechos(datos, zonas)
const casas = prepararCasas({ ...datos, vida }, coords).casas
const traza = trazarTorre(coords)
const locales = casas.filter(c => puntoEnPoligono(c.centro, traza.poligono))
const todos = []
for (const { baldosa } of partesDeCiudad({ datos, plano, zonas })) {
  if (baldosa) todos.push(...frentesTorre(baldosa.paquete, traza))
}

function patios({ marco, semilla, etapas }, enPie) {
  const etapa = etapas.find(enPie)
  if (!marco || !etapa || !esDePatio(etapa.estilo, semilla, etapa.nace)) return []
  const { origen, eu, ev, alas } = marco
  return alas.filter(a => a.tipo === ALA.PATIO).map(({ u0, u1, v0, v1 }) => ({
    semilla,
    centro: origen.map((x, i) => x + eu[i] * (u0 + u1) / 2 + ev[i] * (v0 + v1) / 2),
    radio: Math.min(u1 - u0, v1 - v0) / 2,
  }))
}

const cortes = [[1, 1772], [5, 1936]].map(([e, año]) => {
  const enPie = c => enPieEntre(c, e, e + 1)
  const viviendas = locales.filter(enPie)
  const frentes = todos.filter(f => f.vida[0] === e)
  const { nucleo_m } = JSON.parse(readFileSync(`public/datos/calles-${año}.json`))
  return {
    año, nucleo_m, casas: viviendas.length,
    patios: viviendas.flatMap(c => patios(c, enPie)),
    frentes: frentes.map(({ semilla, lado, pisos, desde, hasta }) => ({ semilla, lado, pisos, largo: hasta - desde })),
    porLado: Object.fromEntries(traza.lados.map(l => [l.nombre, frentes.filter(f => f.lado === l.nombre).length])),
    reservas: traza.reservas.filter(({ vida: [nace, muere] }) => enPie({ nace, muere })).map(r => r.id),
  }
})
console.log(JSON.stringify({ sha256, traza, cortes }, null, 2))
