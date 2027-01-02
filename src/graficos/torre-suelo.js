import { encuentro } from './superficies/encuentro.js'
import { Group, Mesh } from 'three'
import { geometriaHitos } from '../hitos/geometria.js'
import { APOYO, MAT, TONO_EMPEDRADO, lineal } from '../hitos/lienzo.js'
import { crearMaterialSombraHitos } from '../hitos/material.js'
import { materialDeDetalles } from '../detalle-colonial.js'
import { GLSL_EMPEDRADO } from './empedrado.js'
import { arbolesDePatio, copasDePatio } from './torre-ambiente.js'

// Sección desde la fachada hasta el empalme con el suelo de la ciudad. Cada punto fija
// avance, altura sobre el suelo y tono hasta el siguiente punto. Sólo el primer metro
// (retiro) tiene relieve de brocal. El último tramo se desvanece sobre la calle existente.
const tierra = [[0,.04,0xab8c63],[.14,.04,0xd2b583],[.91,.034,0xb39971],
  [1,.03,0xa88a60],[1.14,.026,0xc7aa7d],[1.9,.026]]
const acera = [[0,.14,0x90816e],[.09,.14,0xc9b99c],[.81,.13,0x776552],
  [.825,.13,0xddd0b5],[.976,.133,0xf0e5cb],[1,.108,0x90816b],
  [1,.028,0x605747],[1.12,.026,0x867e71],[1.9,.026]]

/** La bisectriz llega al mismo punto en ambos lados, incluso si la esquina no es recta. */
function inglete(a, b) {
  const k = 1 + a[0]*b[0] + a[1]*b[1]
  return [(a[0]+b[0])/k, (a[1]+b[1])/k]
}

// El Hotel Madrid llega hasta la calle en el extremo de dos lados. El borde debe acabar
// antes de su huella, incluso en el inglete exterior, con un metro para bajar el brocal.
function tramoLibre({ a, eje, normal, largo }, reservas) {
  let desde = 0, hasta = largo
  const proyectar = ([x,z], dir) => (x-a[0])*dir[0] + (z-a[1])*dir[1]
  for (const { poligono } of reservas) {
    if (poligono.every(p => proyectar(p, normal) < -.3)) continue
    const s = poligono.map(p => proyectar(p, eje))
    if (Math.min(...s) <= 0) desde = Math.max(desde, Math.max(...s) + 2)
    if (Math.max(...s) >= largo) hasta = Math.min(hasta, Math.min(...s) - 2)
  }
  return [desde, hasta]
}

export function sueloDeTorre({ lados, reservas }, epoca, general = false) {
  const perfil = epoca === 5 || (general && epoca >= 2) ? acera : tierra
  const activas = reservas.filter(({ vida: [n,m] }) => n <= epoca && (!m || epoca < m))
  const pasos = lados.map(l => Math.ceil(l.largo / .8))
  const n = pasos.reduce((s, p) => s+p+1, 0) * (perfil.length-1) * 2
  const posiciones = new Float32Array(n*3), normales = new Float32Array(n*3), colores = new Float32Array(n*3)
  const vidas = new Float32Array(n*2), uvs = new Float32Array(n*2)
  const hitos = new Float32Array(n*4), anclas = new Float32Array(n*4), indices = []
  const uniones = lados.map(({ normal }, i) => inglete(lados[(i+lados.length-1)%lados.length].normal, normal))
  let v = 0
  lados.forEach((lado, i) => {
    const { a, b, normal, largo } = lado
    const inicio = uniones[i], fin = uniones[(i+1)%lados.length]
    const [desde, hasta] = tramoLibre(lado, activas)
    for (let j = 0; j < perfil.length-1; j++) {
      const [d,y,color] = perfil[j], [d2,y2] = perfil[j+1]
      const dir = [(y-y2)*normal[0], d2-d, (y-y2)*normal[1]]
      const norma = Math.hypot(...dir), N = dir.map(k => k/norma)
      for (let k = 0; k <= pasos[i]; k++) {
        const s = desde + (hasta-desde)*k/pasos[i], t = s/largo
        const rampa = Math.min(1, general || desde ? s-desde : 1, general || hasta < largo ? hasta-s : 1)
        if (k) indices.push(v-2,v,v-1,v-1,v,v+1)
        for (const [r,h] of [perfil[j],perfil[j+1]]) {
          const x = (a[0]+r*inicio[0])*(1-t) + (b[0]+r*fin[0])*t
          const z = (a[1]+r*inicio[1])*(1-t) + (b[1]+r*fin[1])*t
          posiciones.set([x,.026 + (h-.026)*rampa,z],v*3)
          normales.set(N,v*3)
          colores.set(lineal(color),v*3)
          vidas.set([epoca,epoca+1],v*2)
          uvs.set([s,r],v*2)
          hitos.set([Math.hypot(x,z),0,MAT.LISO,APOYO.SUELO],v*4)
          anclas.set([x,z,x,z],v*4)
          v++
        }
      }
    }
  })
  return { posiciones, normales, colores, vidas, uvs, hitos, anclas, indices: new Uint32Array(indices) }
}

function materialDeCalle(U, epoca) {
  const m = materialDeDetalles(U)
  const borde = m.defines.DAMERO_PLAZA ? encuentro(epoca) : ''
  const juntas = epoca >= 2 ? `
    vec2 paso = fwidth(vUv);
    if (vUv.y < 1.001) {
      vec2 losa = vUv.y < 0.82 ? vec2(vUv.x / 0.72, (vUv.y - 0.09) / 0.36) : vec2(vUv.x / 1.14, 0.5);
      losa.x += 0.5 * mod(floor(losa.y), 2.0);
      vec2 borde = abs(fract(losa + 0.5) - 0.5);
      vec2 px = max(paso / vec2(0.72, 0.36), vec2(0.0001));
      vec2 junta = (1.0 - smoothstep(vec2(0.0), px + 0.024, borde)) * (1.0 - smoothstep(vec2(0.03), vec2(0.24), px));
      tono *= (0.88 + 0.21 * azar2(floor(losa))) * (1.0 - 0.42 * max(junta.x, junta.y));
    }` : ''
  // en 1772 la piedra de la calle llega hasta la pared: el retiro lleva las mismas piedras, en las mismas coordenadas
  if (epoca === 1) m.fragmentShader = m.fragmentShader.replace('void main() {', `${TONO_EMPEDRADO}\n${GLSL_EMPEDRADO}\nvoid main() {`)
  m.fragmentShader = m.fragmentShader.replace(/* glsl */ `vec3 tono = vColor;`, epoca === 1 ? `
    vec3 tono = guijarros(EMPEDRADO, vMundo.xz, length(fwidth(vMundo.xz)), 4.2 + max(0.0, 1.0 - vUv.y));
    tono *= mix(0.82, 1.0, smoothstep(0.0, 0.3, vUv.y));
    ${borde}
  ` : `
    vec3 tono = vColor;
    vec2 p = vMundo.xz;
    float grano = azar2(floor(p * 29.0)) - 0.5;
    float pixel = length(fwidth(p));
    tono *= 1.0 + 0.12 * (azar2(floor(p * 3.5)) - 0.5) * (1.0 - smoothstep(0.15, 0.35, pixel))
                + 0.28 * grano * (1.0 - smoothstep(0.02, 0.1, pixel));
    tono *= mix(0.70, 1.0, smoothstep(0.0, 0.34, vUv.y));
    ${juntas}
    ${borde}
  `).replace('#include <colorspace_fragment>', `
    gl_FragColor.a = 1.0 - smoothstep(1.18, 1.9, vUv.y);
    #include <colorspace_fragment>`)
  m.transparent = true
  m.forceSinglePass = true
  m.depthWrite = epoca !== 1 // a ras de la calle: sin escribir su profundidad, el contorno no le marca un filo
  return m
}

// La copa original usa la cota del árbol, incluso dentro de una terraza.
// En Vite se compactan también las comas del GLSL del material de hitos.
function materialDePatio(U) {
  const m = materialDeDetalles(U)
  m.vertexShader = m.vertexShader.replace(/* glsl */ `pisoDeHito(aAncla.xy, aAncla.zw, position.xz)`, 'sueloEn(aAncla.xy)')
  return m
}

export function crearCalle({ U, traza, liviano, general, obtenerArboles }) {
  const grupo = new Group()
  grupo.name = 'La Torre · calle y patios'
  let corte, piso, hojas, arboles, cerca = false

  function montar(datos, material, nombre, sombra) {
    const m = new Mesh(geometriaHitos(datos), material)
    m.name = nombre
    m.userData.categoria = sombra ? 'patios' : 'aceras'
    m.frustumCulled = false // desplazado en el vértice según la malla del suelo
    m.visible = false
    if (sombra) {
      m.castShadow = true
      m.customDepthMaterial = crearMaterialSombraHitos(material)
      m.customDepthMaterial.vertexShader = material.vertexShader
    }
    grupo.add(m)
    return m
  }
  function retirar(m) {
    if (!m) return
    m.removeFromParent()
    m.geometry.dispose()
    m.material.dispose()
    m.customDepthMaterial?.dispose()
  }
  function vaciar() {
    retirar(piso)
    retirar(hojas)
    piso = hojas = arboles = null
  }
  return {
    grupo,
    actualizar({ epoca, distancia, suelo, ambiente }) {
      const anterior = hojas?.visible ? hojas : null
      const alcance = liviano ? 170 : 260
      cerca = distancia <= alcance + (cerca ? 30 : 0)
      const activo = cerca && (general || epoca === 1 || epoca === 5)
      if (activo && (suelo || ambiente) && corte !== epoca) {
        vaciar()
        corte = epoca
      }
      if (activo && suelo && !piso) {
        piso = montar(sueloDeTorre(traza, epoca, general), materialDeCalle(U, epoca), 'La Torre · suelo', false)
      }
      // en la visita general los árboles de estos patios llevan el mismo detalle que los demás (src/graficos/vegetacion.js)
      if (activo && ambiente && !general) {
        const actuales = obtenerArboles?.()
        if (arboles !== actuales) {
          retirar(hojas)
          hojas = null
          arboles = actuales
          const patios = arbolesDePatio(arboles, traza, epoca)
          if (patios.length) hojas = montar(copasDePatio(patios, epoca, liviano), materialDePatio(U), 'La Torre · patios', true)
        }
      }
      if (piso) piso.visible = activo && suelo
      if (hojas) hojas.visible = activo && ambiente
      if (!cerca && (piso || hojas)) vaciar()
      return anterior !== (hojas?.visible ? hojas : null)
    },
    liberar() {
      vaciar()
      grupo.removeFromParent()
    },
  }
}
