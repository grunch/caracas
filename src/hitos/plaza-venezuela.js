import { CircleGeometry, CylinderGeometry, Float32BufferAttribute, LatheGeometry, QuadraticBezierCurve3, TubeGeometry, Vector2, Vector3 } from 'three'
import { barra, bulto, caja, tronco } from './piezas.js'
import { sobreElSuelo } from './objetos-plaza-mercado.js'

const piedra = 0xe2cdab
const espuma = 0xe9faf4

// Dos tazas circulares. Los chorros son fijos, sin otra pasada de dibujo.
function fuente(p) {
  // El muro baja dentro de la isla por el desnivel. El agua queda bajo el labio.
  const muro = new CylinderGeometry(5.15, 5.15, 1.5, 20, 1, true)
  p.geo(muro.translate(0, -.09, 0), { color: piedra })
  // Un anillo plano. RingGeometry sumaría su clase al JS que se baja al abrir; LatheGeometry ya está en él.
  const borde = new LatheGeometry([new Vector2(5.15, 0), new Vector2(4.76, 0)], 20)
  p.geo(borde.translate(0, .66, 0), { color: piedra })
  const interior = new CylinderGeometry(4.76, 4.76, .14, 20, 1, true).scale(-1, 1, 1)
  p.geo(interior.translate(0, .59, 0), { color: 0xbba887 })
  const agua = new CircleGeometry(4.76, 20).rotateX(-Math.PI / 2)
  p.geo(agua.translate(0, .52, 0), { color: 0x4a9fa6 })
  tronco(p.en(0, .52), { radio: .36, radioArriba: .09, alto: 3.3, color: espuma })
  const arco = new QuadraticBezierCurve3(
    new Vector3(0, 1.4, 0), new Vector3(1.8, 3.8, 0), new Vector3(3.6, .5, 0),
  )
  const chorro = new TubeGeometry(arco, 4, .075, 3)
  for (let i = 0; i < 4; i++) p.en(0, 0, 0, i * Math.PI / 2).geo(chorro, { color: espuma, flota: true })
}

// Grupo interpretativo sobre el dado central. No se conoce la disposición exacta.
function venado(p, astas) {
  const color = 0x534838
  const trazo = (a, b, radio, radioFin) => barra(p, a, b, { radio, radioFin, lados: 3, color })
  bulto(p, [0, 1, 0], [.79, .35, .27], { color, lados: 6 })
  trazo([.44, 1, 0], [.86, 1.79, 0], .26, .13)
  bulto(p, [.98, 1.78, 0], [.28, .16, .14], { color, lados: 5 })
  trazo([-.64, 1.09, 0], [-.88, 1.25, 0], .1, .03)
  for (const s of [-1, 1]) {
    for (const x of [-.46, .46]) {
      const rodilla = [x - .08, .52, s * .16]
      trazo([x, 1, s * .13], rodilla, .13, .058)
      trazo(rodilla, [x + s * .18, 0, s * .19], .058, .04)
    }
    trazo([.88, 1.83, 0], [.72, 2, s * .24], .085, .015)
    if (astas) {
      const punta = [.57, 2.2, s * .35]
      trazo([.89, 1.87, s * .07], punta, .051, .035)
      trazo(punta, [.65, 2.53, s * .42], .035, .01)
      trazo(punta, [.34, 2.42, s * .43], .035, .01)
      trazo([.75, 2.03, s * .21], [.89, 2.34, s * .27], .035, .01)
    }
  }
}

export function fuentesVenezuela(marco) {
  // La calzada sigue el suelo dibujado. El borde acompaña su pendiente,
  // mientras cada estanque y el pedestal conservan un plano horizontal.
  const p = sobreElSuelo(marco, 0, 0)
  function ovalo(rx, rz, alto, y, color) {
    const g = new CylinderGeometry(rx, rx, alto, 24).scale(1, 1, rz / rx)
    g.setAttribute('suelo', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1))
    p.geo(g.translate(0, y + alto / 2, 0), { color })
  }
  caja(p.en(0, .65), { ancho: 5, fondo: 4, alto: .27, color: piedra })
  caja(p.en(0, .92), { ancho: 4.3, fondo: 3.3, alto: 1.1, color: 0xa58c70 })
  caja(p.en(0, 2.02), { ancho: 4.6, fondo: 3.6, alto: .18, color: piedra })
  venado(p.en(.38, 2.2, .53, .17), true)
  venado(p.en(-.38, 2.2, -.53, Math.PI + .17), false)
  ovalo(16, 8, .55, 0, piedra)
  ovalo(15.6, 7.6, .1, .55, 0x7e904c)
  for (const x of [-9.8, 9.8]) fuente(sobreElSuelo(marco, x, 0).en(0, 1))
}
