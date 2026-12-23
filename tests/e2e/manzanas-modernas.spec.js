import { test as base, expect } from '@playwright/test'
import { paqueteServido } from './datos.js'
import { estadoCorte } from './estado-corte.js'
import epocas from '../../src/manzanas/epocas-completas.json' with {type:'json'}
import {muertesSinR13En} from './continuidad-r13-pagina.js'
import {SIN_CALZADA_DE_1936} from './continuidad-r13.js'
import { casasSinPaleta } from './paletas-modernas.js'

// El desmontaje de la fixture tiene su propio plazo incluso si el arranque agota el del test.
const test = base.extend({
  informe: async ({ page }, usar, info) => {
    const pendientes = new Set()
    const datos = { tiempos: {}, errores: [], estado: null, etapa: 'inicio' }
    page.on('request', r => pendientes.add(r))
    page.on('requestfinished', r => pendientes.delete(r))
    page.on('requestfailed', r => pendientes.delete(r))
    page.on('pageerror', x => datos.errores.push(x.message))
    page.on('console', x => {
      if (x.type() === 'error' && /shader|GLSL|VALIDATE_STATUS/.test(x.text())) datos.errores.push(x.text())
    })
    await usar(datos)
    if (info.status === 'skipped') return
    const body = JSON.stringify({ ...datos, pendientes: [...pendientes].map(r => new URL(r.url()).pathname) })
    if (info.status !== 'passed') console.error('Transición incompleta', body)
    await info.attach('transicion-' + datos.año, { contentType: 'application/json', body })
  },
})

// Ambos casos consultan el índice servido. Solo el primero baja el paquete desde Node.
async function exigirCanal(request, año) {
  const m=await request.get('/datos/suelo-manzanas-modernas.json')
  test.skip(!m.ok()||!(m.headers()['content-type']??'').includes('json'),'El release todavía no contiene el suelo de manzanas modernas')
  const meta=await m.json();test.skip(!meta.canales.includes(año),`El paquete todavía no incluye ${año}`)
}

for (const año of epocas) {
  const e = [1911, 1936, 1946].indexOf(año) + 4
  test(`continuidad y paletas del paquete servido en ${año}`, async ({ request }) => {
    await exigirCanal(request, año)
    const d = await paqueteServido(request, '/datos/ciudad.pak', {
      vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, paletas: Uint8Array, marcos: Float32Array,
    })
    expect(d, 'el sitio no sirve datos/ciudad.pak').not.toBeNull()
    // continuidad, con la R13 (specs/13): una casa en pie en la época anterior solo falta si un hito retiró su manzana entera.
    // No se compara la cantidad de casas: en el km² de la muestra, El Silencio retira en 1946 más de las que nacen.
    const faltas=await muertesSinR13En(request,d,e)
    // Desde el #442 la tercera regla se mide contra el núcleo de calzada de 1936 (datos/calles-1936.json). Un release
    // anterior al paso que lo genera no lo trae, y entonces las muertes que SOLO ese mecanismo podría explicar quedan
    // sin decidir: se anotan y no se dan por buenas, mientras las otras dos reglas se siguen juzgando enteras. En el
    // km² de la muestra de datos-2026-12-01-1bc80d4 son 2 muertes de 1936 (de 5) y ninguna de 1911 ni de 1946.
    const sinDecidir=faltas.filter(f=>f.motivo===SIN_CALZADA_DE_1936)
    if(sinDecidir.length){
     const aviso=`R13 ${año}: ${sinDecidir.length} muertes quedan SIN DECIDIR porque este release no trae datos/calles-1936.json (casas ${sinDecidir.map(f=>f.casa).join(', ')})`
     test.info().annotations.push({type:'R13 sin decidir',description:aviso})
     console.warn(aviso) // en el informe HTML la anotación se ve; en el log del CI, no: una guardia que no pudo decidir tiene que sonar
    }
    expect(faltas.filter(f=>f.motivo!==SIN_CALZADA_DE_1936)).toEqual([])
    expect(casasSinPaleta(d, e)).toEqual([])
  })
}

// Calidad de escritorio, transición real y detalle de las casas.
test.use({ viewport: { width: 800, height: 600 } })
for (const año of epocas) {
  test(`manzanas completas, patios verdes y transición en ${año}`, async ({ page, informe }) => {
    test.setTimeout(180000)
    informe.año = año
    await exigirCanal(page.request, año)
    const e = [1911, 1936, 1946].indexOf(año) + 4
    const inicio = Date.now()
    const { tiempos } = informe
    async function esperar(etapa, condicion, timeout = test.info().timeout) {
      informe.etapa = etapa
      await expect.poll(async () => {
        informe.estado = await page.evaluate(estadoCorte, e)
        return condicion(informe.estado)
      }, { timeout, intervals: [100, 250, 500], message: etapa }).toBe(true)
      tiempos[etapa] = Date.now() - inicio
    }
    await page.goto('/?sinintro&sinsw&detallecasas=1&verbalcones')
    await esperar('casas', s => s.listo && s.casas && s.linea)
    await page.evaluate(e => lab.lineaDeTiempo.elegir(e), e)
    await esperar('ola', s => {
      if (s.epoca === e) tiempos.corte ??= Date.now() - inicio
      return s.epoca === e && s.ola >= 9000
    })
    await esperar('canal', s => s.canal === 1, 30000)
    await esperar('detalle', s => s.mallas > 0, 30000)
    console.log('Corte de ' + año + ' (ms)', tiempos)
    expect(informe.errores).toEqual([])
  })
}
