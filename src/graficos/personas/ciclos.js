import { Matrix4, Quaternion, Vector3 } from 'three'

const v=(x,y,z)=>new Vector3(x,y,z)
const uno=v(1,1,1)
const arriba=v(0,1,0)
function orientar(origen, destino, q, escala=uno) {
  return new Matrix4().compose(destino,q,escala).multiply(new Matrix4().makeTranslation(-origen.x,-origen.y,-origen.z))
}
const girar=(inicio,fin,angulo)=>orientar(inicio,fin,new Quaternion().setFromAxisAngle(arriba,angulo))
function tramo(a,b,c,d) {
  const base=b.clone().sub(a), actual=d.clone().sub(c)
  const estirar=actual.length()/base.length()
  return orientar(a,c,new Quaternion().setFromUnitVectors(base.normalize(),actual.normalize()),v(1,estirar,1))
}

// Usar el mismo eje longitudinal al animar y al buscar el terreno bajo el pie.
export function avanceDelPie(pie,lado,paso=0,asiento=0) {
  return pie?.z??.055+lado*.29*paso+.43*asiento
}

// Desplazar el peso entre las plantas al descansar. El reloj de la ruta
// controla la transición y se detiene junto con el resto del personaje.
export function posturaDeEspera(pose,k,t=0) {
  const f=(pose.reposo??0)*(1-(pose.asiento??0))*Math.max(0,1-2*Math.abs(pose.paso??0))
  if(!f || pose.accion || pose.pies)return pose
  const lado=k%2===0?1:-1
  const u=t*.89+k*2.39
  return {...pose,
    peso:(pose.peso??0)*(1-f)+f*lado*(.028+.009*Math.sin(u)),
    inclinacion:f*lado*(.037+.018*Math.sin(.67*u)),
    mirada:(pose.mirada??0)+f*.165*Math.sin(1.24*u),
    hombros:(pose.hombros??0)+f*lado*.065,
    respirar:(pose.respirar??0)+.004*f*Math.sin(u*2.1),
  }
}

export function matrizPelvis(peso,h,caderas){
  return girar(v(0,.87,0),v(peso,h,0),caderas)
}

// El paseo usa exactamente el reloj de caminar. Solo cambia la articulación local.
// Cada matriz convierte de reposo directamente a la pose, sin trasladar la ruta.
export function poseHumana({ paso=0,fase=0,peso=0,caderas=0,hombros=0,mirada=0,pies,
  inclinacion=0,gesto=0,asiento=0,falda=false,alturaAsiento=.45,respirar=0,ajuste=0,correcciones=[],inclinaciones=[] }) {
  const h=.87+.026*Math.abs(paso)-(.87-alturaAsiento-.09)*asiento
  const cadera=matrizPelvis(peso,h,caderas)
  const pecho=girar(v(0,.87,0),v(peso,h+respirar,0),hombros)
  const cara=girar(v(0,1.47,0),v(peso,h+.60+respirar,0),mirada)
  if(inclinacion){
    // Inclinar desde el cuello en lugar de girar alrededor del origen.
    cara.multiply(new Matrix4().makeTranslation(0,1.47,0))
      .multiply(new Matrix4().makeRotationZ(inclinacion))
      .multiply(new Matrix4().makeTranslation(0,-1.47,0))
  }
  const matrices=[cadera,pecho,cara]
  for(const s of [-1,1]) {
    const brazo=v(s*.204,1.375,0), codo=v(s*.239,1.077,-.005), mano=v(s*.247,.844,.058)
    const desde=brazo.clone().applyMatrix4(pecho)
    const hablar=s===1?gesto:0
    const medio=v(peso+s*.249,h+.207,-s*.15*paso+desde.z+.01*asiento-.43*inclinacion*s)
    // Apoyar las manos sobre las piernas. La falda se eleva entre las
    // rodillas, así que las muñecas suben antes de que baje la pelvis.
    const alza=(falda?.236+.11*(1-asiento)**3:.177)+(.45-alturaAsiento)*.58
    const hasta=v(peso+s*(.248-.09*asiento),h-.026+.24*hablar+alza*asiento,
      medio.z+.094+.17*hablar+.16*asiento)
    const base=s<0?6:11
    matrices[base]=tramo(brazo,codo,desde,medio)
    matrices[base+1]=tramo(codo,mano,medio,hasta)
  }
  return piernas(matrices,{paso,fase,pies,asiento,ajuste,correcciones,inclinaciones})
}

// Al extender la pierna, una interpolación lineal de la rodilla da saltos
// visibles. Resolverla con la cadera y el zapato del instante que se dibuja.
export function piernas(matrices,{paso,fase,pies,asiento=0,ajuste=0,correcciones,inclinaciones}){
  const cadera=matrices[0]
  const muslo=Math.hypot(.42,.013), canilla=Math.hypot(.36,.013)
  const alcance=muslo+canilla-.002
  let descenso=0
  for(const s of [-1,1]){
    const i=s<0?0:1, pie=pies?.[i], angulo=pie?.giro??0
    const altura=(pie?.alza??.085*Math.max(0,s*fase))+(correcciones?.[i]??0)
    const x=.09*s
    const zapato=girar(v(x,0,.055),v(pie?.x??x,altura,avanceDelPie(pie,s,paso,asiento)),angulo)
    if(inclinaciones?.[i]) {
      zapato.multiply(new Matrix4().makeTranslation(x,0,.055))
        .multiply(new Matrix4().makeRotationX(inclinaciones[i]))
        .multiply(new Matrix4().makeTranslation(-x,0,-.055))
    }
    matrices[s<0?5:10]=zapato
    if(ajuste){
      const a=v(x,.87,0).applyMatrix4(cadera), c=v(x,.09,0).applyMatrix4(zapato)
      const vertical=Math.sqrt(Math.max(0,alcance**2-(a.x-c.x)**2-(a.z-c.z)**2))
      descenso=Math.max(descenso,a.y-c.y-vertical)
    }
  }
  // Bajar el tronco como unidad. Los zapatos conservan sus anclas en el piso.
  if(descenso) for(const i of [0,1,2,6,7,11,12]){
    matrices[i].elements[13]-=ajuste*Math.min(.18,descenso)
  }
  for(const s of [-1,1]){
    const x=.09*s, base=s<0?3:8, zapato=matrices[base+2]
    const A=v(x,.87,0), B=v(x,.45,.013), C=v(x,.09,0)
    const a=A.clone().applyMatrix4(cadera), c=C.clone().applyMatrix4(zapato)
    const centro=a.clone().lerp(c,.5)
    // La rodilla avanza en el plano sagital. Acotar el radical cuando la
    // zancada extiende la pierna. El ajuste final lo da el largo del tramo.
    const eje=c.clone().sub(a)
    const normal=v(0,eje.z,-eje.y).normalize()
    const radio=.393+.032*asiento
    const flexion=Math.sqrt(Math.max(.0016,radio**2-eje.lengthSq()/4))
    const b=centro.addScaledVector(normal,flexion)
    if(ajuste){
      // Intersección de dos esferas en el plano de flexión de la rodilla.
      // Mezclar con la postura habitual al acercarnos al límite del cupo.
      const distancia=Math.max(.001,eje.length())
      const avance=(muslo**2-canilla**2+distancia**2)/(2*distancia)
      const alto=Math.sqrt(Math.max(0,muslo**2-avance**2))
      b.lerp(a.clone().addScaledVector(eje,avance/distancia).addScaledVector(normal,alto),ajuste)
    }
    matrices[base]=tramo(A,B,a,b)
    matrices[base+1]=tramo(B,C,b,c)
  }
  return matrices
}

export const acciones=['paseo','rapido','espera','giro','charla','asiento']
export function ciclo(accion,n=24) {
  if(!acciones.includes(accion)||!Number.isInteger(n)||n<2) throw Error('Ciclo inválido')
  return Array.from({length:n},(_,i)=>{
    const t=i/n, fase=Math.sin(t*2*Math.PI)
    const amplitud=accion==='paseo'?.88:accion==='rapido'?1:0
    const paso=(1-2*Math.abs(2*t-1))*amplitud
    const giro=accion==='giro'?fase:0
    return poseHumana({ paso,fase:fase*amplitud,peso:-.035*fase*amplitud,caderas:-.135*paso,
      hombros:.16*paso+.18*giro,mirada:.46*giro,gesto:accion==='charla'?.45+.4*fase:0,
      asiento:accion==='asiento'?1:0,respirar:.003*fase })
  })
}
// El reloj normalizado es común aun cuando las dos tablas tengan distinto tamaño.
export function muestra(tabla,t,destino=null,mezcla=0) {
  if (destino && mezcla >= 1) return muestra(destino,t)
  const otra = destino && mezcla > 0 ? muestra(destino,t) : null
  const u=(t-Math.floor(t))*tabla.length, i=Math.floor(u), k=u-i
  const siguiente=tabla[(i+1)%tabla.length]
  return tabla[i].map((m,j)=>{
    const r=m.clone()
    for(let a=0;a<16;a++) r.elements[a]+=(siguiente[j].elements[a]-m.elements[a])*k
    if (otra) for (let a=0;a<16;a++) {
      r.elements[a] += mezcla * (otra[j].elements[a] - r.elements[a])
    }
    return r
  })
}
