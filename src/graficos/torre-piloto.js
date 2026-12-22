import { crearComparacion, capasActivas } from './torre-estado.js'
import { trazarTorre } from './torre-trazado.js'
import { crearFachadas } from './torre-fachadas.js'
import { crearCalle } from './torre-suelo.js'
import { montarPanel } from './torre-panel.js'

export function crearPiloto({ coords, ciudad, liviano, pedirCuadro, modo, general = false, obtenerArboles }) {
  const { U } = ciudad
  const traza = trazarTorre(coords)
  const opciones = { coords, ciudad, U, liviano, pedirCuadro, general, traza, obtenerArboles }
  const fachadas = crearFachadas(opciones)
  const calle = crearCalle(opciones)
  // El reparto de sombras inspecciona los hijos directos de cada grupo de la escena.
  const grupos = [fachadas.grupo, calle.grupo]
  const comparacion = crearComparacion(modo)
  let panel, activas, listo = false, compartido = false

  function configurar(cambios) {
    comparacion.configurar(cambios)
    panel?.sincronizar(comparacion.estado)
    pedirCuadro(3)
  }

  return {
    grupos, configurar,
    usarDetalleGeneral() { compartido = true },
    get estado() { return comparacion.estado },
    get activas() { return activas },
    get sustituida() {
      return activas?.volumen && fachadas.grupo.children.some(m => m.visible) ? traza.id : null
    },
    abrir(lab) {
      panel ??= montarPanel(lab, configurar)
      panel.sincronizar(comparacion.estado)
    },
    agregar(paquete) {
      fachadas.agregar(paquete)
    },
    finalizar() {
      fachadas.finalizar()
      listo = true
      pedirCuadro(3)
    },
    actualizar(camera, sueloEn, estable) {
      if (!listo) return false
      const epoca = U.uEpocaA.value
      const color = U.uColor.value, hoy = U.uHoy.value
      activas = capasActivas(comparacion.estado, { epoca, color, hoy, estable })
      if (general && epoca>=2 && epoca<=6 && estable && color===1 && hoy===0) {
        activas.suelo = comparacion.estado.suelo && comparacion.estado.modo === 'experimental'
      }
      panel?.indicar(epoca, color, hoy, estable)
      const [x, z] = traza.centro
      const p = camera.position
      const distancia = Math.hypot(Math.max(0, Math.hypot(p.x - x, p.z - z) - traza.radio), p.y - sueloEn(x, z))
      const vista = { camera, sueloEn, epoca, distancia, ...activas }
      const cambioFachadas = fachadas.actualizar(compartido ? {...vista, volumen:false} : vista)
      const cambioCalle = calle.actualizar(vista)
      return cambioFachadas || cambioCalle
    },
    liberar() {
      listo = false
      activas = null
      panel?.quitar()
      fachadas.liberar()
      calle.liberar()
      for (const g of grupos) g.removeFromParent()
    },
  }
}
