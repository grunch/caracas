import { Vector3 } from 'three'

// Dos centros de contacto por figura, con altura de suela y peso por vuelo.
// Se actualizan junto a la tabla de posturas, sin tocar el mapa de sol.
export function crearContactos(){
  const uContactos={value:new Float32Array(24*4)}
  const uCantidadContactos={value:0}
  const pie=new Vector3()
  return {
    uContactos,uCantidadContactos,
    iniciar(){uCantidadContactos.value=0},
    escribir(i,{x,y,z,giro},matrices,talla,correcciones){
      if(i>=12)return
      const c=Math.cos(giro),s=Math.sin(giro)
      for(const lado of [-1,1]){
        pie.set(lado*.09,0,.055).applyMatrix4(matrices[lado<0?5:10]).multiplyScalar(talla)
        const k=4*(i*2+Number(lado===1))
        uContactos.value[k]=x+c*pie.x+s*pie.z
        uContactos.value[k+1]=z+c*pie.z-s*pie.x
        uContactos.value[k+2]=y+pie.y
        // El centro está en el mundo. Solo el vuelo atenúa el contacto.
        const vuelo=pie.y-talla*(correcciones?.[lado<0?0:1]??0)
        uContactos.value[k+3]=Math.max(.12,1-Math.max(0,vuelo)/.105)
      }
      uCantidadContactos.value=2*(i+1)
    },
  }
}
export const contacto=/* glsl */ `
  uniform highp int uCantidadContactos;
  uniform vec4 uContactos[24];
  float contactoPlaza(vec2 p,vec3 mundo) {
    // Las dos orientaciones del banco se repiten en cada cuadrante.
    vec2 q=abs(p);
    vec2 a=vec2(abs(q.x-21.)-1.15,abs(q.y-5.39)-.19);
    vec2 b=vec2(abs(q.y-20.)-1.15,abs(q.x-5.39)-.19);
    float patas=1.-smoothstep(.025,.215,min(length(a),length(b)));
    float base=1.-smoothstep(.025,.31,length(max(q-vec2(2.4,3.5),vec2(0.))));
    float peso=max(.43*patas,.31*base);
    for(int i=0;i<24;i++) {
      if(i>=uCantidadContactos)break;
      vec4 centro=uContactos[i];
      vec2 d=mundo.xz-centro.xy;
      float suelo=1.-smoothstep(.025,.14,abs(mundo.y-centro.z));
      float pie=1.-smoothstep(.001,.045,dot(d,d));
      peso=max(peso,.46*pie*centro.w*suelo);
    }
    return 1.-peso*(1.-smoothstep(.035,.16,length(fwidth(p))));
  }
`
