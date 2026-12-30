import { avanceDelPie } from './ciclos.js'

// Proyectar los extremos de la suela en la dirección efectiva del pie,
// incluyendo los dos pivotes de la media vuelta. Todo ajuste es local.
export function apoyar({x,y,z,giro,pose},talla,piso,mezcla) {
  mezcla=Math.min(1,Math.max(0,mezcla))
  const c=Math.cos(giro),s=Math.sin(giro)
  const correcciones=[0,0], inclinaciones=[0,0]
  for(const lado of [-1,1]) {
    const i=lado<0?0:1, pie=pose.pies?.[i]
    const vuelo=pie?.alza??.085*Math.max(0,lado*(pose.fase??0))
    const peso=mezcla*Math.max(0,1-vuelo/.034)
    if(!peso) continue
    const u=(pie?.x??lado*.09)*talla
    const v=avanceDelPie(pie,lado,pose.paso,pose.asiento)*talla
    const a=giro+(pie?.giro??0)
    const X=x+c*u+s*v,Z=z+c*v-s*u
    const altura=d=>(piso(X+d*talla*Math.sin(a),Z+d*talla*Math.cos(a))-y)/talla
    const atras=altura(-.13), delante=altura(.124)
    if(!Number.isFinite(atras+delante)||Math.max(Math.abs(atras),Math.abs(delante))>.14
      || Math.abs(delante-atras)>.085) continue
    correcciones[i]=peso*(atras*.124+delante*.13)/.254
    inclinaciones[i]=-peso*Math.atan((delante-atras)/.254)
  }
  // Una persona sentada tiene la pelvis fijada por el banco.
  return {...pose,correcciones,inclinaciones,ajuste:mezcla*(1-(pose.asiento??0))}
}
