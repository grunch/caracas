// node tools/rendimiento/ciclos.mjs
// Compara la interpolación con el cálculo continuo sobre los mismos instantes.
import { Vector3 } from 'three'
import { crearMarcha } from '../../src/graficos/personas/marcha.js'
import { poseHumana } from '../../src/graficos/personas/ciclos.js'

const puntos=[
  [2,0,1.77,0],[5,-.09,0,.179],[5,-.09,0,-.075],[10,.09,0,.179],[10,.09,0,-.075],
  [6,-.24,1.077,0],[11,.24,1.077,0],[7,-.24,.69,.058],[12,.24,.69,.058],
  [3,-.09,.45,.013],[8,.09,.45,.013],
]
function poses(){
  const serie=[]
  for(const ancho of [.881,.91,.94,.97,1])for(let i=0;i<240;i++){
    const t=i/240, fase=ancho*Math.sin(2*Math.PI*t)
    const paso=ancho*(1-2*Math.abs(2*t-1))
    const p={paso,fase,peso:-.035*fase,caderas:-.135*paso,hombros:.16*paso}
    serie.push({p,largo:5*.58*ancho,t,ancho})
  }
  return serie
}

export function medirCiclos(n,serie=poses()){
  const marcha=crearMarcha(n)
  let peor={errorM:-1},pieM=0
  const v=new Vector3(), u=new Vector3()
  for(const {p,largo,t,ancho} of serie){
    const m=marcha.leer(p,largo,1)
    if(!m)throw Error('No se usó la tabla en un paso regular')
    const directa=poseHumana(p)
    for(const [h,x,y,z] of puntos){
      const errorM=v.set(x,y,z).applyMatrix4(m[h]).distanceTo(u.set(x,y,z).applyMatrix4(directa[h]))
      if(!Number.isFinite(errorM))throw Error("Matriz no finita")
      if(errorM>peor.errorM)peor={errorM,hueso:h,t,ancho}
      if(h===5||h===10)pieM=Math.max(pieM,errorM)
    }
  }
  return {n,bytes:marcha.bytes(),poses:serie.length,peor,pieM}
}
if(import.meta.main)for(const n of [12,24,36,48])console.log(JSON.stringify(medirCiclos(n)))
