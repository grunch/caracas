import {Data3DTexture,LinearFilter,Vector4} from 'three'
import {MAT} from '../hitos/lienzo.js'
import {plazaBolivar} from '../hitos/datos/plaza-bolivar.js'

export const reboteMercado=/* glsl */`
  uniform highp sampler3D tRebote;
  uniform vec4 uPlazaRebote;
  uniform float uConRebote;
  vec3 rebotePlaza(vec3 n,vec3 ambiente,vec3 mundo,float alto){
    if(uConRebote<.5)return ambiente;
    vec2 eje=uPlazaRebote.zw;
    mat2 local=mat2(eje.x,-eje.y,eje.y,eje.x);
    vec2 p=local*(mundo.xz-uPlazaRebote.xy);
    float borde=1.-smoothstep(39.,43.,max(abs(p.x),abs(p.y)));
    if(borde<=0.)return ambiente;
    float capa=.5+(alto-1.9)/4.35;
    #ifdef DAMERO_PLAZA
      // En la tela, leer el centro de la capa de cielo o la de debajo
      // del paño. Interpolar entre ellas dejaría pasar luz a través del techo.
      if(es(${MAT.TOLDO}.0))capa=n.y>0.?5./6.:.5;
    #endif
    vec4 luz=texture(tRebote,vec3(.5+p/88.,capa));
    float abertura=clamp(luz.r+dot(local*n.xz,luz.gb-.5),.08,1.);
    vec3 cielo=ambiente*mix(vec3(.32,.33,.38),vec3(1.),abertura);
    vec3 reflejada=vec3(.13,.072,.033)*luz.a*(1.-.64*n.y);
    float cerca=1.-smoothstep(35.,65.,distance(mundo,cameraPosition));
    return mix(ambiente,cielo+reflejada,borde*cerca);
  }
`

const preparar=(conPuestos,vigente)=>import('./hornear-mercado.js')
  .then(m=>vigente()?m.hornear(conPuestos,vigente):null)

export function crearRebote(coords,pedirCuadro,horno=preparar,conPuestos=true){
  const {x,z}=coords.aMundo(plazaBolivar.x,plazaBolivar.y)
  const giro=Math.atan2(plazaBolivar.eje[1],plazaBolivar.eje[0])
  const tRebote={value:null}, uConRebote={value:0}
  let solicitud=null
  function retirar(){
    solicitud=null
    tRebote.value?.dispose()
    tRebote.value=null
    uConRebote.value=0
  }
  return {
    glsl:reboteMercado,
    uniforms:{tRebote,uConRebote,uPlazaRebote:{value:new Vector4(x,z,Math.cos(giro),Math.sin(giro))}},
    retirar,
    cuadro({epoca,estable,color,hoy},cerca){
      if(!cerca || !estable || !color || hoy || (epoca!==1 && epoca!==2)){retirar();return}
      if(solicitud?.epoca===epoca)return
      retirar()
      const actual=solicitud={epoca}
      const vigente=()=>solicitud===actual
      horno(conPuestos,vigente).then(datos=>{
        if(!datos || !vigente())return
        const t=new Data3DTexture(datos,88,88,3)
        t.minFilter=t.magFilter=LinearFilter
        t.needsUpdate=true
        tRebote.value=t
        uConRebote.value=1
        pedirCuadro(3)
      }).catch(e=>{if(vigente())console.warn('Se conserva la luz del cielo',e)})
    },
  }
}
