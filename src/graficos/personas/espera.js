import { MARCO_LA_GUAIRA } from '../../hitos/datos/estaciones.js'
import { rutasConTranvia } from '../../tranvias-mov/servicio.js'
import { servicio } from '../../trenes/servicio.js'

function libre(p,[a,b]){
  const dx=b.x-a.x,dz=b.z-a.z
  const f=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(p.x-a.x-f*dx,p.z-a.z-f*dz)>2.45
}

// Los arranques publicados son ilustrativos. No inferir una parada intermedia
// de la proximidad de un riel ni inventar un servicio donde falta el trazado.
export function crearEsperas(coords){
  const {x,y,eje}=MARCO_LA_GUAIRA
  const estacion=coords.aMundo(x,y)
  const angulo=Math.atan2(eje[1],eje[0]), cos=Math.cos(angulo), sen=Math.sin(angulo)
  let actual,paradas,tramos
  function preparar(e){
    if(actual===e)return
    actual=e
    lista=null
    paradas=[]
    tramos=[]
    for(const ruta of rutasConTranvia(e)){
      const pts=ruta.puntos.map(([x,y])=>coords.aMundo(x,y))
      for(let i=1;i<pts.length;i++)tramos.push([pts[i-1],pts[i]])
      if(ruta.paradas.some(p=>p.tipo==='estacion' && p.s===0)){
        const [a,b]=pts
        paradas.push({...a,ruta:ruta.id,giro:Math.atan2(b.x-a.x,b.z-a.z)})
      }
    }
  }
  function seguro(p,e){
    preparar(e)
    return tramos.every(t=>libre(p,t))
  }
  function paradasDe(e){
    preparar(e)
    return paradas
  }
  let rejilla,lista
  return {
    seguro,paradas:paradasDe,
    viajeros(e,paso){
      if(!paso)return []
      if(actual===e && rejilla===paso && lista)return lista
      preparar(e)
      rejilla=paso
      lista=[]
      for(const [i,p] of paradas.entries()){
        // Un acceso paralelo, siempre por el mismo lado del riel. Probar ambos
        // lados contra todas las rutas y la rejilla antes de elegir.
        const s=Math.sin(p.giro),c=Math.cos(p.giro)
        for(const lado of [-1,1]){
          const x=p.x+lado*3.35*c,z=p.z-lado*3.35*s
          const puntos=Array.from({length:21},(_,k)=>({x:x+.16*k*s,z:z+.16*k*c}))
          if(!puntos.every(q=>seguro(q,e) && paso.libre(q.x,q.z)))continue
          if(lista.some(a=>Math.hypot(a.x-x,a.z-z)<5))continue
          lista.push({tipo:'persona',k:1700+i,x,z,largo:3.2,giro:p.giro,parada:p.ruta,lado})
          break
        }
      }
      return lista
    },
    atencion(a,pose,e,trenes,tranvias){
      if(a.estacion && !a.largo && trenes?.epoca===e && servicio('la-guaira',e).corre){
        const loco=trenes.trenes.find(t=>t.linea==='la-guaira' && t.fase==='estacion')?.vehiculos?.[0]
        if(!Number.isFinite(loco?.x) || !Number.isFinite(loco?.z))return pose
        // La locomotora viene en coordenadas de mundo y la pose es local.
        // Girar el cuerpo por el camino corto y reservar el final al cuello.
        const dx=loco.x-estacion.x, dz=loco.z-estacion.z
        const rumbo=Math.atan2(cos*dx+sen*dz-pose.x,cos*dz-sen*dx-pose.z)
        const delta=rumbo-pose.giro
        const giro=Math.atan2(Math.sin(delta),Math.cos(delta))
        const mirada=Math.max(-.43,Math.min(.43,giro))
        return {...pose,giro:pose.giro+giro-mirada,mirada,hombros:mirada*.36,gesto:pose.gesto*.35}
      }
      if(a.parada && pose.reposo && tranvias?.epoca===e &&
        tranvias.tranvias.some(t=>t.ruta===a.parada && t.fase==='estacion')){
        const haciaVia=-a.lado*Math.cos(pose.giro-a.giro)*pose.reposo
        return {...pose,mirada:haciaVia*.55,hombros:haciaVia*.17}
      }
      return pose
    },
  }
}
