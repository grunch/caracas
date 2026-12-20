// Compara dos corridas de tests/e2e/capturas-referencia.mjs (#824; no es un test):
//   node tests/e2e/capturas-referencia-comparar.mjs <carpeta A> <carpeta B> [--tolerancia 0] [--fraccion 0]
// Primero los parámetros de cada toma (manifiesto.json: plano, posición, objetivo, FOV, resolución, perfil, modo,
// época, semilla, paseo a pie); después, píxel a píxel. Un píxel es distinto si algún canal difiere más que
// `--tolerancia` (0–255); una toma pasa si la fracción de píxeles distintos no supera `--fraccion`. Por omisión,
// igualdad exacta. Sale con 0 si todo coincide y con 1 si no. Con --diferencias <carpeta> escribe, por toma distinta,
// una imagen con los píxeles que cambiaron en rojo.
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { compararManifiestos, compararPixeles } from '../../tools/capturas-referencia-lib.mjs'

const args = process.argv.slice(2)
const valor = (nombre, omision) => {
  const i = args.indexOf(nombre)
  return i < 0 ? omision : args[i + 1]
}
const [a, b] = args.filter((x, i) => !x.startsWith('--') && !args[i - 1]?.startsWith('--'))
if (!a || !b) {
  console.error('uso: node tests/e2e/capturas-referencia-comparar.mjs <carpeta A> <carpeta B> [--tolerancia N] [--fraccion F] [--diferencias carpeta]')
  process.exit(2)
}
const tolerancia = Number(valor('--tolerancia', 0))
const fraccionMaxima = Number(valor('--fraccion', 0))
if (!Number.isFinite(tolerancia) || tolerancia < 0 || tolerancia > 255 ||
    !Number.isFinite(fraccionMaxima) || fraccionMaxima < 0 || fraccionMaxima > 1) {
  throw Error('Se requieren tolerancia entre 0 y 255 y fracción entre 0 y 1')
}
const carpetaDiferencias = valor('--diferencias', null)

const leer = async (c) => JSON.parse(await readFile(path.join(c, 'manifiesto.json'), 'utf8'))
const [ma, mb] = await Promise.all([leer(a), leer(b)])
const crudo = (archivo) => sharp(archivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true })

let fallas = 0
for (const manifiesto of [ma, mb]) {
  if (!manifiesto.tomas.some(t => t.existe && t.archivo)) throw Error('No hay capturas comparables')
  for (const t of manifiesto.tomas.filter(t => t.existe)) {
    if (!t.archivo || t.avisos.length) {
      console.error('Captura ausente o con avisos', t.id)
      fallas++
    }
    if (t.archivo && (path.basename(t.archivo) !== t.archivo || !t.archivo.endsWith('.png'))) {
      throw Error('Nombre de archivo de captura inválido')
    }
  }
}
for (const d of compararManifiestos(ma, mb)) {
  fallas++
  console.log(`PARÁMETRO ${d.id} · ${d.campo}: ${JSON.stringify(d.a)} ≠ ${JSON.stringify(d.b)}`)
}
if (carpetaDiferencias) await mkdir(carpetaDiferencias, { recursive: true })
const deB = new Map(mb.tomas.map((t) => [t.id, t]))
for (const t of ma.tomas.filter((x) => x.existe && x.archivo && deB.get(x.id)?.existe && deB.get(x.id).archivo)) {
  const [ia, ib] = await Promise.all([crudo(path.join(a, t.archivo)), crudo(path.join(b, deB.get(t.id).archivo))])
  const r = compararPixeles(ia.data, ib.data, { tolerancia })
  const pasa = r.fraccion <= fraccionMaxima
  if (!pasa) fallas++
  console.log(`${pasa ? 'igual' : 'DISTINTA'} ${t.id} · ${r.distintos} píxeles distintos (${(r.fraccion * 100).toFixed(4)} %), máx. ${r.maxDiferencia}`)
  if (!pasa && carpetaDiferencias) {
    const marca = Buffer.from(ia.data)
    for (let i = 0; i < marca.length; i += 4) {
      const d = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(ia.data[i + k] - ib.data[i + k])))
      if (d > tolerancia) marca.set([255, 0, 0, 255], i)
    }
    await sharp(marca, { raw: { width: ia.info.width, height: ia.info.height, channels: 4 } }).png()
      .toFile(path.join(carpetaDiferencias, t.archivo))
  }
}
console.log(fallas ? `${fallas} diferencias (tolerancia ${tolerancia}, fracción ${fraccionMaxima})` : 'las dos corridas coinciden')
process.exitCode = fallas ? 1 : 0
