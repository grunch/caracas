import {test,expect} from '@playwright/test'
import epocas from '../../src/manzanas/epocas-completas.json' with {type:'json'}

// El índice de los planos de época (plano/epocas.json) arranca con un tope de 5 s para no retener la línea
// de tiempo. Cuando tarda más —el servidor de desarrollo con los datos completos y el equipo cargado— la
// sesión entera se quedaba sin planos de época, sin reintento y con solo un aviso en la consola: 1946 no
// recibía nunca su plano y la espera de su E2E era imposible, no lenta (#433).
test('1946 recibe su plano aunque el índice de planos de época llegue tarde',async({page})=>{
 test.setTimeout(180000)
 test.skip(!epocas.includes(1946),'1946 todavía no usa el modelo completo')
 const indice=await page.request.get('/plano/epocas.json')
 test.skip(!indice.ok(),'Paquete sin índice de planos de época')
 test.skip(!(await indice.json()).planos?.some(p=>p.año===1946),'Paquete sin plano de 1946')
 // el índice llega después del tope: la página tiene que adoptarlo igual
 await page.route('**/plano/epocas.json',async(ruta)=>{await new Promise(ok=>setTimeout(ok,8000));await ruta.continue()})
 await page.goto('/?sinintro&sinsw')
 await page.waitForFunction(()=>window.lab?.ready&&lab.lineaDeTiempo)
 await page.evaluate(()=>lab.lineaDeTiempo.elegir(6))
 await expect.poll(
  ()=>page.evaluate(()=>lab.ciudad.U.uPlanoA.value.image?.width??0),
  {timeout:90000,message:'ancho de la textura de uPlanoA (1 = SIN_PLANO: 1946 se quedó sin plano)'},
 ).toBeGreaterThan(1)
})

test('el plano automático de 1946 no tiñe el verde de los solares en modo color',async({page})=>{
 test.setTimeout(180000)
 test.skip(!epocas.includes(1946),'1946 todavía no usa el modelo completo')
 const r=await page.request.get('/datos/suelo-manzanas-modernas.json')
 test.skip(!r.ok()||!(r.headers()['content-type']??'').includes('json'),'Paquete sin suelo moderno')
 test.skip(!(await r.json()).canales.includes(1946),'Paquete anterior a 1946')
 await page.goto('/?sinintro&sinsw')
 await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas&&lab.lineaDeTiempo)
 await page.evaluate(()=>lab.lineaDeTiempo.elegir(6))
 // La espera dice qué falta: con los datos completos se agotaba el tiempo sin saber cuál de las
 // condiciones no se cumplía (#433). No se espera la ola de época: la medición de abajo fija uEpocaDe,
 // uEpocaA y uOlaEpoca ella misma, así que esperar a que la ola cruce la hoja no comprueba nada y en un
 // equipo cargado cuesta un cuadro por cada 1 s de animación (src/animar.js: con render por software un
 // cuadro tarda segundos).
 await expect.poll(
  ()=>page.evaluate(()=>{
   const U=lab.ciudad.U
   return Object.entries({epoca:U.uEpocaA.value===6,canalModerno:U.uManzanasModernasCanales.value.z===1,planoDe1946:(U.uPlanoA.value.image?.width??0)>1})
    .filter(([,listo])=>!listo).map(([nombre])=>nombre).join(' ')
  }),
  {timeout:120000,message:'condiciones de 1946 que no se cumplieron'},
 ).toBe('')
 const diferencia=await page.evaluate(async()=>{
  const {OrthographicCamera,WebGLRenderTarget}=await import('/node_modules/three/build/three.module.js')
  const {renderer,scene,coords,ciudad:{U}}=lab,c=coords.aMundo(9130,7180)
  const cam=new OrthographicCamera(-20,20,20,-20,.1,5000);cam.position.set(c.x,3000,c.z+.1);cam.lookAt(c.x,0,c.z)
  const target=new WebGLRenderTarget(32,32),previo=renderer.getRenderTarget(),rect=U.uPlanoARect.value.clone(),color=U.uColor.value
  U.uColor.value=1;U.uOla.value=1e5;U.uEpocaDe.value=U.uEpocaA.value=6;U.uOlaEpoca.value=9000
  const leer=()=>{const b=new Uint8Array(32*32*4);renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.readRenderTargetPixels(target,0,0,32,32,b);return b}
  try{
   const con=leer();U.uPlanoARect.value.set(2,2,3,3);const sin=leer()
   return Math.max(...con.map((v,i)=>Math.abs(v-sin[i])))
  }finally{U.uPlanoARect.value.copy(rect);U.uColor.value=color;renderer.setRenderTarget(previo);target.dispose()}
 })
 expect(diferencia).toBeLessThanOrEqual(1)
})
