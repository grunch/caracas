// node tests/e2e/torre-capturas.mjs http://localhost:5490/ docs/capturas/torre-g02
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { deepStrictEqual, ok } from 'node:assert'
import { argumentosDeChromium, abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma,
  ponerCamara, esperarCarga, leerEstado } from './capturas-referencia-pagina.mjs'

const [, , url, destino] = process.argv
const vistas = [
  ['aerea', { x: 113, z: -84, dist: 148, yaw: -.67, pitch: .86 }],
  ['sur', { x: 51.86551, z: -36.86641, yaw: -.96185 }],
  ['oeste', { x: 64, z: -87, yaw: -2.7 }],
  ['balcones', { x: 77, z: -162, yaw: -.86 }],
]
await mkdir(destino, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })
try {
  const { pagina, red } = await abrirPagina(navegador, { ancho: 1440, alto: 900, semilla: 819 })
  const errores = []
  pagina.on('pageerror', e => errores.push(e.message))
  pagina.on('console', e => { if (e.type() === 'error') { errores.push(e.text()); console.warn(e.text()) } })
  const datos = await prepararSitio(pagina, { url, parametros: '?sinsw&sinintro&pesado&torre=1&capture' })
  await ponerModo(pagina, 'color')
  const registro = {}
  for (const año of [1772, 1936]) {
    // Sin ?planos el visor en color deja vacía la ranura de la lámina histórica.
    await ponerEpocaDeToma(pagina, { año }, { ...datos, planos: [] })
    for (const [nombre, vista] of vistas) {
      await ponerCamara(pagina, { camara: nombre === 'aerea' ? 'orbital' : 'a-pie', vista })
      const clave = año + '-' + nombre
      for (const modo of ['clasico', 'experimental']) {
        await pagina.evaluate(modo => window.lab.torre.configurar({ modo }), modo)
        await pagina.waitForFunction(modo => window.lab.torre.activas?.suelo === (modo === 'experimental'), modo)
        const carga = await esperarCarga(pagina, red, { tope: 30000 })
        ok(carga.estable && carga.olaTerminada && carga.planoAlDia && carga.planoCorrecto && carga.arboles && carga.hitos && carga.casasListas, JSON.stringify(carga))
        deepStrictEqual(carga.fallidos, [])
        const estado = await leerEstado(pagina)
        if (modo === 'clasico') registro[clave] = estado
        else deepStrictEqual(estado, registro[clave], clave)
        ok(estado.epoca === (año === 1772 ? 1 : 5))
        const archivo = destino + '/' + clave + '-' + modo + '.png'
        await pagina.screenshot({ path: archivo })
        console.log(archivo, estado.posicion)
      }
    }
  }
  deepStrictEqual(errores, [])
  await writeFile(destino + '/camaras.json', JSON.stringify(registro, null, 2) + '\n')
} finally {
  await navegador.close()
}
