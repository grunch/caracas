import { coberturaEpocas, inicioDetalle, techoGradual } from './despliegue.js'
import { memoriaZona } from './memoria-zona.js'
import { crearVentanas, crearAutomatico, detectarMovimiento, techoAutomatico } from './automatico.js'
/**
 * El detalle por zona en la visita: el botón «Gráficos», el nivel que resulta y la Plaza Bolívar como primera zona.
 * Llega aparte, después de las casas; sin él la ciudad se ve con el detalle base. `?detalleZona=0` lo apaga entero
 * (usaDetalleDeZona, src/graficos.js).
 */
import { plazaBolivar } from '../hitos/datos/plaza-bolivar.js'
import { crearDetallePlaza } from './cambio-zona.js'
import { crearSelector } from './selector.js'

/** `lab`: window.lab, donde quedan a la vista el nivel, el selector y el estado de la plaza. */
export function crearZona({ U, coords, equipo, pedirCuadro, lab, despliegue }) {
  const { modo, validado } = despliegue ?? { modo: 'manual', validado: false }
  const ampliar = coberturaEpocas(equipo.params, validado)
  let cargaEsperas
  const centro = coords.aMundo(plazaBolivar.x, plazaBolivar.y)
  const plaza = crearDetallePlaza({ uniforme: U.uDetalleZona, pedirCuadro, centro })
  const auto = crearAutomatico()
  const ventanas = crearVentanas(auto.limpiar)
  const seMueve = detectarMovimiento()
  let cerca = false
  lab.automaticoDetalle = auto.estado
  lab.ventanasDetalle = ventanas.estado
  let ahorro = navigator.connection?.saveData === true
  let nivel = 'bajo'
  lab.detallePlaza = () => ({ ...plaza.estado(), nivel: U.uDetalleZona.value, ...memoriaZona(lab.detalleColonial?.grupo) })
  lab.selectorDetalle = crearSelector({
    despliegue: modo === 'gradual' && !validado ? 'manual' : modo,
    equipo: { ...equipo, recomendado: inicioDetalle(modo), habilitado: 'alto', ahorrarDatos: navigator.connection?.saveData === true },
    alCambiar: (decision) => {
      if (lab.nivelDetalle?.preferencia !== decision.preferencia) {
        auto.reiniciar(decision.efectivo)
        ventanas.reiniciar()
      }
      lab.nivelDetalle = decision
      nivel = decision.efectivo
      pedirCuadro(3)
    },
  })
  navigator.connection?.addEventListener?.('change', () => {
    const ahorrarDatos = navigator.connection.saveData === true
    if (ahorrarDatos === ahorro) return
    ahorro = ahorrarDatos
    auto.reiniciar()
    ventanas.reiniciar()
    lab.selectorDetalle.actualizar({ ahorrarDatos, recomendado: 'bajo', motivoAutomatico: '' })
  })
  return {
    medir(t, estado, camara) {
      const muestra = ventanas.cuadro(t, { ...estado, visible: !document.hidden,
        movimiento: seMueve(camara) && cerca })
      const d = lab.nivelDetalle
      if (modo === 'manual' || !muestra || d.preferencia !== 'auto') return
      const techo = modo === 'gradual'
        ? techoGradual({ memoria: equipo.memoria, techo: d.techo, ahorro, validado })
        : techoAutomatico(d, ahorro)
      const recomendado = auto.medir(muestra, t, { techo })
      if (recomendado !== nivel) lab.selectorDetalle.actualizar({ recomendado,
        motivoAutomatico: recomendado === d.techo ? '' : 'Ajuste por fluidez' })
    },
    /** Un cuadro del bucle. `suelo`: la altura del terreno en un punto. Devuelve true si cambió lo que tira sombra. */
    cuadro(visita, suelo, posicion, focal) {
      if(U.uPaseo)U.uPaseo.value=Number(nivel==='alto' && !visita.hoy)
      const antes = U.uDetalleZona.value > 0
      if (ampliar) {
        centro.x = posicion.x
        centro.z = posicion.z
        if (antes && visita.epoca >= 3 && !cargaEsperas && !visita.desactivar.includes('personas')) {
          cargaEsperas = import('./personas/espera.js').then(({ crearEsperas }) => {
            U.esperas = crearEsperas(coords)
            pedirCuadro(2)
          }).catch(e => console.warn('Se conserva el paseo sin esperas',e))
        }
        if (U.esperas) {
          U.esperas.trenes = lab.trenes
          U.esperas.tranvias = lab.tranvias
        }
      }
      centro.y = suelo(centro.x, centro.z)
      cerca = plaza.cuadro({ ...visita, nivel }, posicion, focal)
      U.rebote?.cuadro(visita,U.uDetalleZona.value>1.5 && Math.hypot(posicion.x,posicion.z)<100)
      return antes !== (U.uDetalleZona.value > 0)
    },
  }
}
