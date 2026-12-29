/**
 * El concreto de las calles visto de cerca: losas vaciadas, gris medio, gastadas y manchadas por el paso. El tono y la
 * junta recta salen de dos fotos posteriores, 1948-commons-hotel-majestic y 1950-commons-gradillas-a-sociedad
 * (docs/firmes-1936.md); el lado de la losa y las manchas son estimaciones. Todo va en metros del mundo, sin texturas.
 */
export const LADO_LOSA_M = 3
export const ANCHO_JUNTA_M = 0.03
/** Metros por píxel: hasta el primero la junta va entera; desde el segundo no se dibuja, para que no forme rayas. */
export const JUNTA_VISIBLE_PX = [0.1, 0.4]

const n = (v) => v.toFixed(3)

/** Por cuánto se multiplica CEMENTO. p, metros del mundo; losa, el mismo punto en losas. Necesita ruidoPiso y granoPiso. */
export const GLSL_CONCRETO = /* glsl */ `
  float concretoGastado(vec2 p,vec2 losa,float px) {
    vec2 aJunta=(.5-abs(fract(losa)-.5))*${n(LADO_LOSA_M)};
    float junta=1.-smoothstep(${n(ANCHO_JUNTA_M / 2)},${n(ANCHO_JUNTA_M / 2)}+max(px,.008),min(aJunta.x,aJunta.y));
    // cuando la junta mide menos de un píxel, oscurece solo la parte que ocupa
    junta*=min(1.,${n(ANCHO_JUNTA_M * 2)}/(${n(ANCHO_JUNTA_M)}+px))*(1.-smoothstep(${JUNTA_VISIBLE_PX.map(n).join(',')},px));
    float pano=(granoPiso(floor(losa))-.5)*(1.-smoothstep(.3,1.2,px)); // cada vaciado, de su gris
    float mancha=smoothstep(.45,.85,.6*ruidoPiso(p*.31)+.4*ruidoPiso(p*1.3+5.))*(1.-smoothstep(.4,1.6,px));
    float grano=(granoPiso(floor(p*12.))-.5)*(1.-smoothstep(.025,.08,px));
    return (1.+.09*pano+.06*grano)*(1.-.2*mancha)*(1.-.32*junta);
  }`
