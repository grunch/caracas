import {test,expect} from '@playwright/test'
import {gunzipSync} from 'node:zlib'
import {decodificarPak} from '../../src/pak.js'
import {muertesSinR13En} from './continuidad-r13-pagina.js'

test('1889 mantiene las casas generadas de 1843 y añade tejido con la misma paleta',async({page})=>{
 // tres cambios de época y de cámara que avanzan por cuadros: con render por software (CI) cada uno tarda decenas de segundos
 test.setTimeout(180_000)
 const respuesta=await page.request.get('/datos/ciudad.pak');expect(respuesta.ok()).toBe(true)
 const bytes=await respuesta.body(),b=bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes
 const d=decodificarPak(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),{vertices:Float32Array,techos:Uint32Array,vida:Uint32Array,paletas:Uint8Array,historia:Uint8Array},()=>{})
 test.skip(!d.paletas?.some((p,i)=>p>0&&d.vida[i]%8===2&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>=4)),'El release aún no incluye la continuidad de las manzanas en 1889')
 const vivos=e=>Array.from(d.vida).flatMap((v,i)=>v%8<=e&&(!(v>>3)||e<(v>>3))?[i]:[])
 const antes=vivos(2),despues=vivos(3),indices=new Set(despues)
 // continuidad, con la R13 (specs/13) y los tres mecanismos del generador (tests/e2e/continuidad-r13.js)
 expect(await muertesSinR13En(page,d,3)).toEqual([])
 // El tejido nuevo solo se cuenta con los datos completos: en el km² de la muestra pasa lo contrario que en la
 // ciudad entera, porque el recorte se queda con las muertes y lo que nace crece casi todo afuera. Medido en
 // datos-2026-11-29-324c5f9: la muestra va de 1.331 casas en 1843 a 1.312 en 1889, y los datos completos, de 4.164
 // a 4.801. El manifiesto de la muestra se reconoce porque trae `caja` (tools/muestra.mjs); el completo, no.
 const manifiesto=await page.request.get('/datos/manifiesto.json')
 const recortado=manifiesto.ok()&&(manifiesto.headers()['content-type']??'').includes('json')&&!!(await manifiesto.json()).caja
 if(!recortado)expect(despues.length).toBeGreaterThan(antes.length)
 expect(despues.every(i=>d.paletas[i]>0)).toBe(true)
 expect(antes.every(i=>d.historia[i*6+2]===d.historia[i*6+3])).toBe(true)
 const continua1911=antes.some(i=>indices.has(i)&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>4))
 const errores=[];page.on('pageerror',e=>errores.push(e.message))
 await page.goto('/?sinintro&sinsw&detallecasas=1&verbalcones')
 await page.waitForFunction(()=>window.lab?.ready&&window.lab.casasListas&&window.lab.detalleColonial?.cuenta.mallas>0)
 const inicial=await page.evaluate(()=>window.lab.detalleColonial.cuenta)
 await page.evaluate(()=>window.lab.lineaDeTiempo.elegir(3))
 await page.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===3&&window.lab.ciudad.U.uOlaEpoca.value>=9000)
 const actual=await page.evaluate(()=>window.lab.detalleColonial.cuenta)
 expect(actual.mallas).toBe(inicial.mallas);expect(actual.unidades.map(m=>m.balcones)).toEqual(inicial.unidades.map(m=>m.balcones))
 await page.evaluate(()=>window.lab.lineaDeTiempo.elegir(4))
 // la ola avanza por cuadros (paso máximo de 1 s con render por software): se espera que termine, no un plazo fijo; después, un cuadro más (por software tarda segundos)
 await page.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===4&&window.lab.ciudad.U.uOlaEpoca.value>=9000)
 if(continua1911)await expect.poll(()=>page.evaluate(()=>window.lab.detalleColonial.cuenta.mallas),{timeout:30000}).toBeGreaterThan(0)
 else await expect.poll(()=>page.evaluate(()=>window.lab.detalleColonial.cuenta.mallas),{timeout:30000}).toBe(0)
 expect(errores).toEqual([])
})
