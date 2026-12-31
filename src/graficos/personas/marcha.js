import { Matrix4 } from 'three'
import { HUESOS } from './siluetas.js'
import { poseHumana, piernas, matrizPelvis } from './ciclos.js'

const anchos=[.88,.94,1]
const torso=[1,2,6,7,11,12]
const fila=16*torso.length

// Ciclo regular en suelo plano. Mantener el reloj y la distancia de la ruta.
// La mitad positiva del seno eleva el derecho y deja el izquierdo en apoyo.
function tabla(n){
  const datos=new Float32Array(fila*n*anchos.length)
  for(const [j,ancho] of anchos.entries())for(let i=0;i<n;i++){
    const t=i/n
    const paso=(1-2*Math.abs(2*t-1))*ancho
    const fase=Math.sin(2*Math.PI*t)*ancho
    const m=poseHumana({paso,fase,peso:-.035*fase,caderas:-.135*paso,hombros:.16*paso})
    for(let h=0;h<torso.length;h++)m[torso[h]].toArray(datos,(j*n+i)*fila+16*h)
  }
  return datos
}

// Una sola salida por lote. Copiarla a la textura antes de pedir la siguiente.
export function crearMarcha(n=24){
  const salida=HUESOS.map(()=>new Matrix4())
  let datos
  function leer(p,largo,talla){
    if(!(largo>0 && talla>0) || p.pies || p.asiento || p.gesto || p.inclinacion || p.mirada ||
      p.respirar || p.correcciones || p.inclinaciones) return null
    const {paso,fase}=p
    if(p.peso!==-.035*fase || p.caderas!==-.135*paso || p.hombros!==.16*paso)return null
    const maximo=.58*talla
    const ancho=largo/Math.ceil(largo/maximo)/maximo
    if(!(ancho>=anchos[0] && Math.abs(paso)<=ancho+1e-10))return null
    const ida=Math.max(0,Math.min(.5,(1+paso/ancho)/4))
    const t=fase<0?1-ida:ida
    // El primer y último medio paso de cada trayecto tienen otra amplitud.
    if(Math.abs(ancho*Math.sin(2*Math.PI*t)-fase)>1e-8)return null
    datos??=tabla(n)
    const u=t*n, i=Math.floor(u), f=u-i
    const j=ancho<anchos[1]?0:1, k=(ancho-anchos[j])/(anchos[j+1]-anchos[j])
    const a=(j*n+i%n)*fila, b=(j*n+(i+1)%n)*fila, salto=n*fila
    for(let h=0;h<torso.length;h++){
      const m=salida[torso[h]].elements
      for(let l=0;l<16;l++){
        const x=a+16*h+l, y=b+16*h+l
        const lo=datos[x]+f*(datos[y]-datos[x])
        const hi=datos[x+salto]+f*(datos[y+salto]-datos[x+salto])
        m[l]=lo+k*(hi-lo)
      }
    }
    salida[0]=matrizPelvis(p.peso,.87+.026*Math.abs(paso),p.caderas)
    return piernas(salida,p)
  }
  return {leer,bytes:()=>datos?.byteLength??0, liberar(){datos=undefined}}
}
