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
  float granoCal(vec2 p) {
    vec2 f = fract(p), i = floor(p);
    f = f*f*(3.-2.*f);
    return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),
               mix(azar2(i+vec2(0,1)),azar2(i+vec2(1,1)),f.x),f.y);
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
  material.fragmentShader=material.fragmentShader
    .replace('void main() {',cal+'\nvoid main() {')
    .replace(/vec3 enColor\s*=/,`if (uColor==1. && es(${MAT.LISO}.0)) tono = patinaDeCal(tono,N);
    vec3 enColor =`)
}
