import { MAT } from '../../hitos/lienzo.js'

// Reservar la malla genérica y sus perchas para los árboles del pak.
// En la plaza, deshacer la masa oscura que queda entre las ramillas.
export const claros = /* glsl */ `
#ifdef ENSAYO_EPOCAS
    if (es(${MAT.COPA_PLAZA}.0)) {
      vec2 p = vMundo.xz+vAlto*vec2(.63,-.85);
      vec2 q = vec2(vMundo.x*.52+vMundo.z,vAlto*.87-vMundo.x*.43);
      float px = max(length(fwidth(p)),length(fwidth(q)));
      float cerca = 1.-smoothstep(24.,70.,distance(vMundo,cameraPosition));
      float grupo = sin(5.6*p.x+3.2*q.y)*cos(p.y*6.7-q.x*4.1);
      float brote = sin(q.x*29.+p.y*13.)*cos(q.y*24.-p.x*6.);
      float claro = grupo+.72*brote*(1.-smoothstep(.025,.135,px));
      if (claro*cerca < -.41) discard;
      base *= mix(vec3(1.),mix(vec3(.73,.92,.61),vec3(1.64,1.46,.89),
        smoothstep(-.38,.67,claro)),cerca);
      return true;
    }
#endif
`
