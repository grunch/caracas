import {test,expect} from '@playwright/test'
import {gunzipSync} from 'node:zlib'
import {decodificarPak} from '../../src/pak.js'
import epocas from '../../src/manzanas/epocas-completas.json' with {type:'json'}
import {muertesSinR13En} from './continuidad-r13-pagina.js'
import {SIN_CALZADA_DE_1936} from './continuidad-r13.js'
import { casasSinPaleta } from './paletas-modernas.js'

// Aquí importan los canales y la malla. Se mantiene la transición real, la calidad
// de escritorio (lado corto >= 600) y el detalle de las casas, con menos píxeles.
test.use({ viewport: { width: 800, height: 600 } })
for(const año of epocas)test(`manzanas completas, patios verdes y continuidad en ${año}`,async({page})=>{
 test.setTimeout(180000)
 const m=await page.request.get('/datos/suelo-manzanas-modernas.json')
 test.skip(!m.ok()||!(m.headers()['content-type']??'').includes('json'),'El release todavía no contiene el suelo de manzanas modernas')
 const meta=await m.json();test.skip(!meta.canales.includes(año),`El paquete todavía no incluye ${año}`)
 const r=await page.request.get('/datos/ciudad.pak'),bytes=await r.body(),b=bytes[0]===31?gunzipSync(bytes):bytes
 const d=decodificarPak(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),{vertices:Float32Array,techos:Uint32Array,vida:Uint32Array,paletas:Uint8Array,marcos:Float32Array},()=>{})
 const e=[1911,1936,1946].indexOf(año)+4
 // continuidad, con la R13 (specs/13): una casa en pie en la época anterior solo falta si un hito retiró su manzana entera.
 // No se compara la cantidad de casas: en el km² de la muestra, El Silencio retira en 1946 más de las que nacen.
 const faltas=await muertesSinR13En(page.request,d,e)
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
 const errores=[];page.on('pageerror',x=>errores.push(x.message));page.on('console',x=>{if(x.type()==='error'&&/shader|GLSL|VALIDATE_STATUS/.test(x.text()))errores.push(x.text())})
 const pendientes = new Set()
 page.on('request', r => pendientes.add(r))
 page.on('requestfinished', r => pendientes.delete(r))
 page.on('requestfailed', r => pendientes.delete(r))
 const inicio = Date.now()
 const tiempos = {}
 await page.goto('/?sinintro&sinsw&detallecasas=1&verbalcones')
 await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas&&lab.lineaDeTiempo)
 tiempos.casas = Date.now() - inicio
 await page.evaluate(e=>lab.lineaDeTiempo.elegir(e),e)
 // Si la espera se agota, el último estado observado queda en el informe de Playwright.
 await test.step('esperar el corte y el fin de la ola', async () => {
   let estado
   try {
     await expect.poll(async () => {
       estado = await page.evaluate(() => {
         const u = lab.ciudad.U
         return { epoca: u.uEpocaA.value, ola: u.uOlaEpoca.value, mallas: lab.detalleColonial?.cuenta?.mallas }
       })
       if (estado.epoca === e) tiempos.corte ??= Date.now() - inicio
       return estado.epoca === e && estado.ola >= 9000
     }, { timeout: test.info().timeout, intervals: [100, 250, 500] }).toBe(true)
     tiempos.ola = Date.now() - inicio
   } finally {
     const informe = JSON.stringify({ tiempos, estado, errores, pendientes: [...pendientes].map(r => new URL(r.url()).pathname) })
     if (!tiempos.ola) console.error('Transición incompleta', informe)
     await test.info().attach('transicion-' + año, {
       contentType: 'application/json',
       body: informe,
     })
   }
 })
 // con la ciudad entera y render por software, la imagen del campo (4666 × 3715) y el detalle de cerca tardan más que los 5 s de un poll
 await expect.poll(()=>page.evaluate(k=>lab.ciudad.U.uManzanasModernasCanales.value.toArray()[k],e-4),{timeout:30000}).toBe(1)
 await expect.poll(()=>page.evaluate(()=>lab.detalleColonial.cuenta.mallas),{timeout:30000}).toBeGreaterThan(0)
 tiempos.detalle = Date.now() - inicio
 console.log('Corte de ' + año + ' (ms)', tiempos)
 expect(errores).toEqual([])
})
