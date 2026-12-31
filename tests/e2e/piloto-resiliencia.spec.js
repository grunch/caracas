import { test, expect } from '@playwright/test'
import { prepararSitio, ponerEpocaDeToma, ponerCamara, ponerModo } from './capturas-referencia-pagina.mjs'

test.use({viewport:{width:880,height:610}})
test.setTimeout(480000)
const parametros='?detalleZona=1&sinintro&sinsw&pesado'
const banco={camara:'a-pie',vista:{x:-9.88,z:18.83,yaw:.167}}
const valle={vista:{x:0,z:0,dist:2500,yaw:0,pitch:1}}
const modulo=nombre=>new RegExp('/'+nombre+'(?:-[a-zA-Z0-9_-]+)?[.]js(?:[?].*)?$')
async function elegir(p,valor) {
  await p.evaluate(v=>document.querySelector('input[name=detalle][value='+v+']').click(),valor)
}
async function iniciar(p,url,medirMemoria=false){
  const sitio=await prepararSitio(p,{url:url+'/',parametros:parametros+'&capture&planos'+(medirMemoria?'&sombras=0':''),interfaz:true})
  // La prueba de memoria usa el mismo destino en las diez vueltas,
  // sin recrear sus texturas ni pagar la pasada de sombras.
  if(medirMemoria)await p.evaluate(()=>window.lab.acabado.escalar(.25))
  await ponerModo(p,'color')
  await ponerEpocaDeToma(p,{año:1911},sitio)
  await ponerCamara(p,banco)
  await p.waitForFunction(()=>!!window.lab?.selectorDetalle)
  await p.evaluate(()=>{
    window.lab.detalleColonial.fijarTiempo(14)
    window.lab.selectorDetalle.actualizar({
      params:new URLSearchParams('pesado'),memoria:8,maxTextura:8192,porSoftware:false,
    })
  })
  return sitio
}
test('si el módulo opcional llega incompleto el visor de base sigue funcionando',async({page})=>{
  let pedidos=0
  await page.route(modulo('zona'),route=>{
    pedidos++
    return route.fulfill({status:200,contentType:'application/javascript',body:'export function pilotoZona('})
  })
  await page.goto('/'+parametros)
  await page.waitForFunction(()=>window.lab?.ready && window.lab?.casasListas)
  expect(pedidos).toBe(1)
  await expect(page.locator('#calidad-grafica')).toHaveCount(0)
  await ponerModo(page,'tinta')
  expect(await page.evaluate(()=>window.lab.ciudad.U.uDetalleZona.value)).toBe(0)
})
test('el fallo de la figura articulada mantiene los peatones sencillos y la salida al valle',async({page,baseURL})=>{
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  let pedidos=0
  await page.route(modulo('instancias'),route=>{
    pedidos++
    return route.abort()
  })
  await iniciar(page,baseURL)
  const aviso=page.waitForEvent('console',{predicate:m=>m.text().includes('figuras simples'),timeout:45000})
  await elegir(page,'alto')
  await aviso
  const estado=await page.evaluate(async()=>{
    const {pedirCuadro,scene,ciudad}=window.lab
    pedirCuadro(2)
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    let figuras=0
    scene.traverseVisible(m=>{
      if(m.isInstancedMesh && m.name.startsWith('Habitantes '))figuras+=m.count
    })
    return {figuras,pies:ciudad.U.contactos.uCantidadContactos.value}
  })
  expect(estado.figuras).toBeGreaterThan(0)
  expect(estado.pies).toBe(0)
  await ponerCamara(page,valle)
  await page.waitForFunction(()=>window.lab.detallePlaza().nivel===0)
  expect(pedidos).toBe(1)
  expect(errores).toEqual([])
})
test('la pérdida del contexto conserva la elección pero baja el techo del equipo',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:8}))
  await page.goto('/'+parametros)
  await page.waitForFunction(()=>window.lab?.ready && window.lab?.casasListas && !!window.lab?.nivelDetalle)
  await elegir(page,'alto')
  for(const perfil of ['liviano','minimo']){
    await Promise.all([page.waitForEvent('load'),page.evaluate(()=>{
      const r=window.lab.renderer
      const extension=r.getContext().getExtension('WEBGL_lose_context')
      r.domElement.addEventListener('webglcontextlost',()=>setTimeout(()=>extension.restoreContext(),50),{once:true})
      extension.loseContext()
    })])
    await page.waitForFunction(()=>window.lab?.ready && window.lab?.casasListas && !!window.lab?.nivelDetalle)
    const d=await page.evaluate(()=>window.lab.nivelDetalle)
    expect(d.preferencia).toBe('alto')
    expect(d.perfil).toBe(perfil)
    expect(d.efectivo).not.toBe('alto')
    if(perfil==='minimo')expect(d.efectivo).toBe('bajo')
  }
})
test('diez vueltas no acumulan lotes de hojas, geometrías de personas ni tablas de poses',async({page,baseURL},info)=>{
  const sitio=await iniciar(page,baseURL,true)
  // En reposo se sube una baldosa de fondo por cuadro. Completar la
  // misma cola antes de medir para no contarla como una fuga del paseo.
  await page.evaluate(()=>{
    const {casas,hitos,renderer}=window.lab
    for(const capa of [casas,hitos]){
      if(!capa)continue
      for(const baldosa of capa.baldosas)if(!baldosa.subida)capa.subirUna(renderer)
    }
  })
  const traza=[]
  try {
    for(let i=0;i<10;i++){
      // Ya se estabilizó la rejilla al entrar. Agrupar los cambios de
      // cámara y de perfil para no dibujar los pasos intermedios en SwiftShader.
      await page.evaluate(({vista,valor})=>{
        const {x,z,yaw}=vista
        if(!window.lab.aPie.activo){
          window.lab.cam.jump({x,z,yaw,dist:40,pitch:.3})
          document.getElementById('caminar').click()
        }
        document.querySelector('input[name=detalle][value='+valor+']').click()
      },{vista:banco.vista,valor:i%2?'medio':'alto'})
      await page.waitForFunction(()=>window.lab.aPie.activo && window.lab.ciudad.U.contactos.uCantidadContactos.value>0,null,{timeout:45000})
      await page.evaluate(vista=>{
        window.lab.aPie.salir()
        window.lab.cam.jump(vista)
        window.lab.pedirCuadro(4)
      },valle.vista)
      await page.waitForFunction(()=>!window.lab.aPie.activo && window.lab.detallePlaza().nivel===0)
      const estado=await page.evaluate(()=>{
        document.querySelector('input[name=detalle][value=bajo]').click()
        const {scene,renderer,ciudad}=window.lab
        let lotes=0
        scene.traverse(m=>{if(m.name.startsWith('Paseantes ')||m.name==='Hojas de la plaza')lotes++})
        return {lotes,bytes:window.lab.detallePlaza().bytes,pies:ciudad.U.contactos.uCantidadContactos.value,
          ...renderer.info.memory,programas:renderer.info.programs.length}
      })
      traza.push(estado)
      expect(estado.bytes).toBe(0)
      expect(estado.lotes).toBe(0)
      expect(estado.pies).toBe(0)
      if(i===4) {
        for(const año of [1843,1911])await ponerEpocaDeToma(page,{año},sitio)
      }
    }
    for(const campo of ['textures','programas','geometries']){
      const ultimos=traza.slice(-4).map(m=>m[campo])
      expect(ultimos[3]).toBeLessThanOrEqual(Math.max(ultimos[0],ultimos[1]))
    }
  } finally {
    await info.attach('memoria',{body:JSON.stringify(traza),contentType:'application/json'})
  }
})

test('Automático reacciona al ahorro de datos en la misma visita y respeta la elección manual',async({page:p})=>{
  await p.addInitScript(()=>{
    const conexion=Object.assign(new EventTarget(),{saveData:false})
    Object.defineProperty(navigator,'connection',{configurable:true,value:conexion})
  })
  await p.goto('/'+parametros)
  await p.waitForFunction(()=>window.lab?.selectorDetalle != null)
  // Fijar el techo y la recomendación para independizar la prueba del equipo de CI.
  await p.evaluate(()=>window.lab.selectorDetalle.actualizar({
    memoria:8,maxTextura:8192,pantalla:{ancho:1200,alto:880},porSoftware:false,recomendado:'medio',
  }))
  const leer=()=>p.evaluate(()=>window.lab.nivelDetalle)
  const ahorrar=valor=>p.evaluate(ahorro=>{
    navigator.connection.saveData=ahorro
    navigator.connection.dispatchEvent(new Event('change'))
  },valor)
  expect(await leer()).toMatchObject({preferencia:'auto',efectivo:'medio'})
  await ahorrar(true)
  expect(await leer()).toMatchObject({preferencia:'auto',efectivo:'bajo',motivo:'Ahorro de datos activo'})
  await ahorrar(false)
  expect(await leer()).toMatchObject({preferencia:'auto',efectivo:'bajo',motivo:'Detalle base para este equipo'})
  await p.evaluate(()=>window.lab.selectorDetalle.actualizar({recomendado:'medio'}))
  expect((await leer()).efectivo).toBe('medio')
  await elegir(p,'alto')
  await ahorrar(true)
  expect(await leer()).toMatchObject({preferencia:'alto',efectivo:'alto'})
  await elegir(p,'auto')
  expect((await leer()).efectivo).toBe('bajo')
})
