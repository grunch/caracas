/** Siluetas estilizadas de la flota, en metros, con el frente hacia −Z. */
import {
  BoxGeometry, CylinderGeometry, Mesh, MeshPhongMaterial, SphereGeometry, TorusGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const esmalte = (color, brillo = 0x393532, dureza = 28) =>
  new MeshPhongMaterial({ color, specular: brillo, shininess: dureza })
const verde = esmalte(0x21504e)
const negro = esmalte(0x29262a)
const vidrio = esmalte(0x58717a, 0x737978, 45)
const goma = esmalte(0x211f1e, 0x080808)
const marfil = esmalte(0xffedc6)
const cromo = esmalte(0xc8c6ba, 0xffffff, 12)
const laton = esmalte(0xd49a49, 0xffdd97, 16)
const rojo = esmalte(0xcf2416)
rojo.emissive.setHex(0x690900)

export function armarVehiculo(grupo, vehiculo, profundidad) {
  const partes = new Map()
  // Aplicar las transformaciones al crear el vehículo permite dibujarlo en una llamada por material.
  function pieza(forma, material, x, y, z) {
    forma.translate(x, y, z)
    if (!partes.has(material)) partes.set(material, [])
    partes.get(material).push(forma.index ? forma.toNonIndexed() : forma)
  }
  function caja(m, x, y, z, a, h, l, radio = 0.015, inclinacion = 0) {
    const forma = Math.min(a, h, l) < 0.035
      ? new BoxGeometry(a, h, l)
      : new RoundedBoxGeometry(a, h, l, radio > 0.05 ? 3 : 1, radio)
    pieza(forma.rotateX(inclinacion), m, x, y, z)
  }
  function disco(m, x, y, z, radio, fondo, lateral = false) {
    const cilindro = new CylinderGeometry(radio, radio, fondo, 40)
    pieza(lateral ? cilindro.rotateZ(Math.PI / 2) : cilindro.rotateX(Math.PI / 2), m, x, y, z)
  }
  const piezas = { pieza, caja, disco }
  if (vehiculo.traccion === 'animal') armarDeTiro(vehiculo, piezas)
  else armarAuto(vehiculo, piezas)
  for (const [material, formas] of partes) {
    const malla = new Mesh(mergeGeometries(formas), material)
    malla.castShadow = true
    malla.customDepthMaterial = profundidad
    grupo.add(malla)
  }
}

function armarAuto({ id, ancho, largo }, { pieza, caja, disco }) {
  const antiguo = id === 'ford-t'
  const pintura = antiguo ? negro : verde
  const metal = antiguo ? laton : cromo
  function rueda(x, y, z, lado) {
    const lateral = lado !== 0
    const r = yRueda
    function aro(m, radio, tubo, salida) {
      const forma = new TorusGeometry(radio, tubo, 10, 48)
      if (lateral) forma.rotateY(Math.PI / 2)
      pieza(forma, m, x + lado * salida, y, z + (lateral ? 0 : salida))
    }
    function centro(m, radio, salida, fondo) {
      disco(m, x + lado * salida, y, z + (lateral ? 0 : salida), radio, fondo, lateral)
    }
    aro(goma, r - 0.095, 0.095, 0)
    if (!antiguo) aro(marfil, r - 0.124, 0.033, 0.062)
    aro(metal, r - 0.172, 0.017, 0.055)
    if (antiguo) {
      for (let i = 0; i < 6; i++) {
        const forma = new BoxGeometry(0.033, 2 * (r - 0.16), 0.04)
        forma.rotateZ(i * Math.PI / 6)
        if (lateral) forma.rotateY(Math.PI / 2)
        pieza(forma, metal, x, y, z)
      }
    } else centro(pintura, r - 0.16, 0, 0.12)
    centro(metal, antiguo ? 0.065 : 0.12, 0.064, 0.068)
    centro(negro, 0.039, 0.1, 0.012)
  }

  const yRueda = antiguo ? 0.42 : 0.38
  const eje = largo * 0.32
  const frente = -largo / 2 + 0.19
  const cola = largo / 2 - 0.35
  const cabina = antiguo ? 1.55 : 1.94
  const alto = antiguo ? 1.92 : 1.68
  const centro = antiguo ? 0.37 : 0.29
  const base = 1.08
  const curva = antiguo ? 0.045 : 0.18

  caja(goma, 0, 0.41, 0, 1.08, 0.19, largo - 0.54)
  caja(pintura, 0, 0.79, centro, 1.32, 0.67, (cola - centro) * 2, curva)
  caja(pintura, 0, 0.81, (frente + centro) / 2, 0.95, 0.62, centro - frente, curva)
  // La cabina del V8 se estrecha hacia el techo. Los pilares siguen el parabrisas y la luneta.
  const h = alto - base
  const retiro = antiguo ? 0 : 0.26
  const cristales = new RoundedBoxGeometry(1.24, h, cabina, 3, curva)
  const puntos = cristales.attributes.position
  for (let i = 0; i < puntos.count; i++) {
    puntos.setZ(i, puntos.getZ(i) * (1 - 2 * retiro * (puntos.getY(i) / h + 0.5) / cabina))
  }
  cristales.computeVertexNormals()
  pieza(cristales, vidrio, 0, base + h / 2, centro)
  caja(pintura, 0, alto, centro, 1.33, 0.16, cabina - 2 * retiro + 0.2, 0.078)
  caja(metal, 0, base, centro, 1.34, 0.04, cabina + 0.08, 0.02)
  const luneta = centro + cabina / 2
  const caida = -Math.atan2(retiro, h)
  caja(pintura, 0, base + 0.07, luneta - retiro * 0.07 / h, 1.21, 0.17, 0.081, 0.036, caida)
  caja(metal, 0, base + 0.15, luneta - retiro * 0.15 / h + 0.032, 1.09, 0.025, 0.025, 0, caida)
  if (!antiguo) {
    caja(pintura, 0, base + h / 2, luneta - retiro / 2, 0.05, Math.hypot(h, retiro), 0.045, 0.01, caida)
    caja(metal, 0, 1, cola - 0.013, 1.18, 0.031, 0.042)
  }
  for (const lado of [-1, 1]) {
    const x = lado * (ancho / 2 - 0.18)
    for (const extremo of [-1, 1]) {
      const z = extremo * eje
      rueda(x, yRueda, z, lado)
      // Guardabarros con sección ovalada sobre el neumático.
      const arco = new TorusGeometry(yRueda + 0.07, 0.059, 12, 32, Math.PI)
      arco.scale(1, 1, 3).rotateY(Math.PI / 2)
      pieza(arco, negro, x, yRueda, z)
      caja(pintura, lado * 0.569, base + h / 2, centro + extremo * (cabina - retiro - 0.15) / 2,
        0.14, Math.hypot(h, retiro), 0.18, 0.04, -extremo * Math.atan2(retiro, h))
    }
    caja(pintura, lado * 0.61, base + h / 2, centro, 0.05, h, 0.075)
    caja(goma, lado * 0.66, 0.82, centro, 0.012, 0.48, 0.012)
    caja(metal, lado * 0.36, 0.4, cola + 0.11, 0.06, 0.055, 0.36)
    caja(negro, x, 0.395, 0, 0.32, 0.08, 2 * eje - 2 * yRueda)
    caja(metal, lado * 0.676, 0.993, centro + 0.15, 0.045, 0.032, 0.16)
    for (let i = 0; i < 7; i++) caja(goma, lado * 0.475, 0.83, frente + 0.27 + i * 0.065, 0.016, 0.22, 0.024)
    disco(metal, lado * 0.584, 0.95, frente + 0.1, 0.145, 0.19)
    disco(marfil, lado * 0.584, 0.95, frente, 0.115, 0.025)
    disco(metal, lado * 0.532, 0.81, cola + 0.029, 0.092, 0.13)
    disco(rojo, lado * 0.532, 0.81, cola + 0.1, 0.074, 0.04)
  }
  caja(metal, 0, 0.78, frente, 0.69, 0.72, 0.12, 0.06)
  caja(goma, 0, 0.78, frente - 0.06, 0.6, 0.62, 0.04)
  for (let i = -5; i <= 5; i++) caja(metal, i * 0.05, 0.78, frente - 0.085, 0.012, 0.59, 0.015)
  for (const extremo of [-1, 1]) {
    const z = extremo * (largo / 2 - 0.065)
    caja(metal, 0, 0.4, z, ancho - 0.12, 0.092, 0.09, 0.042)
    for (const lado of [-1, 1]) caja(metal, lado * 0.48, 0.42, z, 0.055, 0.21, 0.12)
  }
  rueda(0, 0.825, cola + 0.104, 0)
}

const madera = esmalte(0xad6634, 0x151008)
const nogal = esmalte(0x693718, 0x100805)
const pelo = esmalte(0x905335, 0x17100c)

function armarDeTiro({ id, largo }, { pieza, caja, disco }) {
  const carreta = id === 'carreta'
  const fondo = largo / 2
  const lados = [-1, 1]
  const eje = fondo * 0.66
  function rueda(x, z, r) {
    pieza(new TorusGeometry(r - 0.04, 0.04, 8, 48).rotateY(Math.PI / 2), negro, x, r, z)
    pieza(new TorusGeometry(r - 0.085, 0.037, 8, 48).rotateY(Math.PI / 2), madera, x, r, z)
    for (let i = 0; i < 7; i++) {
      pieza(new BoxGeometry(0.046, 2 * (r - 0.08), 0.034).rotateX(i * Math.PI / 7), madera, x, r, z)
    }
    disco(nogal, x, r, z, 0.114, 0.16, true)
    disco(laton, x, r, z, 0.069, 0.19, true)
  }
  caja(nogal, 0, 0.63, eje, 1.58, 0.1, 0.11)
  caja(nogal, 0, 0.75, fondo / 2, 1.32, 0.14, fondo - 0.08)
  for (const lado of lados) {
    rueda(lado * 0.795, eje, 0.63)
    if (!carreta) rueda(lado * 0.795, 0.43, 0.43)
    caja(nogal, lado * 0.36, 0.7, -0.5, 0.064, 0.08, 1.86, 0.01, 0.2)
  }
  if (carreta) {
    for (let i = 0; i < 5; i++) {
      const y = 0.896 + i * 0.133
      const tabla = i % 2 ? madera : nogal
      caja(tabla, 0, y, fondo - 0.07, 1.25, 0.114, 0.063)
      for (const lado of lados) caja(tabla, lado * 0.605, y, fondo / 2, 0.052, 0.114, fondo - 0.19)
    }
    for (const lado of lados) {
      for (const z of [0.14, 0.95, 1.86]) caja(nogal, lado * 0.655, 1.15, z, 0.06, 0.88, 0.08)
      caja(negro, lado * 0.49, 1.12, 1.975, 0.068, 0.75, 0.031)
      for (const y of [0.9, 1.42]) disco(laton, lado * 0.49, y, 1.993, 0.022, 0.012)
    }
    caja(madera, 0, 1.11, 0.29, 1.19, 0.08, 0.38)
    caja(nogal, 0, 1.34, -1.22, 1.59, 0.095, 0.14)
  } else {
    caja(negro, 0, 1.12, 1.43, 1.31, 0.78, 1.92, 0.14)
    caja(vidrio, 0, 1.79, 1.47, 1.19, 0.67, 1.65, 0.09)
    caja(negro, 0, 2.15, 1.47, 1.38, 0.24, 1.91, 0.115)
    caja(laton, 0, 1.48, 1.47, 1.28, 0.046, 1.82)
    for (const lado of lados) {
      for (const z of [0.69, 1.47, 2.24]) caja(negro, lado * 0.57, 1.8, z, 0.11, 0.7, 0.135)
      caja(laton, lado * 0.62, 1.46, 2.36, 0.15, 0.29, 0.15)
      caja(marfil, lado * 0.62, 1.46, 2.36, 0.16, 0.19, 0.16)
    }
  }

  function ovalo(m, x, y, z, a, h, l, giro = 0) {
    pieza(new SphereGeometry(1, 16, 10).scale(a, h, l).rotateX(giro), m, x, y, z)
  }
  for (const x of carreta ? [-0.42, 0.42] : [0]) {
    const capa = carreta && x > 0 ? marfil : pelo
    const cabeza = carreta ? 1.42 : 1.73
    if (!carreta) ovalo(negro, x, 1.58, -1.16, 0.09, 0.45, 0.113, -0.52)
    ovalo(capa, x, 1.04, -0.83, 0.31, 0.39, 0.72)
    ovalo(capa, x, cabeza - 0.24, -1.34, 0.22, 0.55, 0.24, -0.48)
    ovalo(capa, x, cabeza, -1.61, 0.21, 0.24, 0.3, -0.48)
    ovalo(nogal, x, cabeza - 0.12, -1.83, 0.16, 0.129, 0.14)
    ovalo(negro, x, 0.94, -0.128, 0.055, 0.37, 0.062, -0.18)
    for (const lado of lados) {
      ovalo(capa, x + lado * 0.15, cabeza + 0.2, -1.53, 0.05, 0.115, 0.06)
      ovalo(negro, x + lado * 0.19, cabeza + 0.046, -1.66, 0.031, 0.034, 0.034)
      if (carreta) ovalo(marfil, x + lado * 0.25, cabeza + 0.14, -1.61, 0.14, 0.05, 0.05)
      for (const z of [-0.39, -1.22]) {
        const pata = x + lado * 0.165
        ovalo(capa, pata, 0.76, z, 0.126, 0.36, 0.133)
        pieza(new CylinderGeometry(0.087, 0.056, 0.49, 12), capa, pata, 0.33, z)
        caja(negro, pata, 0.06, z, 0.14, 0.12, 0.18, 0.04)
      }
    }
  }
}
