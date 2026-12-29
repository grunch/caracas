#!/usr/bin/env node
// Uso: node tools/suelo-manzanas.mjs <mosaico.json> <informe 1772> <informe 1843> <informe 1889>
//   → public/plano/suelo-manzanas.png (RGB: distancia firmada a las manzanas de 1772, 1843 y 1889) y
//     public/datos/suelo-manzanas.json (dónde va). Ver tools/suelo-manzanas-lib.mjs. Los informes se leen como JSON.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { MARCAS } from '../src/marcas-datos.js'
import { HITOS } from '../src/hitos.js'
import { hitosConPlanta } from '../src/hitos/plantas.js'
import { visibleEn } from '../src/epocas.js'
import {
  EPOCAS_SUELO, poligonosDeInforme, recintosEnCuadraPropia, recintosDeHitos, conCalleDeHitos, sinFranjaAlPie, cajaDeManzanas, distanciaFirmada, plazasDeEpoca, despejarPlazas, soloCalles, codificar, metaSueloManzanas,
} from './suelo-manzanas-lib.mjs'

const [rutaMosaico, ...rutasInformes] = process.argv.slice(2)
if (!rutaMosaico || rutasInformes.length !== EPOCAS_SUELO.length) {
  console.error(`uso: node tools/suelo-manzanas.mjs <mosaico.json> ${EPOCAS_SUELO.map((e) => `<informe ${e.año}>`).join(' ')}`)
  process.exit(1)
}
// las calles de 1772 (todas, también las que el visor no dibuja como calzada por el error del calce) y sus plazuelas
const REFERENCIAS = path.resolve(import.meta.dirname, 'geo', 'referencias')
const PUBLICO = path.resolve(import.meta.dirname, '..', 'public')
try {
  const { metro } = JSON.parse(await readFile(rutaMosaico, 'utf8'))
  if (!(metro > 0)) throw new Error(`${rutaMosaico}: falta metro`)
  const informes = await Promise.all(rutasInformes.map(async (r) => JSON.parse(await readFile(r, 'utf8'))))
  const poligonos = informes.map(poligonosDeInforme)
  const hitos = hitosConPlanta()
  const leerReferencia = async (nombre) => JSON.parse(await readFile(path.join(REFERENCIAS, nombre), 'utf8'))
  const ejes1772 = (await leerReferencia('1772-calles-1936.json')).tramos.map((t) => t.puntos)
  const plazuelas1772 = (await leerReferencia('1772-plazuelas-1936.json')).plazuelas.map((p) => p.poligono)
  const cauces = await leerReferencia('1772-cauces.json')
  const agua1772 = [...cauces.lecho, ...cauces.agua_1936]
  const edificios1772 = hitos.filter((h) => !h.transitable && visibleEn(h.nace ?? 0, h.muere ?? 0, 1)).flatMap((h) => h.planta)
  const caja = cajaDeManzanas(poligonos, metro)
  const campos = EPOCAS_SUELO.map(({ año, epoca }, k) => {
    const campo = distanciaFirmada(poligonos[k], caja, { metro })
    const plazas = plazasDeEpoca(MARCAS, HITOS, epoca)
    console.log(`  ${año}: ${poligonos[k].length} manzanas, ${plazas.length} plazas`)
    const despejado = despejarPlazas(campo, caja, plazas, { metro })
    // en 1772 las calles salen de los ejes del plano (soloCalles), no de la banda alrededor de cada manzana
    if (año !== 1772) {
      const conHitos = conCalleDeHitos(despejado, caja, recintosEnCuadraPropia(informes[k], hitos, epoca), { metro })
      return sinFranjaAlPie(conHitos, caja, recintosDeHitos(hitos, epoca), { metro })
    }
    const suelo = soloCalles(campo, caja, { ejes: ejes1772, plazas: plazuelas1772, edificios: edificios1772, agua: agua1772, metro })
    // las plazas con marca siguen despejadas: lo que despejarPlazas cambió manda
    return { ...suelo, distancias: suelo.distancias.map((d, i) => (despejado.distancias[i] === campo.distancias[i] ? d : despejado.distancias[i])) }
  })
  const { ancho, alto, canales, datos } = codificar(campos)
  const manzanas = Object.fromEntries(EPOCAS_SUELO.map((e, k) => [e.año, poligonos[k].length]))
  const meta = metaSueloManzanas({ caja, ancho, alto, manzanas })
  const png = await sharp(Buffer.from(datos), { raw: { width: ancho, height: alto, channels: canales } })
    .png({ compressionLevel: 9 }).toBuffer()
  await mkdir(path.join(PUBLICO, 'plano'), { recursive: true })
  await mkdir(path.join(PUBLICO, 'datos'), { recursive: true })
  await writeFile(path.join(PUBLICO, meta.imagen), png)
  await writeFile(path.join(PUBLICO, 'datos', 'suelo-manzanas.json'), `${JSON.stringify(meta, null, 2)}\n`)
  console.log(`  ${meta.imagen}: ${ancho}×${alto}, ${(png.length / 1024).toFixed(0)} KiB`)
} catch (e) {
  console.error(`error: ${e.message}`)
  process.exit(1)
}
