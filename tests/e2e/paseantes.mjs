// node tests/e2e/paseantes.mjs directorio ciclos|instancias|apoyo URL
import { chromium } from 'playwright'
import { mkdir,writeFile } from 'node:fs/promises'
import { argumentosDeChromium, abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma, ponerCamara, esperarCarga } from './capturas-referencia-pagina.mjs'
import { planEscala } from '../../tools/escala-lib.mjs'
import assert from 'node:assert/strict'
const [salida,tema,url]=process.argv.slice(2)
const navegador=await chromium.launch({args:argumentosDeChromium(true)})
await mkdir(salida,{recursive:true})
const t0=planEscala().find(t=>t.etapa==='parada').t
try{
 for(const nivel of ['alto','medio','bajo']){
  const {contexto,pagina:p,red}=await abrirPagina(navegador,{ancho:960,alto:600,semilla:1101})
  const errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,260))})
  const sitio=await prepararSitio(p,{url,parametros:'?capture&sinintro&sinsw&pesado&detalleZona=1'})
  sitio.planos=[]
  await ponerModo(p,'color')
  await ponerEpocaDeToma(p,{año:1911},sitio)
  await p.waitForFunction(()=>!!window.lab.selectorDetalle)
  await p.evaluate(v=>{
    window.lab.selectorDetalle.actualizar({params:new URLSearchParams('pesado')})
    document.querySelector('input[name=detalle][value='+v+']').click()
  },nivel)
  for(const [zona,x,z,yaw] of [['frente',-10,36.6,-.16],['perfil',-4.8,32.8,1.4],['cerca',-9.7,34.4,-.16]]){
    await ponerCamara(p,{camara:'a-pie',vista:{x,z,yaw}})
    await p.waitForFunction(n=>window.lab.detallePlaza().nivel===n,['bajo','medio','alto'].indexOf(nivel),{timeout:90000})
    await p.evaluate(t=>window.lab.detalleColonial.fijarTiempo(t),t0)
    const carga=await esperarCarga(p,red)
    assert.deepEqual(carga.fallidos,[])
    assert(carga.listo&&carga.estable&&carga.casasListas)
    if(nivel!=='bajo'&&tema!=='ciclos')await p.waitForFunction(()=>window.lab.detalleColonial.grupo.children.some(m=>m.name.startsWith('Paseantes')&&m.count>0),null,{timeout:60000})
    for(const [accion,seg] of [['paso',-1],['freno',-.15],['parada',0],['giro',2],['salida',3.1]]){
      const estado=await p.evaluate(async t=>{
        const l=window.lab, d=l.detalleColonial
        d.fijarTiempo(t)
        await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
        const lotes=d.grupo.children.filter(m=>m.name.startsWith('Paseantes')&&m.visible)
        return {t,camara:l.aPie.estado,nivel:l.detallePlaza().nivel,actor:d.actores().find(a=>a.id===0&&a.lugar==='plaza'),
          personas:lotes.reduce((s,m)=>s+m.count,0),lotes:lotes.length,textura:lotes[0]?.userData.detalleZona.textura.image.data.byteLength??0,
          tablas:lotes[0]?.userData.detalleZona.marcha.bytes()??0}
      },t0+seg)
      const ruta=salida+'/'+tema+'-'+nivel+'-'+zona+'-'+accion
      await p.screenshot({path:ruta+'.png'})
      await writeFile(ruta+'.json',JSON.stringify(estado))
      console.log(tema,nivel,zona,accion,estado.personas,estado.lotes,estado.textura,estado.tablas)
      assert.deepEqual(errores,[])
    }
  }
  await contexto.close()
 }
}finally{await navegador.close()}
