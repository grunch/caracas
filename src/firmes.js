/**
 * De qué es el piso de la calle en cada época (#1003). En 1772, empedrado en la ciudad y tierra en los barrios de la
 * otra orilla: Oviedo y Baños (1723), Depons (1806) y Semple (1812) describen las calles empedradas, y a fines del
 * siglo XVIII las quebradas eran el límite entre la ciudad y sus arrabales (docs/suelo-1772.md). Que la piedra
 * acabe justo en ellas es una inferencia. Las filas siguen los cauces de tools/geo/referencias/1772-cauces.json
 * simplificados, en píxeles del plano de 1936: al oeste Padrones y Caroata, al este Catuche; al sur cierra el Guaire.
 */
export const CIUDAD_1772 = Object.freeze({
  norte: 5120, // donde los dos cauces se acercan: más arriba solo sale el camino de La Guaira
  oeste: [[7804, 5139], [8085, 5238], [8118, 5479], [8326, 5683], [8365, 5886], [8258, 6614], [8159, 6795], [8133, 7009],
    [7919, 7273], [7873, 7603], [8016, 7720], [8035, 7780], [7793, 8022], [7735, 8125], [7736, 8292], [7662, 8512],
    [7642, 8681], [7670, 9341], [7581, 9575]],
  este: [[8642, 5118], [8810, 5218], [8957, 5388], [9238, 5400], [9354, 5621], [9376, 5770], [9458, 5945], [9721, 6311],
    [9799, 6386], [10116, 6552], [10232, 6714], [10266, 7028], [10499, 7287], [10528, 7620], [10599, 7694], [10724, 7738],
    [10761, 7780], [10730, 8025], [10858, 8376], [10965, 8548], [10997, 8722], [10942, 9004], [10891, 9111], [10820, 9145]],
})

/** La x del borde a la altura y: de fila en fila, y quieta más allá de las puntas. */
export function bordeEn(borde, y) {
  return borde.slice(1).reduce((x, [bx, by], i) => {
    const [ax, ay] = borde[i]
    return x + (bx - ax) * Math.min(1, Math.max(0, (y - ay) / (by - ay)))
  }, borde[0][0])
}

/** Si el punto [x, y] del plano está en la ciudad de 1772, entre sus quebradas. */
export const entreQuebradas = ([x, y]) =>
  y > CIUDAD_1772.norte && x > bordeEn(CIUDAD_1772.oeste, y) && x < bordeEn(CIUDAD_1772.este, y)

/** bordeEn como una expresión de `y` en GLSL: una suma sin ramas ni arreglos, que en el móvil cuestan más. */
export const bordeGlsl = (borde) => borde.slice(1).reduce((suma, [bx, by], i) => {
  const [ax, ay] = borde[i]
  return `${suma}+(${bx - ax}.)*clamp((y-${ay}.)*${(1 / (by - ay)).toFixed(6)},0.,1.)`
}, `${borde[0][0]}.`)

// Testimonios próximos a cada corte. Ni el perímetro ni el reparto por calle están documentados.
export const FIRMES_CENTRO = [
  [1772, 'https://archive.org/download/historiadelacon00bagoog/historiadelacon00bagoog_djvu.txt'],
  [1843, 'https://archive.org/download/notesoncolombiat00bach/notesoncolombiat00bach_djvu.txt'],
  [1889, 'https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/caracas-en-1891/'],
].map(([anio, fuente]) => ({ anio, fuente, material: 'empedrado', limite: 'inferido' }))

/** El tono medio del empedrado (GLSL): canto del Ávila con el barro de sus juntas. */
export const TONO_EMPEDRADO = 'const vec3 EMPEDRADO = vec3(0.475, 0.44, 0.375);'
/**
 * empedradoEn(q, epoca): cuánto de la calzada es de piedra en el punto q (px del plano). EMPEDRADO es su tono medio, el
 * que queda de lejos; las piedras las dibuja de cerca src/graficos/empedrado.js alrededor de ese mismo tono.
 */
export const GLSL_FIRMES = /* glsl */ `
  ${TONO_EMPEDRADO}
  float empedrado = 0.0; // cuánto del punto es piedra; lo pone sueloColor
  const vec3 CEMENTO = vec3(0.59, 0.575, 0.525);
  float cemento = 0.0;
  float cascoEn(vec2 q) {
    float y = q.y;
    float oeste = ${bordeGlsl(CIUDAD_1772.oeste)};
    float este = ${bordeGlsl(CIUDAD_1772.este)};
    return smoothstep(0.0, 6.0, min(y - ${CIUDAD_1772.norte}.0, min(q.x - oeste, este - q.x)));
  }
  float empedradoEn(vec2 q, float epoca) {
    float historico = smoothstep(0.5, 0.75, epoca) * (1.0 - smoothstep(${FIRMES_CENTRO.length}.25, ${FIRMES_CENTRO.length}.5, epoca));
    if (historico <= 0.0) return 0.0;
    return historico * cascoEn(q);
  }`
