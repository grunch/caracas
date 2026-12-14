#!/usr/bin/env node
/**
 * Las rutas de los tranvías en movimiento (#735): une los ejes de 1889 y 1911 ya leídos en main en polilíneas
 * continuas (un coche por ruta principal) y escribe src/tranvias-mov/rutas.js. No inventa tramos: solo empalma
 * puntas a ≤ TOLERANCIA_EMPALME_M. 1936 y 1946 quedan fuera: el plano DCN no dibuja la red de tranvías
 * (docs/rieles-evidencia.md); no se inventan recorridos.
 *
 *   node tools/tranvias-mov-rutas.mjs              escribe src/tranvias-mov/rutas.js
 *   node tools/tranvias-mov-rutas.mjs --comprobar  falla si el archivo no es el que sale de los ejes
 *   node tools/tranvias-mov-rutas.mjs --medir      imprime largos y empalmes
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { EJES_1889 } from '../src/hitos/datos/tranvias-vias-1889.js'
import { EJES } from '../src/hitos/datos/tranvias-vias.js'
import { METRO } from '../src/hitos/datos/marco.js'
import { unirTramos, orientarHacia, rumboDe } from './tranvias-mov-rutas-lib.mjs'

const SALIDA = fileURLToPath(new URL('../src/tranvias-mov/rutas.js', import.meta.url))
const PLAZA = Object.freeze([8968.2, 6839])

/** Tolerancia de empalme (m): las puntas leídas por separado del mismo trazo suelen quedar a pocos metros. */
export const TOLERANCIA_EMPALME_M = 12

/** Largo mínimo (m) para que una cadena lleve coche: descarta restos sueltos del despeje. */
export const LARGO_MINIMO = Object.freeze({ 3: 200, 4: 400 })

const AÑOS = Object.freeze({ 3: 1889, 4: 1911 })

const FUERA = Object.freeze([
  {
    epoca: 5,
    año: 1936,
    motivo: 'El plano DCN de 1936 no dibuja tranvías (las líneas de puntos rojos son linderos de parroquia). '
      + 'Hay ejes reconstruidos (La Pastora, DCN) en el mapa, pero #735 pide coches solo donde los rieles de esa '
      + 'época estén dibujados y verificados en el plano; aquí no se inventa la red.',
  },
  {
    epoca: 6,
    año: 1946,
    motivo: 'El plano DCN de 1946 no deja leer la red (~4 m/px) y el servicio termina en 1947. Sin rieles leídos '
      + 'del plano de esa época, no se ponen coches (#735).',
  },
])

function cadenasDe(ejes, epoca) {
  const unidas = unirTramos(ejes, { toleranciaM: TOLERANCIA_EMPALME_M, metro: METRO })
  const min = LARGO_MINIMO[epoca]
  return unidas.filter((c) => c.largoM >= min)
}

/** Id y nombre geográficos únicos a partir del extremo lejos de la plaza. */
function bautizar(puntos, epoca, usados) {
  const lejos = puntos.at(-1)
  const rumbo = rumboDe(lejos[0] - PLAZA[0], lejos[1] - PLAZA[1])
  const año = AÑOS[epoca]
  const prefijo = epoca === 3 ? 'caballos' : 'electrico'
  let id = `${prefijo}-${rumbo}`
  let n = 2
  while (usados.has(id)) {
    id = `${prefijo}-${rumbo}-${n}`
    n += 1
  }
  usados.add(id)
  const titulo = epoca === 3 ? 'Tranvía de caballos' : 'Tranvía eléctrico'
  return { id, nombre: `${titulo} · hacia el ${rumbo} (${año})` }
}

/** Las rutas calculadas. */
export function calcularRutas() {
  const usados = new Set()
  const de = (ejes, epoca, archivo) => cadenasDe(ejes, epoca).map((c) => {
    const puntos = orientarHacia(c.puntos, PLAZA)
    const { id: linea, nombre } = bautizar(puntos, epoca, usados)
    const año = AÑOS[epoca]
    const tramos = c.fuentes.map((fuente, i) => ({
      fuente: `${archivo} · ${fuente}`,
      largoM: i === 0 ? c.largoM : 0, // el largo total basta; el desglose exacto no se usa en movimiento
    }))
    // reparte el largo aproximado: uno solo con el total (suficiente para auditoría)
    tramos[0] = { fuente: `${archivo} · ${c.fuentes.length} tramos unidos`, largoM: c.largoM }
    return {
      id: linea, // ya lleva época en el prefijo (caballos-… / electrico-…)
      linea,
      nombre,
      epoca,
      año,
      puntos,
      ocultos: [],
      tramos: [tramos[0]],
      empalmes: c.empalmes,
      largoM: c.largoM,
      paradas: [{ id: 'arranque', nombre: 'Extremo hacia la Plaza Bolívar', tipo: 'estacion', s: 0 }],
      fin: {
        tipo: 'borde',
        motivo: epoca === 3
          ? 'donde el plano de Mestre termina el signo de la línea negra de trazo y punto'
          : 'donde el plano de Razetti termina el signo rojo de «Tranvías Eléctricos»',
      },
    }
  })
  return [
    ...de(EJES_1889['1889'], 3, 'tranvias-vias-1889.js'),
    ...de(EJES['1911'], 4, 'tranvias-vias.js'),
  ]
}

const CABECERA = `/**
 * Las rutas de los tranvías en movimiento (#735): por época, polilíneas continuas unidas de los ejes ya leídos
 * (src/hitos/datos/tranvias-vias*.js), orientadas con el extremo más cercano a la Plaza Bolívar al inicio.
 * Lo escribe tools/tranvias-mov-rutas.mjs: no lo edites a mano.
 *
 * Solo 1889 (tracción animal) y 1911 (eléctrico). 1936 y 1946 quedan en RUTAS_FUERA: el plano DCN no dibuja la
 * red. Un coche por ruta de largo ≥ LARGO_MINIMO. El movimiento es ilustrativo.
 *
 * No entra en el JS de entrada (tests/unit/tranvias-mov-rutas.test.js).
 */
`

/** El texto de src/tranvias-mov/rutas.js. */
export function textoDeRutas(rutas = calcularRutas()) {
  const listas = []
  const enUna = (k, v) => (Array.isArray(v) && Array.isArray(v[0]) ? `@@${listas.push(JSON.stringify(v)) - 1}@@` : v)
  const datos = JSON.stringify({
    tolerancia: TOLERANCIA_EMPALME_M,
    largoMinimo: LARGO_MINIMO,
    rutas,
    fuera: FUERA,
  }, enUna, 1).replace(/"@@(\d+)@@"/g, (_, i) => listas[i])
  return `${CABECERA}const DATOS = ${datos} // fin de los datos

const congelar = (v) => (Array.isArray(v) ? Object.freeze(v.map(congelar)) : v && typeof v === 'object'
  ? Object.freeze(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, congelar(x)]))) : v)

/** La tolerancia de empalme con que se unieron, en metros. */
export const TOLERANCIA_EMPALME_M = DATOS.tolerancia
/** El largo mínimo (m) por época para que una cadena lleve coche. */
export const LARGO_MINIMO = congelar(DATOS.largoMinimo)
/** Las rutas, una por línea principal de 1889 y 1911. */
export const RUTAS = congelar(DATOS.rutas)
/** Las épocas sin coche de tranvía, con su motivo. */
export const RUTAS_FUERA = congelar(DATOS.fuera)
`
}

export function medir(rutas = calcularRutas()) {
  return {
    porEpoca: [3, 4].map((epoca) => ({
      epoca,
      año: AÑOS[epoca],
      n: rutas.filter((r) => r.epoca === epoca).length,
      largos: rutas.filter((r) => r.epoca === epoca).map((r) => ({ id: r.id, largoM: r.largoM })),
    })),
    empalmeMasSeparado: rutas.flatMap((r) => r.empalmes.map((e) => ({ ruta: r.id, ...e })))
      .reduce((a, b) => (!a || b.separacionM > a.separacionM ? b : a), null),
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const texto = textoDeRutas()
  if (process.argv.includes('--medir')) {
    console.log(JSON.stringify(medir(), null, 1))
  } else if (process.argv.includes('--comprobar')) {
    const actual = readFileSync(SALIDA, 'utf8')
    if (actual !== texto) {
      console.error('src/tranvias-mov/rutas.js no es el que sale de los ejes: corre node tools/tranvias-mov-rutas.mjs')
      process.exit(1)
    }
  } else {
    mkdirSync(dirname(SALIDA), { recursive: true })
    writeFileSync(SALIDA, texto)
    console.log(`escrito ${SALIDA}`)
    console.log(JSON.stringify(medir(), null, 1))
  }
}
