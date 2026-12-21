import { elegirGraficos } from '../graficos.js'

// Los dos módulos son opcionales. Una descarga fallida no impide dibujar el mapa.
export function cargarCapas({ params, minimo, conTorre, conLaboratorio, coords, ciudad, liviano, porSoftware, pedirCuadro, obtenerArboles }) {
  const graficos = elegirGraficos(params, minimo)
  const conAcabados = !minimo && !conLaboratorio && (conTorre || graficos.modo === 'experimental')
  return Promise.all([
    graficos,
    graficos.detalleColonial ? import('../detalle-colonial.js')
      .then(m => m.crearDetalleColonial({ coords, U: ciudad.U, liviano: liviano || porSoftware }))
      .catch(error => { console.warn('Sin balcones coloniales', error); return null }) : null,
    conAcabados ? import('./torre-piloto.js')
      .then(m => m.crearPiloto({ coords, ciudad, liviano, pedirCuadro, modo: graficos.modo,
        general: !conTorre, obtenerArboles }))
      .catch(error => { console.warn('Sin acabados de La Torre', error); return null }) : null,
  ])
}
