import { mercado } from './mercado.js'
import { cesped } from './cesped.js'
import { MAT } from '../hitos/lienzo.js'

// Mismos límites que frenteEpoca en shader/epocas.js. Mientras el frente
// atraviesa una zona queda el dibujo del generador, sin mezclar dos alzados.
export function corteEn([de,a], distancia, radio, ola, ancho) {
  if (de === a || ola >= distancia + radio + ancho) return a
  return ola < distancia - radio ? de : -1
}

// Coordenadas de mundo para que las piezas de una pared compartan el mismo
// revoque. La componente vertical se mide desde el pie del modelo.
const cal = /* glsl */ `
  vec3 carpinteriaSede(vec3 base) {
    float d = 1.-smoothstep(85.,180.,distance(cameraPosition,vMundo));
    vec2 p=vUv;
    float aa=clamp(fwidth(p.x)*.55,.002,.028);
    vec3 madera=vec3(.225,.108,.051);
    vec3 laton=vec3(.58,.35,.12);
    if (p.y<0.) {
      // Hierro oscuro, largueros y reflejo lateral de los balaustres.
      p.y+=2.;
      float barrotes=abs(fract(p.x*12.)-.5);
      float canto=min(p.y,1.-p.y);
      float hierro=max(1.-smoothstep(.05,.09,canto),1.-smoothstep(.06,.14,barrotes));
      vec3 fondo=vec3(.195,.147,.104)*(.84+.16*cos(p.x*12.56));
      return mix(base,mix(fondo,base*.62,hierro)+.09*step(.94,p.y),d);
    }
    bool arco=p.y>1.5;
    if(arco) p.y-=2.;
    float lateral=min(p.x,1.-p.x);
    float borde=min(lateral,min(p.y,abs(1.-p.y)));
    float marco=min(borde,abs(.5-p.x)*1.5);
    float travesano=abs(p.y-.67);
    vec3 vidrio=mix(vec3(.037,.063,.074),vec3(.196,.28,.31),smoothstep(.15,1.12,p.y+.16*p.x));
#ifndef LUZ_FISICA
    vidrio+=.045*smoothstep(.68,.73,fract(p.x*2.+p.y*.29));
#endif
    vec3 hoja=mix(vidrio,madera,1.-smoothstep(.017-aa,.024+aa,min(travesano,marco)));
    if(arco && p.y<.39) {
      vec2 panel=abs(vec2(fract(p.x*2.),p.y/.39)-.5);
      hoja=madera*(.65+.23*smoothstep(.30,.365,max(panel.x,panel.y)));
      if(abs(p.x-.5)<.045 && abs(p.y-.32)<.018) hoja=laton;
    }
    if(arco && p.y>1.) {
      float r=abs(sin(5.*atan(p.y-1.,p.x-.5)));
      hoja=mix(madera,vidrio,smoothstep(.045,.17,r));
    }
    hoja*=.68+.32*smoothstep(.01,.12,lateral);
    return mix(base,hoja,d);
  }
  float granoCal(vec2 p) {
    vec2 f = fract(p), i = floor(p);
    f = f*f*(3.-2.*f);
    return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),
               mix(azar2(i+vec2(0,1)),azar2(i+vec2(1,1)),f.x),f.y);
  }
  vec3 tejaDeHito(vec3 base) {
    vec2 w = fwidth(vUv);
    float panos = granoCal(vUv*vec2(.73,.21));
    float coccion = granoCal(vUv*.175);
    // Las tejas individuales desaparecen por debajo de dos píxeles.
    float canal = sin(vUv.x*6.28318/.42)*(1.-smoothstep(.12,.21,w.x));
    float fila = cos(vUv.y*6.28318/1.25)*(1.-smoothstep(.22,.61,w.y));
    float peso = 1.-smoothstep(.5,1.8,max(w.x,w.y));
    vec3 ceramica = vec3(.94,.89,.83)*(.68+.28*panos+.22*coccion+.13*canal+.047*fila);
    return base*mix(vec3(1.),ceramica,peso);
  }
  vec3 patinaDeCal(vec3 tono, vec3 n) {
    float luz = dot(tono, vec3(.213,.715,.072));
    float pared = (1.-smoothstep(.18,.65,abs(n.y))) * smoothstep(.25,.57,luz);
    float peso = pared * (1.-smoothstep(45.,210.,distance(vMundo,cameraPosition)));
    if (peso < .001) return tono;
    vec2 p = vec2(abs(n.x)>abs(n.z)?vMundo.z:vMundo.x,vAlto);
    float mancha = granoCal(p*vec2(1.65,.45));
    float grano = granoCal(p*8.)-.5;
    float base = 1.-smoothstep(.16,.55+mancha*.62,vAlto);
    vec3 revoque = tono * (1.+(mancha-.5)*.16+grano*.095);
    revoque *= mix(vec3(1.),vec3(.76,.71,.64),base);
    return mix(tono,revoque,peso);
  }
`
export function armonizar(material) {
  material.defines.SEDES=1
  material.fragmentShader=material.fragmentShader
    .replace('void main() {',cal+mercado+cesped+'\nvoid main() {')
    .replace(/vec3 enColor\s*=/,`if (uColor==1. && es(${MAT.LISO}.0)) tono = patinaDeCal(tono,N);
    if (uColor==1. && es(${MAT.TEJA}.0)) tono = tejaDeHito(tono);
    vec3 enColor =`)
}
