import { expect, test } from '@playwright/test'
import { planEscala, semilla, validarToma } from '../../tools/escala-lib.mjs'
import { parametrosDeUrl } from '../../tools/capturas-referencia-lib.mjs'
import { abrirPagina, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara } from './capturas-referencia-pagina.mjs'

test('el peatón de la plaza vuelve al mismo apoyo después de girar', async ({ browser, baseURL }) => {
  test.setTimeout(240000)
  const { contexto, pagina } = await abrirPagina(browser, { ancho: 390, alto: 520, semilla })
  try {
    const sitio = await prepararSitio(pagina, { url: baseURL + '/', parametros: parametrosDeUrl({ perfil: 'liviano' }) })
    const [parada, giro] = planEscala().filter(t => ['parada', 'giro'].includes(t.etapa))
    await ponerModo(pagina, parada.modo)
    await ponerEpocaDeToma(pagina, parada, sitio)
    await ponerCamara(pagina, parada)
    async function observar(toma) {
      await pagina.evaluate(t => window.lab.detalleColonial.fijarTiempo(t), toma.t)
      await pagina.waitForFunction(() => !window.lab.detalleColonial.cuenta.pendientes)
      const estado = await pagina.evaluate(async () => {
        const { detalleColonial: d, ciudad } = window.lab
        await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)))
        return { epoca: ciudad.U.uEpocaA.value, actores: d.actores(), pendientes: d.cuenta.pendientes }
      })
      validarToma(toma, estado)
      return estado.actores.find(a => a.id === toma.actor && a.lugar === toma.lugar)
    }
    const antes = await observar(parada)
    const durante = await observar(giro)
    expect(durante.giro).not.toEqual(antes.giro)
    expect(await observar(parada)).toEqual(antes)
  } finally {
    await contexto.close()
  }
})
