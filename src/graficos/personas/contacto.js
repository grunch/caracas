import { Vector3 } from 'three'

// Dos centros de contacto por figura, con altura de suela y peso por vuelo.
// Se actualizan junto a la tabla de posturas, sin tocar el mapa de sol.
export function crearContactos(){
  const uContactos={value:new Float32Array(28*4)}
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
      // Cuatro segmentos de tronco, en orden de tamaño proyectado.
      if(i<4){
        pie.set(0,.87,0).applyMatrix4(matrices[0]).multiplyScalar(talla)
        const k=96+4*i
        uContactos.value[k]=x+c*pie.x+s*pie.z
        uContactos.value[k+1]=z+c*pie.z-s*pie.x
        uContactos.value[k+2]=y+pie.y
        uContactos.value[k+3]=.75*talla
      }
      uCantidadContactos.value=2*(i+1)
    },
  }
}
export const contacto=/* glsl */ `
  uniform highp int uCantidadContactos;
  uniform vec4 uContactos[28];
  float segmentoActor(vec2 p,vec2 a,vec2 b,float radio) {
    vec2 eje=b-a;
    float u=clamp(dot(p-a,eje)/max(.00001,dot(eje,eje)),0.,1.);
    return 1.-smoothstep(radio*.52,radio+.08,length(p-a-u*eje));
  }
  float sombraActor(vec3 mundo,vec3 sol,float nivel) {
    float sombra=0.;
    if(nivel>1.5 && sol.y>.18) {
      vec2 rayo=-sol.xz/max(sol.y,.24);
      for(int i=0;i<8;i+=2){
        if(i>=uCantidadContactos)break;
        vec4 c=uContactos[24+i/2], a=uContactos[i], b=uContactos[i+1];
        float piso=1.-smoothstep(.04,.21,abs(mundo.y-min(a.z,b.z)));
        vec2 h=c.xy+rayo*(c.z-mundo.y);
        vec2 p=mundo.xz;
        float torso=segmentoActor(p,h,h+rayo*c.w,.212);
        float izq=segmentoActor(p,a.xy+rayo*(a.z-mundo.y),h,.088);
        float der=segmentoActor(p,b.xy+rayo*(b.z-mundo.y),h,.088);
        sombra=max(sombra,piso*max(torso,max(izq,der)));
      }
    }
    return 1.-.68*sombra*smoothstep(.18,.36,sol.y);
  }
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
