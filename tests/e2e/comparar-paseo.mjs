// Visores compilados de la referencia con reloj, y del piloto. Sin escritura en public/.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { semilla,planEscala } from '../../tools/escala-lib.mjs'
import { argumentosDeChromium, abrirPagina, ponerCamara, prepararSitio,
  ponerModo, ponerEpocaDeToma, esperarCarga } from './capturas-referencia-pagina.mjs'

const [base,piloto,salida,orden='base,alto,bajo,medio']=process.argv.slice(2)
if(!base||!piloto||!salida)throw Error('Indicar las URL de la referencia y del piloto y la carpeta de salida')
const planos=process.argv.includes('--planos')
const giro=planEscala().find(x=>x.etapa==='parada').t
const camaras=[
  ['banco',-9.88,18.83,.167,14],
  ['paso',-10,36.6,-.16,giro],
  ['perfil',-4.8,32.8,1.4,giro],
  ['torre',51.866,-36.866,-.96185,7],
  ['jardin',-9,37,0,7],
]
await mkdir(salida,{recursive:true})
const navegador=await chromium.launch({args:argumentosDeChromium(true)})
try{
  for(const calidad of orden.split(',')){
    const referencia=calidad==='base'
    const url=referencia?base:piloto
    const nivel=['bajo','medio','alto'].indexOf(calidad)
    assert(referencia||nivel>=0)
    const {pagina:p,contexto,red}=await abrirPagina(navegador,{ancho:960,alto:600,semilla})
    const errores=[],tomas=[]
    p.on('pageerror',e=>errores.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,400))})
    const sitio=await prepararSitio(p,{url,parametros:'?capture&sinintro&sinsw&pesado'+(planos?'&planos':'')+(referencia?'':'&detalleZona=1')})
    if(!planos)sitio.planos=[]
    await ponerModo(p,'color')
    await ponerEpocaDeToma(p,{año:1911},sitio)
    if(!referencia)await p.evaluate(v=>{
      window.lab.selectorDetalle.actualizar({params:new URLSearchParams('pesado')})
      document.querySelector('input[name=detalle][value='+v+']').click()
    },calidad)
    for(const [nombre,x,z,yaw,t] of camaras){
      await ponerCamara(p,{camara:'a-pie',vista:{x,z,yaw}})
      if(!referencia)await p.waitForFunction(n=>window.lab.detallePlaza().nivel===n,nivel,{timeout:45000})
      await p.evaluate(s=>window.lab.detalleColonial.fijarTiempo(s),t)
      const carga=await esperarCarga(p,red)
      assert.deepEqual(carga.fallidos,[])
      assert(carga.planoCorrecto&&carga.listo&&carga.estable&&carga.casasListas)
      if(nivel>0&&nombre==='banco')await p.waitForFunction(()=>window.lab.ciudad.U.contactos?.uCantidadContactos.value>0)
      const estado=await p.evaluate(()=>({
        camara:window.lab.aPie.estado,detalle:window.lab.detallePlaza?.(),memoria:{...window.lab.renderer.info.memory},
        actores:window.lab.detalleColonial.actores().map(a=>[a.lugar,a.id,a.accion]),
      }))
      if(nombre==='paso')assert(estado.actores.some(([l,k])=>l==='plaza'&&k===0))
      if(nombre==='banco'&&nivel>0)assert(estado.actores.some(([,k,a])=>k===6&&a==='sentado'))
      assert.deepEqual(errores,[])
      await p.screenshot({path:salida+'/'+nombre+'-'+calidad+'.png'})
      const ms=await p.evaluate(async t=>{
        // No medir la lectura de pantalla ni confundir este pulso con tiempo GPU.
        const d=[], pulso=()=>new Promise(ok=>requestAnimationFrame(()=>ok(performance.now())))
        let antes=await pulso()
        for(let i=0;i<70;i++){
          window.lab.detalleColonial.fijarTiempo(t+i/60)
          const ahora=await pulso()
          if(i>=10)d.push(ahora-antes)
          antes=ahora
        }
        d.sort((a,b)=>a-b)
        return {p50:d[29],p90:d[53],p99:d[59]}
      },t)
      tomas.push({nombre,t,...estado,ms})
      console.log(calidad,nombre,ms,estado.detalle?.bytes)
      await writeFile(salida+'/'+calidad+'.json',JSON.stringify({calidad,semilla,planos,tomas,errores},null,2))
    }
    assert.deepEqual(errores,[])
    await contexto.close()
  }
}finally{await navegador.close()}
