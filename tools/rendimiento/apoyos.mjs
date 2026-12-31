// node tools/rendimiento/apoyos.mjs
import { Vector3 } from 'three'
import { caminar, reparto } from '../../src/graficos/habitantes.js'
import { poseHumana } from '../../src/graficos/personas/ciclos.js'
import { apoyar } from '../../src/graficos/personas/apoyo.js'

const piso=(x,z)=>.07*x+.12*z
const origen=reparto(4)[0]
function muestra(t,talla){
  const pose=caminar(origen,t),giro=pose.giro+.41
  const actor={x:0,z:0,y:0,pose,giro}
  return {actor,talla}
}

export function medirApoyos(){
  const filas=[]
  for(const talla of [.93,1.03])for(const hz of [24,30,60]){
    const fila={talla,hz,muestras:0,antes:0,despues:0}
    // La primera parada y el giro quedan dentro de estos 20 s.
    for(let i=0;i<hz*20;i++){
      const t=i/hz,{actor}=muestra(t,talla),{pose,giro}=actor
      const c=Math.cos(giro),s=Math.sin(giro)
      const antes=poseHumana(pose),despues=poseHumana(apoyar(actor,talla,piso,1))
      for(const lado of [-1,1]){
        const pie=lado<0?0:1
        if((pose.pies?.[pie].alza??Math.max(0,lado*pose.fase))>1e-6) continue
        for(const z of [-.075,.179]){
          const error=matrices=>{
            const p=new Vector3(.09*lado,0,z).applyMatrix4(matrices[pie?10:5]).multiplyScalar(talla)
            return Math.abs(p.y-piso(c*p.x+s*p.z,c*p.z-s*p.x))
          }
          fila.muestras++
          fila.antes=Math.max(fila.antes,error(antes))
          const d=error(despues)
          if(d>fila.despues){
            fila.despues=d
            fila.peor={t,pie:pie?'derecho':'izquierdo',extremo:z<0?'talón':'punta'}
          }
        }
      }
    }
    filas.push(fila)
  }
  return filas
}

// Aísla el coste numérico. No mide el render ni la consulta del terreno real.
function coste(cantidad){
  const casos=Array.from({length:600},(_,i)=>muestra(i/30,.93+.025*(i%5)))
  let control=0
  const inicio=performance.now()
  for(let i=0;i<casos.length;i++)for(let j=0;j<4;j++){
    const {actor,talla}=casos[(i+83*j)%casos.length]
    const p=j<cantidad?apoyar(actor,talla,piso,1):actor.pose
    control+=poseHumana(p)[5].elements[13]
  }
  if(!Number.isFinite(control))throw Error('Pose no finita')
  return (performance.now()-inicio)/casos.length
}
if(import.meta.main){
  console.log(JSON.stringify(medirApoyos()))
  for(const cantidad of [0,1,4])coste(cantidad)
  for(const cantidad of [0,1,4]){
    const serie=Array.from({length:7},()=>coste(cantidad)).sort((a,b)=>a-b)
    console.log({cantidad,medianaMs:serie[3]})
  }
}
