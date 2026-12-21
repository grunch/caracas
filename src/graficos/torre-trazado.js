import { PILOTO_COLONIAL, extraerFrentes } from '../detalle-colonial-plan.js'
import { edificiosLaTorre } from '../hitos/datos/la-torre.js'

const torre = PILOTO_COLONIAL.find(m => m.id === 'U1772-0095')
const nombres = ['oeste', 'norte', 'este', 'sur']
const distancia = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1])
const proyectar = (p,a,eje) => (p[0]-a[0])*eje[0] + (p[1]-a[1])*eje[1]

/** El retiro del piloto y las plantas de los hitos usan los mismos píxeles que el plano. */
export function trazarTorre(coords) {
  const mundo = ([px,py]) => {
    const {x,z} = coords.aMundo(px,py)
    return [x,z]
  }
  const poligono = torre.poligono.map(mundo)
  const contornos = torre.contornos.map(c => ({ ...c, poligono: c.poligono.map(mundo) }))
  const centro = [0,1].map(i => poligono.reduce((n,p) => n+p[i],0)/poligono.length)
  const radio = Math.max(...poligono.map(p => distancia(p,centro)))
  const lados = contornos[0].poligono.map((a,i,planta) => {
    const b = planta[(i+1)%planta.length], largo = distancia(a,b)
    const eje = [(b[0]-a[0])/largo, (b[1]-a[1])/largo]
    return { nombre: nombres[i], a,b,eje,normal: [eje[1],-eje[0]], largo }
  })
  const reservas = edificiosLaTorre.map(h => ({ id:h.id, vida:[h.nace,h.muere], poligono:h.planta[0].map(mundo) }))
  return {id:torre.id, poligono,contornos,centro,radio,lados,reservas}
}

// Omitir tramos enteros evita partir un vano en el límite del hito.
function tocaReserva(f,lado,r) {
  if (r.poligono.every(p => proyectar(p,lado.a,lado.normal) < -.3)) return false
  const t = r.poligono.map(p => proyectar(p,f.origen,f.eje))
  return f.desde < Math.max(...t)+.3 && f.hasta > Math.min(...t)-.3
}

export function frentesTorre(paquete,traza) {
  const e = paquete.esfera
  if (e && distancia([e.centro[0],e.centro[2]],traza.centro) > traza.radio+e.radio+1) return []
  const salida = []
  for (const f of extraerFrentes(paquete,[traza])) {
    const lado = traza.lados.find(l => l.normal[0]*f.normal[0]+l.normal[1]*f.normal[1] > .99 && Math.abs(proyectar(f.origen,l.a,l.normal)) < 1.4)
    if (!lado) continue
    for (const epoca of [1,5]) {
      if (epoca < f.vida[0] || epoca >= f.vida[1]) continue
      if (traza.reservas.some(r => epoca >= r.vida[0] && (!r.vida[1] || epoca < r.vida[1]) && tocaReserva(f,lado,r))) continue
      salida.push({...f,lado:lado.nombre,vida:[epoca,epoca+1]})
    }
  }
  return salida
}
