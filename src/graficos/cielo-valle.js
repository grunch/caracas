// El cielo visible y el que se integra en el cubo de reflejos usan las mismas
// direcciones. Nubes fijas en el mundo, independientes de la cámara y del reloj.
const horizonte='vec3(.675,.781,.854)'
export const cieloDelValle=/* glsl */`
float semillaNube(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float vapor(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(semillaNube(i),semillaNube(i+vec2(1,0)),f.x),
             mix(semillaNube(i+vec2(0,1)),semillaNube(i+1.),f.x),f.y);
}
float bancoNubes(vec2 p) {
  mat2 giro=mat2(1.63,1.24,-1.24,1.63);
  float h=0.,a=.51;
  for(int i=0;i<6;i++){
    h+=a*vapor(p);
    p=giro*p+vec2(4.1,7.9);
    a*=.505;
  }
  return h;
}
vec3 cieloValle(vec3 d,vec3 sol) {
  float altura=max(0.,d.y);
  float frente=max(dot(d,sol),0.);
  vec3 aire=mix(${horizonte},vec3(.043,.205,.485),1.-exp(-3.85*altura));
  aire+=vec3(.37,.26,.15)*pow(frente,8.)+vec3(.62,.54,.39)*pow(frente,180.);
  if(altura<.012)return aire;
  vec2 p=vec2(1.65,2.1)*d.xz/(altura+.115)+vec2(14.1,5.2);
  float densidad=bancoNubes(p);
  float borde=smoothstep(.44,.62,densidad)*smoothstep(.012,.16,altura);
  if(borde<=0.)return aire;
  // Diferencia de espesor a favor del sol. Más luz al atravesar el borde.
  float claro=clamp(.52+3.4*(densidad-bancoNubes(p+.19*sol.xz)),0.,1.);
  vec3 gris=mix(vec3(.348,.443,.553),vec3(.995,.973,.918),claro);
  gris+=vec3(.19,.15,.09)*pow(frente,5.)*(1.-borde);
  return mix(aire,gris,borde*.94);
}
`

export function instalarValle(cielo,U){
  const m=cielo.malla.material
  m.uniforms.uPaseo=U.uPaseo
  m.uniforms.uSol=U.uSol
  m.fragmentShader='uniform float uPaseo;\n'+cieloDelValle+m.fragmentShader.replace(
    /float trazo\s*=\s*\(1\.0\s*-\s*uColor\)/,
    `if(uPaseo*uColor>0.)c=mix(c,mix(cieloValle(d,uSol),sol,brilloDelSol(cosSol)),uPaseo*uColor);
    $&`)
  m.needsUpdate=true
}

export function aireDelValle(fuente){
  // No teñir la tinta ni el fondo del mapa. El plano de enfoque descuenta
  // parte de la altura de cámara para no lavar los tejados al alejarse.
  return 'uniform float uPaseo;\n'+fuente.replace(/c\s*=\s*mix\(c,\s*bruma,[^;]+;/,`
    if(uPaseo>0.){
      float distanciaAire=max(0.,z-.98*uAjustes.w)+.008*z;
      float velo=.155*(1.-exp(-distanciaAire/195.))+.60*(1.-exp(-distanciaAire/3000.));
      c=mix(c,mix(vec3(.475,.605,.73),${horizonte},smoothstep(400.,4300.,distanciaAire)),velo*uPaseo*uColor*hayAlgo);
    }else{ $& }`)
}
