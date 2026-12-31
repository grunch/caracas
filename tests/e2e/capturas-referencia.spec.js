import { expect, test } from '@playwright/test'
import { EPOCAS, parametrosDeUrl, planDeTomas } from '../../tools/capturas-referencia-lib.mjs'
import {
  abrirPagina, escenasDelSitio, fotografiar, ponerCamara, ponerEpocaDeToma, ponerModo, prepararSitio,
} from './capturas-referencia-pagina.mjs'

// #824 (T82.G00.5): las cámaras fijas de referencia en el sitio de verdad, con los mismos pasos que el guion
// tests/e2e/capturas-referencia.mjs. Con la muestra del CI alcanza La Torre, a 120 m de la plaza.
const EN_1772 = EPOCAS.find((e) => e.año === 1772)
const EN_1946 = EPOCAS.find((e) => e.año === 1946)
const OPCIONES = { ancho: 960, alto: 600, semilla: 1, perfil: 'completo' }

async function abrir(browser, baseURL, sinRecurso = []) {
  const { contexto, pagina, red } = await abrirPagina(browser, { ...OPCIONES, sinRecurso })
  const sitio = await prepararSitio(pagina, { url: `${baseURL}/`, parametros: parametrosDeUrl(OPCIONES) })
  const [torre] = await escenasDelSitio(pagina, ['la-torre'])
  return { contexto, pagina, red, sitio, torre }
}

async function tomar(pagina, red, sitio, toma) {
  await ponerModo(pagina, toma.modo)
  await ponerEpocaDeToma(pagina, toma.epoca, sitio)
  await ponerCamara(pagina, toma)
  return fotografiar(pagina, red, toma, OPCIONES)
}

test('La Torre a cámara fija: el manifiesto guarda todo y 1946 se pone con su plano', async ({ browser, baseURL }) => {
  test.setTimeout(process.env.CI ? 720_000 : 300_000)
  // Arrange
  const { contexto, pagina, red, sitio, torre } = await abrir(browser, baseURL)
  const errores = []
  pagina.on('pageerror', (e) => errores.push(e.message))
  const [intermedia] = planDeTomas({ escenas: [torre], camaras: ['intermedia'], epocas: [EN_1772], modos: ['color'] })
  const [aPie] = planDeTomas({ escenas: [torre], camaras: ['a-pie'], epocas: [EN_1946], modos: ['color'] })

  // Act
  const de1772 = await tomar(pagina, red, sitio, intermedia)
  const otraVez = await fotografiar(pagina, red, intermedia, OPCIONES)
  const de1946 = await tomar(pagina, red, sitio, aPie)
  await contexto.close()

  // Assert: los campos que pide #824, con lo que el sitio tenía puesto
  const e = de1772.entrada
  expect(e).toMatchObject({ modo: 'color', epoca: { indice: 1, año: 1772 }, semilla: 1, fov: 35 })
  expect(e.resolucion).toEqual({ ancho: 960, alto: 600, dpr: 1 })
  expect(e.perfil.calidad).toBe('completo')
  expect(e.posicion).toHaveLength(3)
  expect(e.objetivo[0]).toBeCloseTo(intermedia.vista.x, 1)
  expect(e.carga).toMatchObject({ listo: true, olaTerminada: true, pendientes: 0 })
  expect(e.carga.atlas).toMatchObject({ texturas: 1, pendientes: 0 })
  expect(e.imagen.vacia).toBe(false)
  // la misma toma dos veces, sin mover nada: los mismos píxeles
  expect(otraVez.png.equals(de1772.png)).toBe(true)
  // 1946, explícitamente: la época puesta, su plano y el paseo a pie de frente a La Torre
  const p = de1946.entrada
  expect(p.epoca).toEqual({ indice: 6, año: 1946 })
  expect(p.plano.epoca).toContain('plano/1946/')
  expect(p.fov).toBe(60)
  expect(p.aPie.rumbo).toBeCloseTo(-aPie.vista.yaw, 6)
  expect(errores).toEqual([])
})

test('un recurso ausente deja la toma marcada como incompleta, con el recurso', async ({ browser, baseURL }) => {
  test.setTimeout(process.env.CI ? 360_000 : 240_000)
  // Arrange: sin el plano de 1772
  const { contexto, pagina, red, sitio, torre } = await abrir(browser, baseURL, ['**/plano/1772/**'])
  const [toma] = planDeTomas({ escenas: [torre], camaras: ['oblicua'], epocas: [EN_1772], modos: ['color'] })

  // Act
  const { entrada } = await tomar(pagina, red, sitio, toma)
  await contexto.close()

  // Assert
  const incompletas = entrada.avisos.filter((a) => a.tipo === 'incompleta').map((a) => a.detalle)
  expect(incompletas.some((d) => d.includes('recurso ausente') && d.includes('plano/1772/'))).toBe(true)
  expect(entrada.plano.epoca).toBeNull()
})
