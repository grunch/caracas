import { MAT } from '../hitos/lienzo.js'
// La hierba del césped, de cerca y en color. Es textura inventada: ninguna fuente dice qué grama era.
// Cuatro tamaños, de la mancha de 2 m a la brizna de 2 cm; cada uno se apaga cuando un píxel (`px`, en metros)
// ya no lo resuelve, para que no titile. La media es 1: el tono del césped sigue siendo el de su modelo.
export const cesped = /* glsl */ `
  float tramaDeHierba(float x, float z, float px) {
    float mancha = granoCal(vec2(x*.45+31.,z*.45))-.5;
    float mata = (granoCal(vec2(x*3.1,z*3.1+7.))-.5)*(1.-smoothstep(.08,.3,px));
    float champa = (granoCal(vec2((x+z)*6.5,(z-x)*5.))-.5)*(1.-smoothstep(.045,.15,px));
    float brizna = (granoCal(vec2(x*41.+z*9.,z*13.-x*3.))-.5)*(1.-smoothstep(.012,.06,px));
    return 1.+.3*mancha+.4*mata+.55*champa+.6*brizna;
  }
  float modulacionDeHierba(float nivel, float px, float agua, float mata) {
    if (nivel <= .5) return 1.;
    float cerca = 1.-smoothstep(.045,.19,px);
    return 1.+cerca*(.4*(agua-.5)+.22*(mata-.4));
  }
  vec3 hierbaDe(vec3 base) {
    vec2 p = vMundo.xz;
    float trama = tramaDeHierba(p.x,p.y,length(fwidth(p)));
    if (uDetalleZona > .5 && es(${MAT.CESPED}.0)) {
      float agua = granoCal(p*.16+vec2(7.,13.));
      float mata = smoothstep(.48,.85,granoCal(p*1.6));
      trama *= modulacionDeHierba(uDetalleZona,length(fwidth(p)),agua,mata);
    }
    // lo claro amarillea, como la punta de la hoja; lo hundido queda más frío
    return base*trama*mix(vec3(.92,1.,1.06),vec3(1.1,1.02,.84),smoothstep(.75,1.25,trama));
  }
`
