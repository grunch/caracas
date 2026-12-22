import { GLSL_EPOCAS } from '../shader/epocas.js'
import { MAT } from '../hitos/lienzo.js'

// Ventana de la franja de agua del puente de Hierro, en el mosaico base.
// Sólo se aplica sobre agua ya dibujada, nunca recorta el suelo.
const X=9438, Y=9452, ANCHO=128, ALTO=38
export const corriente=(x,y,e)=>e>=3&&e<=5&&Math.abs(x-X)<ANCHO&&Math.abs(y-Y)<ALTO

const agua=/* glsl */ `
  uniform float uFlujo;
  vec3 caudal(vec3 fondo,vec2 q,float profundidad,float e){
    vec3 vista=normalize(cameraPosition-vMundo);
    vec2 p=vMundo.xz;
    float cerca=1.-smoothstep(110.,620.,distance(cameraPosition,vMundo));
    float rio=(1.-smoothstep(.66,1.,max(abs(q.x-${X}.0)/${ANCHO}.0,abs(q.y-${Y}.0)/${ALTO}.0)));
    float tramo=rio*step(3.,e)*step(e,5.);
    // Ondas en metros, advección hacia el este. Las quebradas sólo tienen rizado fijo.
    float u=p.x-.68*uFlujo*tramo;
    float quiebre=sin(u*.85+p.y*1.9)+.53*sin(2.06*u-p.y*3.72);
    vec2 onda=vec2(sin(6.3*u+p.y*.78+quiebre*2.6),sin(p.y*10.7+u*1.4+quiebre*3.1));
    onda*=1.-smoothstep(28.,120.,distance(cameraPosition,vMundo));
    vec3 normal=normalize(vec3(.115*onda.x,1.,.09*onda.y));
    float fresnel=pow(1.-clamp(dot(vista,normal),0.,1.),3.);
    float cielo=clamp(reflect(-vista,normal).y,0.,1.);
    vec3 reflejo=mix(vec3(.83,.81,.72),vec3(.205,.41,.65),cielo);
    vec3 limo=mix(vec3(.31,.265,.155),vec3(.065,.18,.17),profundidad);
    limo=mix(limo,vec3(.19,.224,.135),rio*.43);
    vec3 color=mix(limo,reflejo,.13+.58*fresnel)+vec3(.024,.028,.024)*onda.x;
    return mix(fondo,color,cerca);
  }
`
const ribera=/* glsl */ `
  vec3 riberaEn(vec3 base,vec4 s,float borde,float e){
    if(uColor<=0. || planoViejo>.5 || s.r+borde<.025) return base;
    vec2 p=vMundo.xz;
    float profundidad=smoothstep(.12,.88,borde);
    float orilla=smoothstep(.065,.49,borde)*(1.-s.r)*(1.-s.a);
    float visible=1.-smoothstep(75.,205.,distance(cameraPosition,vMundo));
    vec2 celda=p*vec2(3.,4.);
    float clase=granoPiso(floor(celda));
    float piedra=(1.-smoothstep(.25,.43,length(fract(celda)-.5)))*step(.63,clase);
    vec3 barro=mix(base*.63,vec3(.133,.187,.064),smoothstep(.47,.73,clase));
    barro=mix(barro,vec3(.31,.285,.236),piedra);
    base=mix(base,barro,orilla*visible);
    if(s.r<.001)return base;
    return mix(base,caudal(base,p/uMetro+uPlaza,profundidad,e),s.r);
  }
`
export function instalarAgua({material,U},entorno,params,pedirCuadro) {
  const flujo={value:0}, anterior=material.onBeforeCompile, clave=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>clave+':agua'
  material.onBeforeCompile=function(s,r) {
    anterior.call(this,s,r)
    s.uniforms.uFlujo=flujo
    s.fragmentShader=s.fragmentShader.replace('vec3 sueloColor(',agua+ribera+'\nvec3 sueloColor(')
      .replace(/return (mix\(campo,\s*c,\s*ciudad\)[^;]+);/,'return riberaEn($1,s,ribera,epoca);')
  }
  material.needsUpdate=true
  const hitos=entorno.hitos
  entorno.hitos=m=>{
    hitos(m)
    m.uniforms.uFlujo=flujo
    m.uniforms.uCentroAgua=U.uPlaza
    m.fragmentShader=m.fragmentShader
      .replace('void main() {',agua+'\nuniform vec2 uCentroAgua; uniform float uAnchoOla;\n'+GLSL_EPOCAS+'\nvoid main() {')
      .replace(/* glsl */ `vec3 tono = vColor;`, /* glsl */ `vec3 tono = vColor;
      if(es(${MAT.AGUA}.0) && uColor>.99) tono=caudal(tono,vMundo.xz*2.+uCentroAgua,.78,epocaAqui(length(vMundo.xz)));
      `)
  }
  const quieto=['quieto','capture','vitrina'].some(k=>params.has(k))
  let antes=0, inicio=0, previo=''
  entorno.agua=({position:p})=>{
    if(quieto)return
    if(U.uColor.value!==1||U.uHoy.value||document.hidden){previo='';return}
    const x=p.x/U.uMetro.value+U.uPlaza.value.x, y=p.z/U.uMetro.value+U.uPlaza.value.y
    if(!corriente(x,y,U.uEpocaA.value)||Math.abs(p.y)>125||matchMedia('(prefers-reduced-motion: reduce)').matches){previo='';return}
    const t=performance.now()/1000, vista=[Math.floor(x),Math.floor(y),U.uEpocaA.value].join('/')
    if(vista!==previo){previo=vista;inicio=t}
    if(t-inicio>12)return
    flujo.value+=Math.min(.075,t-antes)
    antes=t
    pedirCuadro(1)
  }
}
