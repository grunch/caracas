import {test,expect} from '@playwright/test'
import {paqueteServido} from './datos.js'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

// El paquete servido, decodificado en Node, con las casas en pie en 1772 y en 1843. Lo usan las dos pruebas, y las
// dos se saltan si el release todavía no trae la continuidad.
async function paqueteDe1843(request){
 const d=await paqueteServido(request,'/datos/ciudad.pak',{vida:Uint32Array,paletas:Uint8Array,historia:Uint8Array,historia1946:Uint8Array})
 expect(d,'el sitio no sirve datos/ciudad.pak').not.toBeNull()
 test.skip(!d.paletas?.some((p,i)=>p>0&&d.vida[i]%8===1&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>=3)),'El release aún no incluye la continuidad de las manzanas en 1843')
 const vivos=e=>Array.from(d.vida).flatMap((v,i)=>v%8<=e&&(!(v>>3)||e<(v>>3))?[i]:[])
 return {d,antes:vivos(1),despues:vivos(2)}
}

// Sin página (#672): la continuidad de 1772 a 1843 es lógica pura sobre el paquete servido.
test('1843 conserva tejido colonial y expansión tras el retiro exclusivo de 1772',async({request})=>{
 const {d,antes,despues}=await paqueteDe1843(request),indices=new Set(despues)
 // Las versiones retraídas terminan en 1843; las demás deben seguir presentes.
 expect(antes.every(i=>indices.has(i)||d.vida[i]===17)).toBe(true);expect(despues.length).toBeGreaterThan(antes.length)
 expect(despues.every(i=>d.paletas[i]>0)).toBe(true)
 // El mismo índice conserva huella, semilla y paleta. Puede reformarse en la época siguiente.
 const vivos=antes.filter(i=>!(d.vida[i]>>3)||(d.vida[i]>>3)>2)
 const cambios=vivos.filter(i=>d.historia[i*6+1]!==d.historia[i*6+2])
 expect(cambios.length>0).toBe(Boolean(d.historia1946))
 expect(cambios.every(i=>(d.historia[i*6+2]>>4)>=(d.historia[i*6+1]>>4))).toBe(true)
})

test('el detalle colonial de 1772 sigue en 1843, y en 1911 sigue solo si el paquete lo continúa',async({page})=>{
 // tres cambios de época y de cámara que avanzan por cuadros: con render por software (CI) cada uno tarda decenas de segundos
 test.setTimeout(180_000)
 const {d,antes}=await paqueteDe1843(page.request)
 const continua1911=antes.some(i=>d.paletas[i]>0&&(!(d.vida[i]>>3)||(d.vida[i]>>3)>4))
 const errores=[];page.on('pageerror',e=>errores.push(e.message))
 await page.goto('/?sinintro&sinsw&detallecasas=1&verbalcones')
 await page.waitForFunction(()=>window.lab?.ready&&window.lab.casasListas&&window.lab.detalleColonial?.cuenta.mallas>0)
 const inicial=await page.evaluate(()=>window.lab.detalleColonial.cuenta)
 await page.evaluate(()=>window.lab.lineaDeTiempo.elegir(2))
 await page.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===2&&window.lab.ciudad.U.uOlaEpoca.value>=9000)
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
