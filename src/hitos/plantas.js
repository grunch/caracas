/**
 * Las plantas y zonas de supresión de los hitos modelados a mano (src/hitos/datos), con su vida: las usa el modo a
 * pie para chocar con lo que se ve (src/a-pie.js, T33j.7b) y las puertas de las fases 4 a 7 de 1772
 * (tools/hitos-planta.mjs). Sin efectos.
 *
 * Se deriva de HITOS, no se enumera a mano (#459). Antes era una lista paralela de importaciones, y los pasos de
 * retiro usaban esa lista: un hito agregado a src/hitos/datos/index.js y olvidado acá no recortaba la manzana que
 * pisa, y la cuadra se quedaba encima del edificio. Nada avisaba, porque docs/manzanas-hitos.json también se
 * genera desde esta lista: el ausente era invisible para la medición de R13 que debía delatarlo.
 *
 * Quién entra lo decide tener planta, no estar en una lista: un hito sin `planta` ni `plantaPorEpoca` no produce
 * ninguna entrada, que es lo que deja fuera a los puentes y al hipódromo (construyen su geometría por otra vía) y
 * a las tres reservas de El Silencio, que solo llevan `suprime`.
 */
import { ShapeUtils, Vector2 } from 'three'
import { silencio, pixelSilencio } from './datos/el-silencio.js'
import { PLANTAS_SILENCIO } from './datos/el-silencio-plantas.js'
import { HITOS } from './datos/index.js'

// Triángulos de las crujías de planta baja: conservan los huecos reales y el
// retiro comercial de 2,6 m que deja las galerías abiertas al peatón.
const bloquesSilencio = silencio.filter(h => h.id.startsWith('silencio-bloque-')).map(h => ({
  ...h,
  planta: PLANTAS_SILENCIO[h.partes[0].id].comercio.flatMap(({ exterior, patios }) => {
    const puntos = [...exterior, ...patios.flat()]
    const vectores = ps => ps.map(([x,y]) => new Vector2(x,y))
    return ShapeUtils.triangulateShape(vectores(exterior), patios.map(vectores))
      .map(t => t.map(i => pixelSilencio(puntos[i])))
  }),
}))

/** Lo único que no se toma de HITOS tal cual: los bloques de El Silencio van con sus crujías, no con su contorno. */
const SUSTITUCIONES = new Map(bloquesSilencio.map(h => [h.id, h]))

export const hitosConPlanta = () => HITOS.map(h => SUSTITUCIONES.get(h.id) ?? h)
  .flatMap(h=>{
   const comun={id:h.id,nace:h.nace,muere:h.muere,suprime:h.suprime??[],transitable:h.transitable,patio:h.patio}
   // `choque`: lo que cierra el paso a pie, si no es la planta entera (una galería abierta: src/a-pie.js)
   const fijas=h.planta?.length?[{...comun,planta:h.planta,...(h.choque?{choque:h.choque}:{})}]:[]
   // una etapa puede traer su propio recinto (`suprime`): lo que el hito reserva mientras esa etapa está en pie
   const etapas=(h.plantaPorEpoca??[]).map(f=>({...comun,...(f.suprime?{suprime:f.suprime}:{}),nace:f.nace??h.nace,muere:f.muere??h.muere,planta:f.poligonos,...(f.choque?{choque:f.choque}:{})}))
   return [...fijas,...etapas]
  })

/**
 * Lo que choca a pie dentro de un hito que se camina (la estatua y los mesones de una plaza, `chocanPorEpoca`): planta
 * propia, que no se camina. No va en hitosConPlanta, que lee el pipeline de datos: no es recinto ni reserva nada.
 */
export const piezasQueChocan = () => HITOS.flatMap(h => (h.chocanPorEpoca ?? []).map(f => ({
  id: h.id, nace: f.nace ?? h.nace, muere: f.muere ?? h.muere, suprime: [], transitable: false, planta: f.poligonos,
})))

/** Las plantas que mira el modo a pie (src/a-pie.js, `rejillaDeCasas`): las de los hitos y las piezas que chocan. */
export const plantasParaCaminar = () => [...hitosConPlanta(), ...piezasQueChocan()]
