import {test,expect} from 'vitest'
import {Vector3,Ray} from 'three'
import {silueta,ZONA} from '../../../src/graficos/personas/siluetas.js'
import {poseHumana} from '../../../src/graficos/personas/ciclos.js'
// Para cada punto de la mano, buscar la superficie de tela justo debajo.
function separacion(falda,alto,talla,asiento=1){
  const pose=poseHumana({falda,asiento,alturaAsiento:.45/talla})
  const g=silueta(falda,alto),{position:p,hueso:h,peso:w,zona:z}=g.attributes
  const v=[],piel=[],ropa=[]
  for(let i=0;i<p.count;i++){
      const a=new Vector3().fromBufferAttribute(p,i)
      const b=a.clone().applyMatrix4(pose[h.getX(i)]).multiplyScalar(w.getX(i))
          .addScaledVector(a.applyMatrix4(pose[h.getY(i)]),w.getY(i))
      v.push(b)
      if((h.getX(i)===7||h.getX(i)===12)&&z.getX(i)===ZONA.piel)piel.push(b)
  }
  const indice=g.index.array
  for(let i=0;i<indice.length;i+=3){
      if(z.getX(indice[i])===ZONA.pantalon)ropa.push([v[indice[i]],v[indice[i+1]],v[indice[i+2]]])
  }
  let peor=Infinity
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),toque=new Vector3()
  for(const a of piel){
      ray.origin.set(a.x,2,a.z)
      let superficie=-Infinity
      for(const [r,s,t] of ropa)if(ray.intersectTriangle(r,s,t,false,toque))superficie=Math.max(superficie,toque.y)
      const d=a.y-superficie
      peor=Math.min(peor,d)
  }
  g.dispose()
  return peor
}

for(const falda of [false,true])for(const alto of [false,true]){
  test('las manos descansan sobre la ropa al sentarse '+JSON.stringify({falda,alto}),()=>{
      for(let i=0;i<5;i++){
          const distancia=separacion(falda,alto,.93+.025*i)
          expect(distancia).toBeGreaterThanOrEqual(0)
          expect(distancia).toBeLessThan(.015)
          if(falda && alto)expect(separacion(falda,alto,.93+.025*i,.15)).toBeGreaterThan(0)
      }
  })
}
