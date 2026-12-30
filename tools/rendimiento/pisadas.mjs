import { Group, Matrix4, Vector3 } from 'three'
import { figuras } from '../../src/graficos/figuras.js'
import { caminar, reparto } from '../../src/graficos/habitantes.js'

// Medir el centro de cada zapato dibujado, no el avance del origen.
// El soporte plano separa el error de animación del error de la terraza.
export function medirPasos(animar=caminar) {
  const grupo=new Group(), modelo=figuras(grupo), m=new Matrix4()
  const filas=[]
  try {
    for(const epoca of [1,2,3,4,5,6]) for(const a of reparto(epoca)) {
      if(a.tipo!=='persona'||!a.largo) continue
      const duracion=a.largo/(1.08+.07*(a.k%5)), tramo=duracion+2.5
      const desfase=8+a.k*3.73
      const inicio=Math.ceil(desfase/(2*tramo))*2*tramo-desfase
      const lugar=a.estacion?'estación':epoca<3?'mercado':'jardín'
      function medir(t) {
        const p=animar(a,t)
        modelo.iniciar()
        modelo.actor(a,epoca,p.x,0,p.z,p.giro,p.paso,p.gesto,p.fase,p)
        modelo.terminar()
        return [0,2].map(i=>{
          grupo.children[1].getMatrixAt(i,m)
          return new Vector3().setFromMatrixPosition(m)
        })
      }
      for(const sentido of ['ida','vuelta']) {
        const desde=inicio+(sentido==='ida'?0:tramo)
        let peor={error:-1}
        for(const t of [desde,desde+duracion]) for(const dt of [1e-6,.5/60,.5/30]) {
          const antes=medir(t-dt), despues=medir(t+dt)
          for(const i of [0,1]){
            const error=antes[i].distanceTo(despues[i])
            if(error>peor.error) peor={epoca,lugar,actor:a.k,sentido,suelo:'plano',t,dt,
              pie:i===0?'izquierdo':'derecho',error}
          }
        }
        filas.push(peor)
      }
    }
    return filas
  } finally { modelo.liberar() }
}
if(import.meta.main) console.log(JSON.stringify(medirPasos(),null,2))
