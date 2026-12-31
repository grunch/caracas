// Probar únicamente contra una compilación servida con su service worker.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { argumentosDeChromium, prepararSitio, ponerEpocaDeToma, ponerCamara, ponerModo } from './capturas-referencia-pagina.mjs'

const url=process.argv[2]
assert(url,'Indicar URL de la compilación terminada en /')
const browser=await chromium.launch({args:argumentosDeChromium(true)})
try{
  const ctx=await browser.newContext({viewport:{width:960,height:600}})
  const p=await ctx.newPage()
  const errores=[],rechazos=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.on('requestfailed',r=>rechazos.push(new URL(r.url()).pathname))
  const parametros='?sinintro&detalleZona=1&ensayoEpocas&pesado'
  for(const offline of [false,true]){
    await ctx.setOffline(offline)
    const sitio=await prepararSitio(p,{url,parametros,interfaz:true,tope:120000})
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:30000})
    assert(await p.evaluate(()=>window.lab.casasListas))
    sitio.planos=[]
    await ponerModo(p,'color')
    await ponerEpocaDeToma(p,{año:1911},sitio)
    await ponerCamara(p,{camara:'a-pie',vista:{x:-8.5,z:29,yaw:-.09}})
    await p.evaluate(()=>document.querySelector('input[name=detalle][value=alto]').click())
    await p.waitForFunction(()=>window.lab.detallePlaza().nivel>0,null,{timeout:25000})
    await p.waitForFunction(()=>window.lab.detallePlaza().bytes>0,null,{timeout:25000})
    const inicio=await p.evaluate(()=>window.lab.aPie.estado)
    await p.keyboard.down('w')
    await p.waitForTimeout(550)
    await p.keyboard.up('w')
    assert.notDeepEqual(await p.evaluate(()=>window.lab.aPie.estado),inicio)
    await p.evaluate(()=>document.querySelector('input[name=detalle][value=bajo]').click())
    await p.waitForFunction(()=>window.lab.detallePlaza().bytes===0)
    console.log({offline,errores,rechazos:[...new Set(rechazos)].slice(0,12)})
    assert.deepEqual(errores,[])
    assert.deepEqual(rechazos,[])
    if(!offline)await p.waitForFunction(async()=>{
      const recursos=(await Promise.all((await caches.keys()).map(async k=>(await caches.open(k)).keys()))).flat()
      return recursos.some(r=>r.url.includes('zona-')) && recursos.some(r=>r.url.includes('instancias-'))
    },null,{timeout:45000})
  }
}finally{await browser.close()}
