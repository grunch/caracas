/**
 * El cielo de Caracas, en los recorridos (a pie, en coche, en avión) y en el mapa: celeste arriba, aclarándose
 * hacia el horizonte como la bruma del valle (src/shader/acabado.js), con algunas nubes de buen tiempo y el sol de la
 * tarde, el mismo que tira las sombras (src/luz.js), suave: un disco sin destello que no encandila.
 *
 * En **tinta** (uColor = 0, el de la ciudad) el cielo es del papel: crema, con las nubes y el sol dibujados con
 * un trazo sepia en el borde; en **color**, el celeste. Pasa de uno a otro con la misma transición que la ciudad.
 *
 * Es una cúpula sin profundidad que se dibuja antes que todo y sigue a la cámara (solo gira con ella). En el
 * mapa la hoja no flota en el celeste: hacia abajo del horizonte está la mesa (src/mesa.js, `cieloSobreLaMesa`),
 * y al alejarse el cielo entero se funde con ella (`cuantoCielo`). Las cuentas están dos veces, en JS (para las pruebas)
 * y en GLSL, con los mismos números.
 *
 * Direcciones: vectores unitarios del mundo (x al este, y arriba, z al sur).
 */
import { Color, Mesh, ShaderMaterial, SphereGeometry, BackSide, Vector3 } from 'three'
import { vectorSol } from './luz.js'
import { COLOR_MESA } from './mesa.js'

/** Los colores van en sRGB (como se ven); el shader los recibe lineales. */
const EN_COLOR = Object.freeze({
  cenit: 0x226cdc, // el celeste de la eterna primavera
  horizonte: 0xaed3f2, // claro y un poco brumoso, como el valle a lo lejos
  sol: 0xfff7e6, // blanco tibio, sin pasar de 1: no encandila
  nube: 0xffffff,
  sombraNube: 0xc9d3de,
})
const EN_TINTA = Object.freeze({
  cenit: 0xeadcb9, // el papel de la hoja, un poco más tostado arriba
  horizonte: 0xf3e8cf,
  sol: 0xfffaee, // el disco, papel en blanco
  nube: 0xfaf5e8,
  sombraNube: 0xe8dcc0,
})
const TONOS = Object.freeze(Object.keys(EN_COLOR))

export const CIELO = Object.freeze({
  color: EN_COLOR,
  tinta: EN_TINTA,
  trazo: Object.freeze({ color: 0x5a4a3a, nube: 0.45, sol: 0.55 }), // el sepia de los bordes, solo en tinta
  curva: 3.2, // en tinta se conserva el papel del horizonte
  curvaColor: 6.8, // a pie el celeste se alcanza justo sobre los tejados
  disco: 0.75, // radio del disco del sol, en grados
  borde: 0.35, // lo que tarda en desvanecerse su borde, en grados
  halo: Object.freeze({ fuerza: 0.32, grados: 3.5 }), // la corona cercana, tenue
  resplandor: Object.freeze({ fuerza: 0.08, grados: 20 }), // el cielo que se aclara alrededor
  nubes: Object.freeze({ escala: 1.4, cobertura: 0.52, suavidad: 0.16, altura: 0.08, fundido: 0.18, fuerza: 0.92 }),
  mesa: Object.freeze({
    desde: 0.8, hasta: 1.3, // en lados de la hoja: donde empieza y termina el fundido al alejarse
    alta: -0.2, baja: -0.45, // en el mapa, seno de la elevación: hasta dónde llega la bruma y desde dónde es toda mesa
    cerca: 0.25, lejos: 0.45, // en lados de la hoja: hasta dónde la mesa se ve entera y desde dónde es bruma
  }),
})

const RAD = Math.PI / 180
const sujetar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const escalon = (a, b, x) => { const t = sujetar((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const mezclar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const lineal = (hex) => new Color(hex).toArray()
const fract = (x) => x - Math.floor(x)
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Cuánto sol hay a un ángulo del sol (por su coseno): 1 en el disco, una corona tenue y nada a lo lejos. */
export function brilloDelSol(coseno) {
  const grados = Math.acos(sujetar(coseno, -1, 1)) / RAD
  const disco = 1 - escalon(CIELO.disco, CIELO.disco + CIELO.borde, grados)
  const corona = CIELO.halo.fuerza * Math.exp(-grados / CIELO.halo.grados) + CIELO.resplandor.fuerza * Math.exp(-grados / CIELO.resplandor.grados)
  return Math.max(disco, corona)
}

/** El aro de tinta del sol (0…1), en el borde del disco: ni adentro ni a pocos grados. */
export function trazoDelSol(coseno) {
  const grados = Math.acos(sujetar(coseno, -1, 1)) / RAD
  const medio = CIELO.disco + CIELO.borde / 2
  return escalon(CIELO.disco - 0.2, medio, grados) * (1 - escalon(medio, CIELO.disco + CIELO.borde + 0.2, grados))
}

/** El trazo del borde de una nube (0…1), de su nubosidad: lleno a media nube, nada en el cielo limpio ni adentro. */
const trazoDeNube = (n) => escalon(0.3, 0.5, n) * (1 - escalon(0.5, 0.7, n))

// ruido de valor (espejo del GLSL): suave, de celdas de 1
const azar = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453)
function ruido(x, y) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)]
  const [fx, fy] = [x - ix, y - iy]
  const [ux, uy] = [fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)]
  const a = azar(ix, iy) + (azar(ix + 1, iy) - azar(ix, iy)) * ux
  const b = azar(ix, iy + 1) + (azar(ix + 1, iy + 1) - azar(ix, iy + 1)) * ux
  return a + (b - a) * uy
}
function capas(x0, y0) {
  let [x, y, suma, peso] = [x0, y0, 0, 0.5]
  for (let i = 0; i < 4; i++) {
    suma += peso * ruido(x, y)
    x = x * 2.03 + 17.1
    y = y * 2.03 + 9.2
    peso *= 0.5
  }
  return suma / 0.9375
}

/** Cuánta nube hay en una dirección (0…1): sobre un techo plano de nubes, nada bajo el horizonte. */
export function nubosidad([x, y, z]) {
  if (y <= 0) return 0
  const N = CIELO.nubes
  const k = N.escala / (y + N.altura)
  return escalon(N.cobertura, N.cobertura + N.suavidad, capas(x * k, z * k)) * escalon(0, N.fundido, y)
}

/** El color del cielo en una dirección (lineal, 0…1). `color`: 0 en tinta … 1 en color (el uColor de la ciudad). */
export function colorDelCielo(dir, { sol = vectorSol(), color = 1 } = {}) {
  const tono = (k) => mezclar(lineal(CIELO.tinta[k]), lineal(CIELO.color[k]), color)
  const arriba = sujetar(dir[1])
  const curva = CIELO.curva + color * (CIELO.curvaColor - CIELO.curva)
  const fondo = mezclar(tono('cenit'), tono('horizonte'), (1 - arriba) ** curva)
  const cos = punto(dir, sol)
  const conSol = mezclar(fondo, tono('sol'), brilloDelSol(cos))
  const nube = mezclar(tono('sombraNube'), tono('nube'), sujetar(0.55 + 0.45 * cos))
  const n = nubosidad(dir)
  const conNubes = mezclar(conSol, nube, CIELO.nubes.fuerza * n)
  const T = CIELO.trazo
  const trazo = (1 - color) * Math.max(T.nube * trazoDeNube(n), T.sol * trazoDelSol(cos))
  return mezclar(conNubes, lineal(T.color), trazo)
}

const f = (n) => n.toFixed(4)

const VERTICE = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    // solo el giro de la cámara: el cielo está siempre igual de lejos; z casi en el fondo (no se recorta)
    vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = vec4(p.xy, p.w * 0.9999, p.w);
  }`

const FRAGMENTO = /* glsl */ `
  uniform vec3 ${TONOS.flatMap((k) => [`uColor_${k}`, `uTinta_${k}`]).join(', ')}, uTrazo, uSol, uMesa;
  uniform float uColor, uCuanto, uConMesa, uAltura;
  varying vec3 vDir;

  float azar(vec2 p) { return fract(sin(p.x * 127.1 + p.y * 311.7) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(azar(i), azar(i + vec2(1.0, 0.0)), u.x), mix(azar(i + vec2(0.0, 1.0)), azar(i + 1.0), u.x), u.y);
  }
  float capas(vec2 p) {
    float suma = 0.0, peso = 0.5;
    for (int i = 0; i < 4; i++) { suma += peso * ruido(p); p = p * 2.03 + vec2(17.1, 9.2); peso *= 0.5; }
    return suma / 0.9375;
  }
  float nubosidad(vec3 d) {
    if (d.y <= 0.0) return 0.0;
    vec2 p = d.xz * (${f(CIELO.nubes.escala)} / (d.y + ${f(CIELO.nubes.altura)}));
    return smoothstep(${f(CIELO.nubes.cobertura)}, ${f(CIELO.nubes.cobertura + CIELO.nubes.suavidad)}, capas(p)) * smoothstep(0.0, ${f(CIELO.nubes.fundido)}, d.y);
  }
  float brilloDelSol(float coseno) {
    float grados = degrees(acos(clamp(coseno, -1.0, 1.0)));
    float disco = 1.0 - smoothstep(${f(CIELO.disco)}, ${f(CIELO.disco + CIELO.borde)}, grados);
    float corona = ${f(CIELO.halo.fuerza)} * exp(-grados / ${f(CIELO.halo.grados)}) + ${f(CIELO.resplandor.fuerza)} * exp(-grados / ${f(CIELO.resplandor.grados)});
    return max(disco, corona);
  }

  // espejo de cieloSobreLaMesa
  float cieloSobreLaMesa(float y) {
    if (y >= 0.0) return 1.0;
    float porAngulo = smoothstep(${f(CIELO.mesa.baja)}, ${f(CIELO.mesa.alta)}, y);
    return min(porAngulo, smoothstep(${f(CIELO.mesa.cerca)}, ${f(CIELO.mesa.lejos)}, uAltura / -y));
  }

  float trazoDelSol(float coseno) {
    float grados = degrees(acos(clamp(coseno, -1.0, 1.0)));
    float medio = ${f(CIELO.disco + CIELO.borde / 2)};
    return smoothstep(${f(CIELO.disco - 0.2)}, medio, grados) * (1.0 - smoothstep(medio, ${f(CIELO.disco + CIELO.borde + 0.2)}, grados));
  }
  float trazoDeNube(float n) { return smoothstep(0.3, 0.5, n) * (1.0 - smoothstep(0.5, 0.7, n)); }

  void main() {
    vec3 d = normalize(vDir);
    float cuanto = uCuanto * mix(1.0, cieloSobreLaMesa(d.y), uConMesa);
    if (cuanto <= 0.0) { // la mesa sola: sin nubes ni sol que calcular
      gl_FragColor = vec4(uMesa, 1.0);
      #include <colorspace_fragment>
      return;
    }
${TONOS.map((k) => `    vec3 ${k} = mix(uTinta_${k}, uColor_${k}, uColor);`).join('\n')}
    float curva = mix(${f(CIELO.curva)}, ${f(CIELO.curvaColor)}, uColor);
    vec3 c = mix(cenit, horizonte, pow(1.0 - clamp(d.y, 0.0, 1.0), curva));
    float cosSol = dot(d, uSol);
    c = mix(c, sol, brilloDelSol(cosSol));
    vec3 laNube = mix(sombraNube, nube, clamp(0.55 + 0.45 * cosSol, 0.0, 1.0));
    float n = nubosidad(d);
    c = mix(c, laNube, ${f(CIELO.nubes.fuerza)} * n);
    float trazo = (1.0 - uColor) * max(${f(CIELO.trazo.nube)} * trazoDeNube(n), ${f(CIELO.trazo.sol)} * trazoDelSol(cosSol));
    c = mix(c, uTrazo, trazo);
    gl_FragColor = vec4(mix(uMesa, c, cuanto), 1.0);
    #include <colorspace_fragment>
  }`

/**
 * La cúpula del cielo, oculta hasta el primer cuadro. `mostrar(cuanto)`: 1 el cielo entero, 0 la mesa sola (la
 * cúpula no se dibuja) y en medio, fundidos. `conMesa`: en el mapa, la mesa debajo del horizonte, vista desde
 * `altura` (la de la cámara sobre lo que mira, en lados de la hoja).
 * `U`: los uniforms de la ciudad; el cielo comparte su uColor (sin ellos, queda en color).
 */
export function crearCielo({ U = { uColor: { value: 1 } } } = {}) {
  const tonos = Object.fromEntries(TONOS.flatMap((k) => [
    [`uColor_${k}`, { value: new Color(CIELO.color[k]) }],
    [`uTinta_${k}`, { value: new Color(CIELO.tinta[k]) }],
  ]))
  const material = new ShaderMaterial({
    uniforms: {
      ...tonos,
      uTrazo: { value: new Color(CIELO.trazo.color) },
      uSol: { value: new Vector3(...vectorSol()) },
      uColor: U.uColor,
      uMesa: { value: new Color(COLOR_MESA) },
      uCuanto: { value: 1 },
      uConMesa: { value: 0 },
      uAltura: { value: 0 },
    },
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    side: BackSide,
    depthWrite: false,
    depthTest: false,
  })
  const malla = new Mesh(new SphereGeometry(1, 48, 24), material)
  malla.renderOrder = -1000
  malla.frustumCulled = false
  malla.visible = false
  malla.name = 'cielo'
  return {
    malla,
    mostrar(cuanto, { conMesa = false, altura = 0 } = {}) {
      malla.visible = cuanto > 0
      material.uniforms.uCuanto.value = cuanto
      material.uniforms.uConMesa.value = conMesa ? 1 : 0
      material.uniforms.uAltura.value = altura
    },
  }
}

/**
 * En el mapa, cuánto cielo hay en una dirección, por su `y` (el seno de la elevación): entero sobre el horizonte y
 * en su bruma, detrás de los cerros; hacia abajo, la mesa, para que junto al borde la hoja siga apoyada. Con la
 * cámara baja no basta el ángulo: la mesa que está cerca se ve aunque quede apenas bajo el horizonte. `altura`: la
 * de la cámara sobre lo que mira, en lados de la hoja (altura / -y es lo que recorre la mirada hasta la mesa).
 */
export function cieloSobreLaMesa(y, altura = Infinity) {
  if (y >= 0) return 1
  const { baja, alta, cerca, lejos } = CIELO.mesa
  return Math.min(escalon(baja, alta, y), escalon(cerca, lejos, altura / -y))
}

/**
 * Cuánto cielo toca (0…1): todo en un recorrido; en el mapa, según la distancia de la cámara (m) y el lado mayor
 * de la hoja (m). De cerca, entero; con la hoja entera a la vista, nada: queda apoyada en la mesa.
 */
export const cuantoCielo = ({ recorre, dist, lado }) =>
  (recorre ? 1 : 1 - escalon(CIELO.mesa.desde * lado, CIELO.mesa.hasta * lado, dist))
