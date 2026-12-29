/** Filas de uFirme: las del borde más largo de src/firmes.js. */
export const FILAS_FIRME = 24

/** El concreto de las calles, lineal: un gris medio (155 de 255 sin luz; src/graficos/concreto.js). */
export const CEMENTO = [0.335, 0.327, 0.302]

/**
 * Dónde es de piedra la calzada (#1003). uFirme trae los dos bordes de la ciudad de la época de las calles
 * (src/firmes.js, px del plano): xy el del oeste y zw el del este, de norte a sur. En ceros, todo es tierra.
 * empedrado: cuánto del punto es piedra; lo pone sueloColor (src/shader/suelo.js). EMPEDRADO (src/hitos/lienzo.js) es
 * el tono medio, el que queda de lejos; las piedras las dibuja de cerca src/graficos/empedrado.js con ese mismo tono.
 */
export const GLSL_FIRMES = /* glsl */ `
  uniform vec4 uFirme[${FILAS_FIRME}];
  const vec3 CEMENTO = vec3(${CEMENTO.join(', ')});
  float cemento = 0.0;
  float empedrado = 0.0;
  float empedradoEn(vec2 q) {
    vec2 borde = uFirme[0].xz;
    for (int i = 1; i < ${FILAS_FIRME}; i++) {
      vec4 a = uFirme[i - 1], b = uFirme[i];
      borde += (b.xz - a.xz) * clamp((q.y - a.yw) / max(b.yw - a.yw, 1.0), 0.0, 1.0);
    }
    return smoothstep(0.0, 6.0, min(q.y - uFirme[0].w, min(q.x - borde.x, borde.y - q.x)));
  }`
