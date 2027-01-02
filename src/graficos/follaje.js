/**
 * El árbol que se tiene al lado: tronco con raíces y horqueta, ramas que se afinan y ramilletes de hojas recortadas,
 * con huecos. Ocupa el mismo lugar que la copa de src/arboles.js y comparte su giro, su deformación, su suelo y sus
 * épocas; las masas de aquella se recogen cuando estas hojas ya brotaron (uOjoCerca, uAlcanceCerca), así que no hay
 * salto al acercarse. La forma es interpretativa y no nombra una especie.
 * Llega aparte, con src/graficos/bosque-cerca.js.
 */
import { BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, OneFactor, ShaderMaterial, Vector3, ZeroFactor } from 'three'
import { GLSL_SOMBRA } from '../shader/sombra.js'
import { BORDE_HOJAS, sorteo, texturaDeHojas, VARIEDADES } from './hojas.js'

export const PARTE = Object.freeze({ MADERA: 1, MATAS: 3, HOJAS: 4 })
/** Cuánto crece una pieza con la cercanía (cercaDe, 0…1) y cuánto puede demorarse un ramillete. */
export const BROTE = Object.freeze({ ritmo: 2.4, azar: 0.6 })
// las cuatro masas de la copa de src/arboles.js: radio, medio alto, altura, distancia al eje y rumbo
const MASAS = [[0.72, 0.65, 1.95, 0, 0], [0.56, 0.49, 1.44, 0.44, 0], [0.59, 0.6, 1.67, 0.41, 2.05], [0.52, 0.54, 1.54, 0.48, 4.28]]
  .map(([r, alto, y, lado, giro]) => ({ r, alto, centro: new Vector3(lado * Math.cos(giro), y, -lado * Math.sin(giro)) }))
const RAMILLETES = [110, 65, 70, 60] // por masa
const TAMAÑO = 0.2 // medio lado de un ramillete, en radios del árbol
const TOPE_Y = 2.72
const RAICES = [1, -0.55, 0.35, -0.9, 0.95, 0.1, -1, 0.7, -0.35, -0.8] // cuánto sobresale o se hunde el pie a cada lado

const en = (p, { centro, r, alto }) => Math.hypot((p.x - centro.x) / r, (p.y - centro.y) / alto, (p.z - centro.z) / r)

/** La geometría de un árbol, en radios: la comparten todos los que están cerca. */
export function copaDeHojas() {
  const azar = sorteo(1843)
  const pos = [], nor = [], parte = [], rama = [], uvs = [], indices = []
  const vertice = (p, n, tipo, centro, u, v) => {
    const largo = n.length() || 1
    pos.push(p.x, p.y, p.z); nor.push(n.x / largo, n.y / largo, n.z / largo)
    parte.push(tipo); rama.push(centro.x, centro.y, centro.z); uvs.push(u, v)
  }

  /** Un tramo de madera que pasa por `puntos` con esos `radios`. `raiz`: cuánto sobresalen las raíces en cada anillo. */
  function madera(puntos, radios, lados, raiz = []) {
    const inicio = parte.length, eje = new Vector3(), a = new Vector3(), b = new Vector3()
    puntos.forEach((p, k) => {
      eje.copy(puntos[Math.min(k + 1, puntos.length - 1)]).sub(puntos[Math.max(k - 1, 0)]).normalize()
      a.set(1, 0, 0).addScaledVector(eje, -eje.x).normalize(); b.crossVectors(eje, a)
      for (let i = 0; i < lados; i++) {
        const t = (i * 2 * Math.PI) / lados
        const n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t))
        const r = radios[k] * (1 + (raiz[k] ?? 0) * RAICES[i % RAICES.length])
        vertice(p.clone().addScaledVector(n, r), n, PARTE.MADERA, p, i / lados, p.y)
      }
    })
    for (let k = 0; k + 1 < puntos.length; k++) for (let i = 0; i < lados; i++) {
      const q = inicio + k * lados, j = (i + 1) % lados
      indices.push(q + i, q + lados + i, q + j, q + j, q + lados + i, q + lados + j)
    }
  }

  const V = (x, y, z) => new Vector3(x, y, z)
  const horqueta = V(0.03, 0.86, -0.02)
  madera([V(0, -0.34, 0), V(0.002, 0.05, 0), V(0.008, 0.16, 0), V(0.02, 0.48, -0.012), horqueta],
    [0.28, 0.126, 0.101, 0.088, 0.078], RAICES.length, [0.3, 0.2, 0.08, 0.03, 0])
  for (const [m, { centro, r, alto }] of MASAS.entries()) {
    const medio = horqueta.clone().lerp(centro, 0.52).add(V(0.05 * Math.sin(3 * m), -0.05, 0.05 * Math.cos(3 * m)))
    const nudo = centro.clone().add(V(0, -0.3 * alto, 0))
    madera([horqueta.clone().add(V(0, -0.07, 0)), medio, nudo], [0.064, 0.046, 0.032], 5)
    for (let k = 0; k < 3; k++) {
      const t = m + k * 2.094 + 0.5 * (azar() - 0.5)
      const punta = centro.clone().add(V(0.74 * r * Math.cos(t), (0.1 + 0.5 * azar()) * alto, 0.74 * r * Math.sin(t)))
      punta.multiply(V(...[Math.min(1, 0.9 / Math.hypot(punta.x, punta.z))].flatMap((f) => [f, 1, f])))
      madera([k % 2 ? nudo : medio, nudo.clone().lerp(punta, 0.5).add(V(0, 0.05, 0)), punta], [0.026, 0.017, 0.006], 3)
    }
  }

  // matas del pie, en láminas que se doblan (el shader decide qué árboles las llevan)
  for (let k = 0; k < 14; k++) {
    const t = k * 2.39996, largo = 0.17 + 0.17 * azar(), sube = 0.36 - 0.015 * k, ancho = 0.021 + 0.011 * azar()
    const [x, z] = [Math.cos(t), Math.sin(t)], inicio = parte.length, pie = V(0.1 * x, -0.02, 0.1 * z)
    for (const [d, y, w] of [[0, 0, 0.7], [0.45, 0.8, 1], [0.8, 1, 0.75], [1, 0.84, 0]]) for (const lado of [-1, 1]) {
      vertice(pie.clone().add(V(d * largo * x - lado * w * ancho * z, y * sube, d * largo * z + lado * w * ancho * x)),
        V(x * 0.5 - lado * z * 0.4, 0.9, z * 0.5 + lado * x * 0.4), PARTE.MATAS, pie, 0.5, 0.5)
    }
    for (const q of [0, 2, 4]) indices.push(inicio + q, inicio + q + 1, inicio + q + 2, inicio + q + 1, inicio + q + 3, inicio + q + 2)
  }

  const ejeU = V(0, 0, 0), ejeV = V(0, 0, 0), medioDeCopa = V(0, 1.75, 0), laminas = []
  function ramillete(centro, radial, masa) {
    const medio = TAMAÑO * (0.8 + 0.4 * azar())
    const llano = V(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(1.5).add(radial).add(V(0, 0.3, 0)).normalize()
    const giro = azar() * 6.2832
    ejeU.set(llano.z, 0, -llano.x)
    if (ejeU.lengthSq() < 1e-4) ejeU.set(1, 0, 0)
    ejeU.normalize(); ejeV.crossVectors(llano, ejeU)
    const [c, s] = [Math.cos(giro) * medio, Math.sin(giro) * medio]
    const u = ejeU.clone().multiplyScalar(c).addScaledVector(ejeV, s), v = ejeV.clone().multiplyScalar(c).addScaledVector(ejeU, -s)
    // que ninguna punta salga del radio del árbol ni pase de su cima
    const esquinas = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    const lejos = Math.max(...esquinas.map(([i, j]) => Math.hypot(centro.x + i * u.x + j * v.x, centro.z + i * u.z + j * v.z)))
    if (lejos > 0.995) { const f = 0.995 / lejos; for (const w of [centro, u, v]) { w.x *= f; w.z *= f } }
    const cima = centro.y + Math.abs(u.y) + Math.abs(v.y)
    if (cima > TOPE_Y) centro.y -= cima - TOPE_Y
    const inicio = parte.length
    for (const [i, j] of esquinas.map((e) => e.map((t) => t * BORDE_HOJAS))) {
      const p = centro.clone().addScaledVector(u, i).addScaledVector(v, j)
      const n = p.clone().sub(masa.centro).divide(V(masa.r, masa.alto, masa.r)).normalize().addScaledVector(llano, 0.4)
      vertice(p, n, PARTE.HOJAS, centro, (i + 1) / 2, (j + 1) / 2)
    }
    laminas.push({ lejos: centro.distanceTo(medioDeCopa), tris: [inicio, inicio + 1, inicio + 2, inicio, inicio + 2, inicio + 3] })
  }
  MASAS.forEach((masa, m) => {
    for (let k = 0; k < RAMILLETES[m]; k++) {
      let centro, radial
      for (let intento = 0; intento < 6; intento++) {
        const h = 1 - (2 * (k + azar())) / RAMILLETES[m], t = k * 2.39996 + 0.7 * azar() + intento
        const q = Math.sqrt(Math.max(0, 1 - h * h))
        radial = V(q * Math.cos(t), h, q * Math.sin(t))
        centro = radial.clone().multiply(V(masa.r, masa.alto, masa.r)).multiplyScalar(0.58 + 0.38 * Math.sqrt(azar())).add(masa.centro)
        if (MASAS.every((otra) => otra === masa || en(centro, otra) > 0.6)) break
      }
      ramillete(centro, radial, masa)
    }
  })
  ramillete(V(0, 2.56, 0), V(0, 1, 0), MASAS[0]) // donde se para la guacamaya
  // de afuera hacia adentro: las de adelante tapan a las demás antes de que se pinten
  for (const { tris } of laminas.sort((a, b) => b.lejos - a.lejos)) indices.push(...tris)

  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  g.setAttribute('aParte', new Float32BufferAttribute(parte, 1))
  g.setAttribute('aRama', new Float32BufferAttribute(rama, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  return g
}

/** Un trozo de shader sin importar los espacios: al construir, tools/rendimiento/glsl-min.mjs los quita. */
const sinEspacios = (trozo) => new RegExp(trozo.match(/\w+|[^\s\w]/g).map((t) => t.replace(/[^\w]/g, '\\$&')).join('\\s*'))

function cambiar(codigo, pares) {
  return pares.reduce((previo, [antes, despues]) => {
    const lugar = sinEspacios(antes)
    if (!lugar.test(previo)) throw new Error(`follaje: el shader de los árboles ya no tiene «${antes}»`)
    return previo.replace(lugar, () => despues)
  }, codigo)
}

// solEn también en el vértice: la copa tiene una docena de capas, y leer el mapa en cada píxel de cada una costaba más que
// el árbol entero de antes (el rayado en tinta, que mira el píxel, se queda en el fragmento)
const SOL_EN_EL_VERTICE = GLSL_SOMBRA.slice(0, GLSL_SOMBRA.indexOf('float rayadoSombra'))

/** El material de los árboles de src/arboles.js, con las hojas recortadas, el contraluz y la corteza. */
export function materialDeFollaje({ uniforms, vertexShader, fragmentShader }, tHojas) {
  return new ShaderMaterial({
    uniforms: { ...uniforms, tHojas: { value: tHojas } }, side: DoubleSide, defines: { FOLLAJE: '' },
    // la cobertura reparte las muestras del borde de cada hoja; el alfa del cuadro queda como estaba
    alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: cambiar(vertexShader, [
      ['void main() {', /* glsl */ `attribute vec3 aRama; varying vec2 vHoja; varying float vSol;
  ${SOL_EN_EL_VERTICE}
  void main() {`],
      ['p -= n * vCerca * (aParte < .5 ? .56 : .06);', /* glsl */ `// la madera y las matas crecen parejas desde su eje; las hojas, cada ramillete a su tiempo
    float brota = clamp(cerca * ${BROTE.ritmo} - (aParte > 3.5 ? ${BROTE.azar} * azar(aRama.x * 7. + aRama.z * 3. + s) : 0.), 0., 1.);
    p = aRama + (p - aRama) * brota;
    vHoja = vec2((uv.x + floor(azar(s * 2.7) * ${VARIEDADES}.)) / ${VARIEDADES}., uv.y);`],
      ['vParte = aParte;', /* glsl */ `vParte = aParte;
    // la copa no se tapa a sí misma con su sombra simple: se mira el mapa al salir de ella
    vSol = aParte > 3.5 ? solEn(vMundo + uSol * radio, uSol) : 1.;`],
    ]),
    fragmentShader: cambiar(fragmentShader, [
      ['void main() {', /* glsl */ `uniform sampler2D tHojas; varying vec2 vHoja; varying float vSol;
  void main() {
    vec4 lamina = texture2D(tHojas, vHoja);
    bool esHoja = vParte > 3.5;
    float cubre = 1.;
    // las derivadas, antes de descartar: después ya no valen en los píxeles vecinos, que son los del borde de la hoja
    vec2 alX = dFdx(vHoja), alY = dFdy(vHoja);
    // las dos mitades del limbo miran a lados distintos del nervio
    vec3 alLado = sign(alX.x * alY.y - alY.x * alX.y) * (dFdx(vMundo) * alY.y - dFdy(vMundo) * alX.y);
    if (esHoja) {
      cubre = clamp((lamina.a - .5) / max(fwidth(lamina.a), .004) + .5, 0., 1.);
      if (cubre < .02) discard;
    }`],
      ['float sol = solEn(vMundo, normalize(N + 1.5 * uSol));', /* glsl */ `if (esHoja) {
      N = normalize(N + alLado / max(length(alLado), 1e-12) * (lamina.b - .5) * .7 + (lamina.g - .5) * vec3(.5, .2, -.5));
    }
    float sol;
    if (esHoja) sol = vSol;
    else sol = solEn(vMundo, normalize(N + 1.5 * uSol));`],
      ['vec3 enColor = vParte == 1. ? madera : verde;', /* glsl */ `if (esHoja) {
      verde *= (.62 + .76 * lamina.r) * (.8 + .4 * lamina.g);
      verde = mix(verde, verde * vec3(1.28, 1.08, .62), .6 * smoothstep(.72, 1., lamina.g));
      // el sol que atraviesa el limbo, al mirar hacia él
      float contra = pow(max(0., dot(-V, uSol)), 1.5) * (.35 + .65 * smoothstep(-.5, .7, dot(N, uSol)));
      verde += sol * contra * vec3(.27, .33, .035) * (.55 + .9 * (1. - lamina.r));
    } else if (vParte == 1.) {
      // corteza: surcos a lo largo del tronco, que se juntan y se apartan, y se apagan antes de ser más finos que un píxel
      float cerca = 1. - smoothstep(.004, .02, distance(cameraPosition, vMundo) * uVista.y);
      float giro = atan(N.z, N.x), y = vMundo.y;
      float onda = 6. * giro + .9 * sin(1.3 * y + vSemilla) + .5 * sin(3.1 * y + 2. * giro);
      float surco = smoothstep(.02, .6, abs(sin(onda + .25 * sin(9. * y + 5. * giro))));
      float veta = sin(3. * onda + 1.4 * sin(5.3 * y - 3. * giro)) * sin(2.3 * y + 4. * giro + vSemilla);
      madera *= 1. + cerca * (.46 * surco - .36 + .13 * veta);
      madera *= 1. - vCerca * .38 * (1. - smoothstep(-.1, .5, vAltura));
    }
    vec3 enColor = vParte == 1. ? madera : verde;`],
      ['gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);', 'gl_FragColor = vec4(mix(enTinta, enColor, uColor), cubre);'],
    ]),
  })
}

let comun = null // la lámina y la malla, iguales para el bosque de siempre y el de 1946
/** Arma por trozos lo que comparten los bosques. Hay que esperarla antes de `crearFollaje`. */
export const prepararFollaje = () => (comun ??= texturaDeHojas().then((lamina) => ({ copa: copaDeHojas(), lamina })))

/** La malla instanciada, vacía, con lo que dio prepararFollaje: src/graficos/bosque-cerca.js le pone los árboles más cercanos. */
export function crearFollaje(original, limite, { copa, lamina }) {
  const geo = new BufferGeometry().setIndex(copa.index)
  for (const [nombre, atributo] of Object.entries(copa.attributes)) geo.setAttribute(nombre, atributo)
  geo.setAttribute('aArbol', new InstancedBufferAttribute(new Float32Array(limite * 4), 4))
  const malla = new InstancedMesh(geo, materialDeFollaje(original, lamina), limite)
  malla.name = 'follaje'
  malla.visible = malla.frustumCulled = false
  malla.count = 0
  return malla
}
