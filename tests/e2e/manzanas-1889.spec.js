import {test,expect} from '@playwright/test'
import {cajaDeLaMuestra,paqueteServido} from './datos.js'
import {muertesSinR13En} from './continuidad-r13-pagina.js'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

// El paquete servido, decodificado en Node, con las casas en pie en 1843 y en 1889. Lo usan las dos pruebas, y las
// dos se saltan si el release todavía no trae la continuidad.
async function paqueteDe1889(request){
 const d=await paqueteServido(request,'/datos/ciudad.pak',{vertices:Float32Array,techos:Uint32Array,vida:Uint32Array,paletas:Uint8Array,historia:Uint8Array,historia1946:Uint8Array})
 expect(d,'el sitio no sirve datos/ciudad.pak').not.toBeNull()
 test.skip(!d.paletas?.some((p,i)=>p>0&&d.vida[i]%8===2&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>=4)),'El release aún no incluye la continuidad de las manzanas en 1889')
 const vivos=e=>Array.from(d.vida).flatMap((v,i)=>v%8<=e&&(!(v>>3)||e<(v>>3))?[i]:[])
 return {d,antes:vivos(2),despues:vivos(3)}
}

// Sin página (#672): la continuidad de 1843 a 1889 y la R13 son lógica pura sobre los datos servidos.
test('1889 mantiene las casas generadas de 1843 y añade tejido con la misma paleta',async({request})=>{
 const {d,antes,despues}=await paqueteDe1889(request)
 // continuidad, con la R13 (specs/13) y los tres mecanismos del generador (tests/e2e/continuidad-r13.js)
 expect(await muertesSinR13En(request,d,3)).toEqual([])
 // El tejido nuevo solo se cuenta con los datos completos: en el km² de la muestra pasa lo contrario que en la
 // ciudad entera, porque el recorte se queda con las muertes y lo que nace crece casi todo afuera. Medido en
 // datos-2026-11-29-324c5f9: la muestra va de 1.331 casas en 1843 a 1.312 en 1889, y los datos completos, de 4.164
 // a 4.801. El manifiesto de la muestra se reconoce porque trae `caja` (tools/muestra.mjs); el completo, no.
 if(!(await cajaDeLaMuestra(request)))expect(despues.length).toBeGreaterThan(antes.length)
 expect(despues.every(i=>d.paletas[i]>0)).toBe(true)
 // El mismo índice conserva huella, semilla y paleta. Puede reformarse en la época siguiente.
 const vivos=antes.filter(i=>!(d.vida[i]>>3)||(d.vida[i]>>3)>3)
 const cambios=vivos.filter(i=>d.historia[i*6+2]!==d.historia[i*6+3])
 expect(cambios.length>0).toBe(Boolean(d.historia1946))
 expect(cambios.every(i=>(d.historia[i*6+3]>>4)>=(d.historia[i*6+2]>>4))).toBe(true)
 // De orillas (7) puede pasar al damero. Los estilos urbanos 0–4 siguen su orden histórico.
 const urbanos=cambios.filter(i=>(d.historia[i*6+2]&15)<=4)
 expect(urbanos.every(i=>(d.historia[i*6+3]&15)>=(d.historia[i*6+2]&15)&&(d.historia[i*6+3]&15)<=4)).toBe(true)
})

test('el detalle colonial de 1843 sigue en 1889, y en 1911 sigue solo si el paquete lo continúa',async({page})=>{
 // tres cambios de época y de cámara que avanzan por cuadros: con render por software (CI) cada uno tarda decenas de segundos
 test.setTimeout(180_000)
 const {d,antes,despues}=await paqueteDe1889(page.request),indices=new Set(despues)
 const continua1911=antes.some(i=>indices.has(i)&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>4))
 const errores=[];page.on('pageerror',e=>errores.push(e.message))
 await page.goto('/?sinintro&sinsw&detallecasas=1&verbalcones')
 await page.waitForFunction(()=>window.lab?.ready&&window.lab.casasListas&&window.lab.detalleColonial?.cuenta.mallas>0)
 const inicial=await page.evaluate(()=>window.lab.detalleColonial.cuenta)
 await page.evaluate(()=>window.lab.lineaDeTiempo.elegir(3))
 await page.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===3&&window.lab.ciudad.U.uOlaEpoca.value>=9000)
 const actual=await page.evaluate(()=>window.lab.detalleColonial.cuenta)
 expect(actual.mallas).toBeGreaterThan(0)
 expect(actual.unidades.map(m=>m.balcones)).toEqual(inicial.unidades.map(m=>m.balcones))
 await page.evaluate(()=>window.lab.lineaDeTiempo.elegir(4))
 // la ola avanza por cuadros (paso máximo de 1 s con render por software): se espera que termine, no un plazo fijo; después, un cuadro más (por software tarda segundos)
 await page.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===4&&window.lab.ciudad.U.uOlaEpoca.value>=9000)
 if(continua1911)await expect.poll(()=>page.evaluate(()=>window.lab.detalleColonial.cuenta.mallas),{timeout:30000}).toBeGreaterThan(0)
 else await expect.poll(()=>page.evaluate(()=>window.lab.detalleColonial.cuenta.mallas),{timeout:30000}).toBe(0)
 expect(errores).toEqual([])
})
