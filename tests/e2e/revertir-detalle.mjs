// node tests/e2e/revertir-detalle.mjs carpeta-manual carpeta-apagado puerto [carpeta-gradual]
// Dos compilaciones locales servidas por el mismo origen. La segunda conserva
// la caché y la preferencia de la primera, incluso con el parámetro antiguo.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { argumentosDeChromium,prepararSitio,ponerModo,ponerCamara,ponerEpocaDeToma } from './capturas-referencia-pagina.mjs'

const [manual,apagado,puerto,gradual]=process.argv.slice(2)
assert(manual && apagado && Number(puerto)>0)
const url='http://localhost:'+puerto+'/'
let servidor
async function servir(dir){
  if(servidor){
    const fin=once(servidor,'exit')
    servidor.kill()
    await fin
  }
  servidor=spawn(process.execPath,['tools/rendimiento/servir.mjs',dir,'--puerto',puerto],
    {stdio:['ignore','pipe','inherit']})
  const [inicio]=await once(servidor.stdout,'data')
  assert.match(String(inicio),/Sirviendo/)
}
const browser=await chromium.launch({args:argumentosDeChromium(true)})
try{
  const p=await browser.newPage({viewport:{width:960,height:600}})
  p.setDefaultNavigationTimeout(120000)
  const errores=[],pedidos=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.on('request',r=>pedidos.push(new URL(r.url()).pathname))
  async function abrir(parametros){
    const sitio=await prepararSitio(p,{url,parametros,interfaz:true})
    await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller))
    sitio.planos=[]
    await ponerModo(p,'color')
    await ponerEpocaDeToma(p,{año:1911},sitio)
    await ponerCamara(p,{camara:'a-pie',vista:{x:-8.5,z:29,yaw:-.09}})
    return p.evaluate(()=>({camara:window.lab.aPie.estado,epoca:window.lab.ciudad.U.uEpocaA.value}))
  }
  await servir(manual)
  const antes=await abrir('?sinintro')
  assert.equal(await p.evaluate(()=>window.lab.nivelDetalle.efectivo),'bajo')
  await p.getByRole('button',{name:'Calidad gráfica'}).click()
  assert.match(await p.locator('#ayuda-detalle-auto').innerText(),/^Bajo/)
  await p.getByRole('radio',{name:'Medio',exact:true}).check()
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>window.lab.detallePlaza().nivel===1)
  assert.deepEqual(await abrir('?sinintro'),antes)
  await p.waitForFunction(()=>window.lab.detallePlaza().nivel===1)
  const previa=await p.evaluate(()=>localStorage.getItem('caracas:detalle'))
  assert.equal(JSON.parse(previa).preferencia,'medio')
  if(gradual){
    await servir(gradual)
    assert.deepEqual(await abrir('?sinintro'),antes)
    await p.waitForFunction(()=>window.lab.detallePlaza().nivel===1)
    assert.equal(await p.evaluate(()=>localStorage.getItem('caracas:detalle')),previa)
    const limpia=await browser.newPage({viewport:{width:960,height:600}})
    await limpia.goto(url+'?sinintro')
    await limpia.waitForFunction(()=>!!window.lab?.selectorDetalle)
    assert.equal(await limpia.evaluate(()=>window.lab.nivelDetalle.efectivo),'bajo')
    assert.match(await limpia.locator('#ayuda-detalle-auto').textContent(),/^Bajo/)
    await limpia.close()
  }
  await servir(apagado)
  pedidos.length=0
  assert.deepEqual(await abrir('?sinintro&detalleZona=1'),antes)
  assert.equal(await p.locator('#calidad-grafica').count(),0)
  assert.equal(await p.evaluate(()=>localStorage.getItem('caracas:detalle')),previa)
  assert.deepEqual(pedidos.filter(s=>/\/(zona|instancias|espera)-/.test(s)),[])
  assert.deepEqual(errores,[])
  console.log({antes,preferencia:previa,errores})
}finally{servidor?.kill();await browser.close()}
