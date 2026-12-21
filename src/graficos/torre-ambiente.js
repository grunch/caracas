import { IcosahedronGeometry } from 'three'
import { crearLienzo } from '../hitos/lienzo.js'
import { barra } from '../hitos/piezas.js'
import { puntoEnPoligono } from '../hitos/suprimir.js'

// Distancia a segmentos y no sólo a sus extremos. La copa debe caber dentro de la manzana.
function roza([x, z], radio, poligono) {
  return poligono.some(([a,b], i) => {
    const [c,d] = poligono[(i+1) % poligono.length]
    const dx = c-a, dz = d-b
    const t = Math.min(1, Math.max(0, ((x-a)*dx + (z-b)*dz) / (dx*dx + dz*dz || 1)))
    return Math.hypot(x-a-t*dx, z-b-t*dz) <= radio
  })
}

/** Las dos mallas de cada grupo comparten instancias. Sólo leemos la cercana una vez. */
export function arbolesDePatio(arboles, traza, epoca) {
  const patios = []
  const reservas = traza.reservas.filter(({ vida: [n,m] }) => n <= epoca && (!m || epoca < m))
  for (const { nace, muere, silvestre, cerca, caja } of arboles?.userData.grupos ?? []) {
    if (silvestre || nace > epoca || (muere && epoca >= muere)) continue
    if (caja && traza.centro) {
      const [x,z] = traza.centro, r = traza.radio
      if (caja.x1 < x-r || caja.x0 > x+r || caja.z1 < z-r || caja.z0 > z+r) continue
    }
    const m = cerca.instanceMatrix.array
    for (let i = 0; i < cerca.count*16; i += 16) {
      // crearArboles usa una escala uniforme sin rotación y la posición en metros.
      const radio = m[i], x = m[i+12], z = m[i+14], p = [x,z]
      if (!puntoEnPoligono(p, traza.poligono) || roza(p, radio + 1, traza.poligono)) continue
      if (reservas.some(({ poligono }) => puntoEnPoligono(p, poligono) || roza(p, radio, poligono))) continue
      patios.push({ x, z, radio })
    }
  }
  return patios
}

/** Ramas y grupos de hojas en el radio del árbol existente de src/arboles.js, sin duplicar el pie. */
export function copasDePatio(patios, epoca, liviano) {
  const lienzo = crearLienzo()
  const tonos = [0x68823d, 0x536f31, 0x859644, 0x485d28, 0x78913d]
  for (const { x, z, radio } of patios) {
    const semilla = Math.abs(Math.round(x*17 + z*37))
    const p = lienzo.hito({ origen: { x, z }, nace: epoca, muere: epoca+1, semilla }).escalado(radio)
    const n = liviano ? 4 : 8
    for (let j = 0; j < n; j++) {
      const rama = p.en(0, 0, 0, semilla + j*2*Math.PI/n)
      const y = 1.49 + .3*Math.sin(semilla + j*2.4)
      if (!liviano && j%2 === 0) barra(rama, [0,.61,0], [.62,y,0], { radio: .064, radioFin: .026, color: 0x584329 })
      const g = new IcosahedronGeometry(1, liviano ? 0 : 1).scale(.32,.39,.35).translate(.64,y,0)
      rama.geo(g, { color: tonos[(semilla+j)%tonos.length], flota: true })
    }
  }
  return lienzo.datos()
}
