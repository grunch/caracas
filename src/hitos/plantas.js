import {hijosDios} from './datos/hijos-dios.js'
import {rotundaYConcordia} from './datos/rotunda.js'
import {sanAgustin} from './datos/san-agustin.js'
import {metropolitano} from './datos/metropolitano.js'
/**
 * Las plantas y zonas de supresión de los hitos modelados a mano (src/hitos/datos), con su vida: las usa el modo a
 * pie para chocar con lo que se ve (src/a-pie.js, T33j.7b) y las puertas de las fases 4 a 7 de 1772
 * (tools/hitos-planta.mjs). Sin efectos.
 */
import { ShapeUtils, Vector2 } from 'three'
import { silencio, pixelSilencio } from './datos/el-silencio.js'
import { PLANTAS_SILENCIO } from './datos/el-silencio-plantas.js'
import { catedral } from './datos/catedral.js'
import { iglesias } from './datos/iglesias.js'
import {nuevoCirco} from './datos/nuevo-circo.js'
import { civiles } from './datos/civiles.js'
import { panteon } from './datos/panteon.js'
import { plazaBolivar } from './datos/plaza-bolivar.js'
import {cementerioSur} from './datos/cementerio-sur.js'
import { templosParroquiales } from './datos/templos-parroquiales.js'
import { candelaria } from './datos/candelaria.js'
import { laMerced } from './datos/la-merced.js'
import { sanPablo } from './datos/san-pablo.js'
import { conventoSanFrancisco } from './datos/convento-san-francisco.js'
import { palacioMunicipal } from './datos/palacio-municipal.js'
import { sanMauricio } from './datos/santa-capilla.js'
import { sanFelipeNeri } from './datos/san-felipe-neri.js'
import { temploMasonico } from './datos/templo-masonico.js'
import { sanJacintoYMercado } from './datos/san-jacinto.js'
import { casaNatal } from './datos/casa-natal.js'
import { sanCarlos } from './datos/san-carlos.js'
import { esquinaDeCarmelitas } from './datos/carmelitas.js'
import { teatroNacional } from './datos/teatro-nacional.js'
import { civiles1935 } from './datos/civiles-1935.js'
import { calvario } from './datos/calvario.js'
import { museos } from './datos/museos.js'
import { maternidadConcepcionPalacios } from './datos/maternidad.js'
import { quintaAnauco } from './datos/quinta-anauco.js'
import { hipodromo } from './datos/hipodromo.js'
import { parques } from './datos/parques.js'
import { plazasParaiso } from './datos/plaza-republica.js'
import { hotelMajestic } from './datos/majestic.js'
import { hotelAvila } from './datos/hotel-avila.js'
import { institutoAnatomico } from './datos/instituto-anatomico.js'
import { mercadoSanPablo } from './datos/mercado-san-pablo.js'
import { cuadraBolivar } from './datos/cuadra-bolivar.js'
import { escuelaMusica } from './datos/escuela-musica.js'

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

export const hitosConPlanta = () => [catedral, ...iglesias, ...civiles, panteon, plazaBolivar, ...bloquesSilencio, nuevoCirco, metropolitano, ...rotundaYConcordia, sanAgustin, hijosDios,cementerioSur, ...templosParroquiales, candelaria, laMerced, sanPablo, conventoSanFrancisco, palacioMunicipal, sanMauricio, ...sanJacintoYMercado, casaNatal, sanCarlos, ...esquinaDeCarmelitas, teatroNacional, ...civiles1935, ...calvario, ...museos, maternidadConcepcionPalacios, quintaAnauco, hipodromo, ...parques, hotelMajestic, hotelAvila, institutoAnatomico, mercadoSanPablo, cuadraBolivar, sanFelipeNeri, escuelaMusica, temploMasonico, ...plazasParaiso]
  .flatMap(h=>{
   const comun={id:h.id,nace:h.nace,muere:h.muere,suprime:h.suprime??[],transitable:h.transitable,patio:h.patio}
   const fijas=h.planta?.length?[{...comun,planta:h.planta}]:[]
   // una etapa puede traer su propio recinto (`suprime`): lo que el hito reserva mientras esa etapa está en pie
   const etapas=(h.plantaPorEpoca??[]).map(f=>({...comun,...(f.suprime?{suprime:f.suprime}:{}),nace:f.nace??h.nace,muere:f.muere??h.muere,planta:f.poligonos}))
   return [...fijas,...etapas]
  })
