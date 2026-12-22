// La puerta de #978 (R2 de specs/13): ningún árbol en pie en 1772 con el pie en una calle de esa época, medido sobre los
// árboles servidos (public/datos/arboles.bin) y todas las calles que traza su plano (tools/geo/referencias).
//
// Uso: node tools/arboles-en-calzada-1772.mjs [arboles.bin]      Sale con 1 si hay alguno.
import { readFileSync } from 'node:fs'
import { decodificarArboles } from '../src/arboles.js'
import { ANCHO_CALLE_1772_M } from './manzanas-1772-lib.mjs'
import { arbolesEnCalzada } from './manzanas-arboles-lib.mjs'

const EPOCA_1772 = 1
const ROCE_M = 0.2 // el .bin redondea la posición a píxeles de medio metro
const bin = readFileSync(process.argv[2] ?? 'public/datos/arboles.bin')
const datos = decodificarArboles(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength))
const { plano: { metro } } = JSON.parse(readFileSync('public/datos/ciudad.json', 'utf8'))
const arboles = Array.from({ length: datos.n }, (_, i) => ({ x: datos.x[i], y: datos.y[i], nace: datos.nace[i], muere: datos.muere[i] }))
const ejes = JSON.parse(readFileSync('tools/geo/referencias/1772-calles-1936.json', 'utf8')).tramos.map((t) => t.puntos)
const malos = arbolesEnCalzada(arboles, { ejes, anchoM: ANCHO_CALLE_1772_M - 2 * ROCE_M, metro, epoca: EPOCA_1772 })
for (const { x, y } of malos.slice(0, 20)) console.log(`árbol en (${x}, ${y}) px`)
console.log(`${malos.length} árboles de 1772 en una calle (${ejes.length} tramos)`)
if (malos.length) process.exitCode = 1
