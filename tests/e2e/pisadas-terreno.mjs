// node tests/e2e/pisadas-terreno.mjs URL carpeta [--video]
// Usar la ciudad completa. La estación queda fuera de la muestra de CI.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { argumentosDeChromium, abrirPagina, prepararSitio, ponerModo, ponerEpocaDeToma,
  ponerCamara, esperarDetalle } from './capturas-referencia-pagina.mjs'

// Tiempo respecto a la parada. 1,25 s de llegada, 2,5 s de pausa y giro, 1,25 s de salida.
const hz=24
// Como en pisadas.mjs, medir cada discontinuidad con muestras simétricas.
// Dos fotogramas de vídeo pueden incluir todavía la bajada del pie en el aire.
const microsegundo=1e-6
const limites=[0,2.5], intervalos=[microsegundo,.5/60,.5/30]
export const tiempos=Array.from({length:5*hz+1},(_,j)=>(j-30)/hz)
for(const t of limites)for(const dt of intervalos)tiempos.push(t-dt,t+dt)
tiempos.sort((a,b)=>a-b)

const distancia=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

export function evaluarPisada(serie){
  assert.equal(serie.length,tiempos.length)
  let salto={m:-1}, deriva={m:-1}
  for(const [i,pie] of ['izquierdo','derecho'].entries()){
    let inicio, levanta=false, apoya=false
    for(const [j,{t,pies}] of serie.entries()){
      assert.equal(t,tiempos[j])
      assert.equal(pies.length,2)
      const p=pies[i]
      assert([p.x,p.y,p.z].every(Number.isFinite) && typeof p.apoyo==='boolean')
      if(t>1.55 && t<2.5){
        assert(pies.some(p=>p.apoyo),'Giro sin apoyo en '+t)
        levanta ||= !p.apoyo
        apoya ||= p.apoyo
      }
      if(p.apoyo){
        inicio ??= p
        const m=Math.hypot(p.x-inicio.x,p.z-inicio.z)
        if(m>deriva.m) deriva={m,t,pie}
      }else inicio=undefined
    }
    for(const t of limites)for(const dt of intervalos){
      const a=serie[tiempos.indexOf(t-dt)].pies[i], b=serie[tiempos.indexOf(t+dt)].pies[i]
      let m=distancia(a,b)
      // El cuadro exacto puede saltar aunque ambos lados coincidan.
      if(dt===microsegundo){
        const centro=serie[tiempos.indexOf(t)].pies[i]
        m=Math.max(m,distancia(a,centro),distancia(centro,b))
      }
      if(m>salto.m) salto={m,t,dt,pie}
    }
    assert(levanta && apoya,'Falta la alternancia del giro del pie '+pie)
  }
  return {salto,deriva}
}

// Una fila por parada. Para cada orientación se fija la cámara antes de mover el reloj.
const rutas=[
  {zona:'mercado',año:1772,lugar:'plaza',id:1,parada:45/1.15-11.73,
    frente:[-4.5,22.9,-.17],perfil:[.6,19.49,1.4]},
  // Calle de la toma de pendiente en 1889. El actor 10 pivota a los 4,907975 s.
  {zona:'pendiente',año:1889,lugar:'calle',id:10,parada:3.3579753734,
    frente:[161.01,-157.31,-1.753],perfil:[165.94,-160.8,2.96]},
  {zona:'plaza',año:1911,lugar:'plaza',id:0,parada:24/1.08-8,
    frente:[-10,36.6,-.16],perfil:[-4.8,32.8,1.4]},
  {zona:'estacion',año:1911,lugar:'estacion',id:12,parada:2*33/1.22+2.5-52.76,
    frente:[-1019.6,-142.44,-1.747],perfil:[-1016.06,-137.34,-.176]},
]

async function cuadro({segundos,id,lugar}){
  const lab=window.lab, d=lab.detalleColonial
  d.fijarTiempo(segundos)
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
  if(lab.detallePlaza().nivel!==0)throw Error('Se esperaba Bajo')
  const personas=d.actores().filter(a=>a.lugar===lugar && a.id===id && a.tipo==='persona')
  if(personas.length!==1)throw Error('No se identificó al peatón '+lugar+' '+id)
  const a=personas[0], lote=d.grupo.getObjectByName('Habitantes 1')
  // En el lote de óvalos, cada zapato conserva su escala aunque el pie gire.
  // Recorrer el lote en el orden de emisión (izquierdo y derecho).
  const talla=.93+.025*(id%5), datos=lote.instanceMatrix.array
  const pies=[]
  for(let i=0;i<lote.count*16;i+=16){
    const x=datos[i+12], y=datos[i+13], z=datos[i+14]
    if(Math.hypot(x-a.x,z-a.z)>.45) continue
    const escala=k=>Math.hypot(datos[i+k],datos[i+k+1],datos[i+k+2])
    if(Math.abs(escala(0)-.136*talla)>1e-5 || Math.abs(escala(8)-.26*talla)>1e-5)continue
    const alza=a.pies?.[pies.length]?.alza ?? Math.max(0,(pies.length?1:-1)*a.fase)*.085
    pies.push({x,y,z,apoyo:alza<1e-7})
  }
  if(pies.length!==2) throw Error('No se aislaron los dos zapatos de '+id)
  return {x:a.x,y:a.y,z:a.z,pies}
}

async function medir(url,carpeta,video){
  const {chromium}=await import('playwright')
  const navegador=await chromium.launch({args:argumentosDeChromium(true)})
  try{
    const {pagina:p}=await abrirPagina(navegador,{ancho:960,alto:600,semilla:1101})
    const errores=[]
    p.on('pageerror',e=>errores.push(e.message))
    const sitio=await prepararSitio(p,{url,parametros:'?capture&sinintro&sinsw&pesado&detalleZona=1'})
    sitio.planos=[]
    await ponerModo(p,'color')
    for(const ruta of rutas){
      const {zona,año,id,lugar,parada}=ruta
      await ponerEpocaDeToma(p,{año},sitio)
      let frontal
      for(const vista of ['frente','perfil']){
        const [x,z,yaw]=ruta[vista], dir=join(carpeta,zona+'-'+vista)
        await mkdir(dir,{recursive:true})
        await ponerCamara(p,{camara:'a-pie',vista:{x,z,yaw}})
        await esperarDetalle(p)
        await p.mouse.move(624,180)
        await p.mouse.down()
        await p.mouse.move(624,238,{steps:6})
        await p.mouse.up()
        const camara=await p.evaluate(()=>window.lab.aPie.estado)
        const serie=[]
        for(const t of tiempos){
          const j=t*hz+30
          const dato=await p.evaluate(cuadro,{segundos:parada+t,id,lugar})
          serie.push({t,...dato})
          if((video && Number.isInteger(j)) || j===30 || j===78)await p.screenshot({path:join(dir,j+'.jpg'),quality:94})
        }
        const medida=evaluarPisada(serie)
        if(zona==='pendiente')assert(Math.abs(serie[0].y-serie[tiempos.indexOf(0)].y)>.05,'Falta la pendiente de la calle')
        console.log(zona,vista,JSON.stringify({camara,...medida}))
        await writeFile(join(dir,'serie.json'),JSON.stringify({ruta,camara,serie,...medida}))
        assert.deepEqual(errores,[])
        assert(medida.salto.m<.02 && medida.deriva.m<.03,zona+' '+vista)
        if(frontal)assert.deepEqual(serie,frontal,'Cambió el movimiento con la cámara en '+zona)
        frontal=serie
      }
    }
  }finally{await navegador.close()}
}
if(import.meta.main){
  const [url,carpeta,video]=process.argv.slice(2)
  assert(url && carpeta && (!video || video==='--video'))
  await medir(url,carpeta,!!video)
}
