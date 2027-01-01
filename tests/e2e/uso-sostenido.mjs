// node tests/e2e/uso-sostenido.mjs URL carpeta [auto,bajo,medio,alto] [repeticiones] [segundos] [ensayo|habitual]
// Leer los datos con nivel efectivo y techo. No forzar GPU, memoria ni la recomendación del visor.
import { chromium } from 'playwright'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { argumentosDeChromium, prepararSitio, ponerEpocaDeToma, ponerCamara, ponerModo } from './capturas-referencia-pagina.mjs'

const [url,carpeta,orden='auto,bajo,medio,alto',veces='3',segundos='300',ruta='ensayo']=process.argv.slice(2)
assert(url && carpeta && Number.isInteger(+veces) && +veces>0 && Number.isFinite(+segundos) && +segundos>=15)
assert(['ensayo','habitual'].includes(ruta))
const parametros=ruta==='ensayo'?'?detalleZona=1&ensayoEpocas&sinintro':'?sinintro'
const niveles=orden.split(',')
assert(niveles.every(n=>['auto','bajo','medio','alto'].includes(n)))
await mkdir(carpeta,{recursive:true})
const browser=await chromium.launch({args:argumentosDeChromium(true)})
function resumen(muestras){
  const ms=muestras.map(x=>x[1]).sort((a,b)=>a-b)
  assert(ms.length>0)
  const p=q=>Math.round(ms[Math.ceil(q*ms.length)-1]*10)/10
  return {n:ms.length,p50:p(.5),p90:p(.9),p99:p(.99),sobre33ms:ms.filter(v=>v>33.34).length,
    pausas:ms.filter(v=>v>250).length}
}
async function visita(p,perfil,vuelta,cache){
  const errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  // Fijar solo la preferencia, antes del primer cuadro. Una visita nueva
  // que entra en Alto y luego pulsa Bajo ya descargó los recursos de Alto.
  if(cache==='fria')await p.addInitScript(preferencia=>{
    localStorage.setItem('caracas:detalle',JSON.stringify({version:1,preferencia}))
  },perfil)
  await p.addInitScript(()=>{
    // Conservar el primer contacto aunque aparezca durante la carga, la
    // transición de año o la espera de estabilización de la cámara.
    window.primeraFiguraMs=null
    function observar(){
      const l=window.lab
      if(l?.nivelDetalle && l.nivelDetalle.efectivo!=='bajo' &&
        l.ciudad?.U?.contactos?.uCantidadContactos.value>0){
        window.primeraFiguraMs=performance.now()
        return
      }
      requestAnimationFrame(observar)
    }
    requestAnimationFrame(observar)
  })
  const inicio=Date.now()
  const sitio=await prepararSitio(p,{url,parametros,interfaz:true})
  assert(await p.evaluate(()=>window.lab.casasListas))
  sitio.planos=[]
  await ponerModo(p,'color')
  await ponerEpocaDeToma(p,{año:1911},sitio)
  await ponerCamara(p,{camara:'a-pie',vista:{x:-8.5,z:29,yaw:-.09}})
  const arranqueMs=Date.now()-inicio
  await p.waitForFunction(()=>!!window.lab.nivelDetalle)
  await p.evaluate(valor=>{
    if(window.lab.nivelDetalle.preferencia!==valor)throw Error('No se conservó el perfil solicitado')
    const datos=window.registroPaseo={cuadros:[],cambios:[],inicio:performance.now()}
    let anterior=datos.inicio,clave=''
    function cuadro(){
      const t=performance.now(),ms=t-datos.inicio
      const l=window.lab,calidad=l.nivelDetalle
      datos.cuadros.push([Math.round(ms),t-anterior])
      anterior=t
      const nueva=calidad.efectivo+'/'+calidad.techo
      if(nueva!==clave){datos.cambios.push({ms,...calidad});clave=nueva}
      datos.id=requestAnimationFrame(cuadro)
    }
    cuadro()
  },perfil)
  const t=Date.now(),traza=[]
  let i=0
  while(Date.now()-t<1000*Number(segundos)){
    if(i && i%10===0){
      await ponerEpocaDeToma(p,{año:i%20===0?1911:1946},sitio)
      await ponerCamara(p,{camara:'a-pie',vista:{x:-8.5,z:29,yaw:-.09}})
    }
    const tecla=['w','ArrowRight','s','ArrowLeft'][i%4]
    await p.keyboard.down(tecla)
    await p.waitForTimeout(Math.max(0,Math.min(3000,1000*Number(segundos)-(Date.now()-t))))
    await p.keyboard.up(tecla)
    traza.push(await p.evaluate(()=>{
      const l=window.lab
      return {ms:performance.now()-window.registroPaseo.inicio,epoca:l.ciudad.U.uEpocaA.value,
        paso:l.aPie.estado,decision:{ventanas:l.ventanasDetalle(),auto:l.automaticoDetalle()},memoria:l.renderer.info.memory,detalle:l.detallePlaza()}
    }))
    i++
  }
  const {cuadros,cambios,primeraFiguraMs}=await p.evaluate(()=>{
    const r=window.registroPaseo
    cancelAnimationFrame(r.id)
    return {...r,primeraFiguraMs:window.primeraFiguraMs}
  })
  cuadros.shift()
  const fin=cuadros.at(-1)[0]
  const informe={ruta,perfil,cache,vuelta,navegador:browser.version(),arranqueMs,fin,primeraFiguraMs,cambios,
    total:resumen(cuadros),primero:resumen(cuadros.filter(([t])=>t<=60000)),
    ultimo:resumen(cuadros.filter(([t])=>t>fin-60000)),errores}
  await writeFile(carpeta+'/'+[ruta,perfil,vuelta,cache].join('-')+'.json',JSON.stringify({...informe,traza,cuadros}))
  console.log(JSON.stringify(informe))
  assert.deepEqual(errores,[])
  assert(cambios.every(c=>c.preferencia===perfil))
  if(perfil==='bajo'){
    assert.equal(primeraFiguraMs,null)
    assert(traza.every(m=>m.detalle.bytes===0))
  }
}
try{
  for(let vuelta=1;vuelta<=Number(veces);vuelta++)for(const perfil of niveles){
    const context=await browser.newContext({viewport:{width:1280,height:800}})
    try{
      for(const cache of ['fria','caliente']){
        const p=await context.newPage()
        await visita(p,perfil,vuelta,cache)
        await p.close()
      }
    }finally{await context.close()}
  }
}finally{await browser.close()}
