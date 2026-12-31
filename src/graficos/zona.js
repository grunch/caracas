import { crearVentanas, detectarMovimiento } from './automatico.js'
/**
 * El detalle por zona en la visita: el botón «Gráficos», el nivel que resulta y la Plaza Bolívar como primera zona.
 * Llega aparte, después de las casas; sin él la ciudad se ve con el detalle base. `?detalleZona=0` lo apaga entero
 * (usaDetalleDeZona, src/graficos.js).
 */
import { plazaBolivar } from '../hitos/datos/plaza-bolivar.js'
import { crearDetallePlaza } from './cambio-zona.js'
import { crearSelector } from './selector.js'

/** `lab`: window.lab, donde quedan a la vista el nivel, el selector y el estado de la plaza. */
export function crearZona({ U, coords, equipo, pedirCuadro, lab }) {
  const centro = coords.aMundo(plazaBolivar.x, plazaBolivar.y)
  const plaza = crearDetallePlaza({ uniforme: U.uDetalleZona, pedirCuadro, centro })
  const ventanas = crearVentanas()
  const seMueve = detectarMovimiento()
  lab.ventanasDetalle = ventanas.estado
  let nivel = 'bajo'
  lab.detallePlaza = () => ({ ...plaza.estado(), nivel: U.uDetalleZona.value, bytes: 0 })
  lab.selectorDetalle = crearSelector({
    equipo: { ...equipo, habilitado: 'alto', ahorrarDatos: navigator.connection?.saveData === true },
    alCambiar: (decision) => {
      lab.nivelDetalle = decision
      nivel = decision.efectivo
      pedirCuadro(3)
    },
  })
  return {
    medir(t, estado, camara) {
      return ventanas.cuadro(t, { ...estado, visible: !document.hidden, movimiento: seMueve(camara) })
    },
    /** Un cuadro del bucle. `suelo`: la altura del terreno en un punto. Devuelve true si cambió lo que tira sombra. */
    cuadro(visita, suelo, posicion, focal) {
      const antes = U.uDetalleZona.value > 0
      centro.y = suelo(centro.x, centro.z)
      plaza.cuadro({ ...visita, nivel }, posicion, focal)
      return antes !== (U.uDetalleZona.value > 0)
    },
  }
}
