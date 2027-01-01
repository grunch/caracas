import { accesos1843 } from './candelaria-1843.js'
import { edificiosLaTorre } from './la-torre.js'
import { casaVinculo } from './casa-vinculo.js'
import { corredores } from "./corredores.js"
import { temploVega } from './templo-vega.js'
import { granHotel } from './gran-hotel.js'
import { edificio as waldorf } from './waldorf.js'
import { edificio as puenteAnaucoResidencial } from './puente-anauco-residencial.js'
import { amparito } from './granja-amparito.js'
import { edificio as edificioVeroes } from './edificio-veroes.js'
import { casaPrimerasLetras } from './casas-primeras-letras.js'
import { casaHaciendaLaVega } from './casa-hacienda-la-vega.js'
import { sedes } from './sedes.js'
import { plazaVenezuela } from './plaza-venezuela.js'
import { surCuatro } from './sur-cuatro.js'
import { clubParaiso } from './club-paraiso.js'
import { yerbera } from './yerbera.js'
import { hijosDios } from './hijos-dios.js'
import { rotundaYConcordia } from './rotunda.js'
import { sanAgustin } from './san-agustin.js'
import { metropolitano } from './metropolitano.js'
import { cementerioSur } from './cementerio-sur.js'
import { poligonosConVida } from './fases-geometricas.js'
import { plazaBolivar } from './plaza-bolivar.js'
import { catedral } from './catedral.js'
import { iglesias } from './iglesias.js'
import { panteon } from './panteon.js'
import { silencio } from './el-silencio.js'
import { nuevoCirco } from './nuevo-circo.js'
import { civiles } from './civiles.js'
import { industria } from './industria.js'
import { puentesGuaire } from './puentes-guaire.js'
import { templosParroquiales } from './templos-parroquiales.js'
import { candelaria } from './candelaria.js'
import { laMerced } from './la-merced.js'
import { sanPablo } from './san-pablo.js'
import { conventoSanFrancisco } from './convento-san-francisco.js'
import { palacioMunicipal } from './palacio-municipal.js'
import { sanMauricio } from './santa-capilla.js'
import { sanJacintoYMercado } from './san-jacinto.js'
import { casaNatal } from './casa-natal.js'
import { sanCarlos } from './san-carlos.js'
import { esquinaDeCarmelitas } from './carmelitas.js'
import { teatroNacional } from './teatro-nacional.js'
import { civiles1935 } from './civiles-1935.js'
import { calvario } from './calvario.js'
import { museos } from './museos.js'
import { maternidadConcepcionPalacios } from './maternidad.js'
import { quintaAnauco } from './quinta-anauco.js'
import { hipodromo } from './hipodromo.js'
import { parques, parquesTrazados } from './parques.js'
import { plazasParaiso } from './plaza-republica.js'
import { hotelMajestic } from './majestic.js'
import { hotelAvila } from './hotel-avila.js'
import { institutoAnatomico } from './instituto-anatomico.js'
import { mercadoSanPablo } from './mercado-san-pablo.js'
import { cuadraBolivar } from './cuadra-bolivar.js'
import { sanFelipeNeri } from './san-felipe-neri.js'
import { escuelaMusica } from './escuela-musica.js'
import { temploMasonico } from './templo-masonico.js'
import { corazonDeJesus } from './corazon-de-jesus.js'
import { lourdesSanMartin } from './lourdes-san-martin.js'
import { plazasHistoricas } from './plazas-historicas.js'
import { mariaAuxiliadora } from './maria-auxiliadora.js'
import { sanJoseDelAvila } from './san-jose-del-avila.js'
import { plazasCentro } from './plazas-centro.js'
import { EDUCACION } from './educacion.js'
import { casas } from './casas.js'
import { plazasEstatuas } from './plazas-estatuas.js'
import { asistencia } from './asistencia.js'
import { conjuntos } from './conjuntos.js'
import { ocio1889 } from './ocio-1889.js'
import { teatros1911 } from './teatros-1911.js'
import { calvarioPaseo } from './calvario-paseo.js'
import { plazaVenezolano } from './plaza-venezolano.js'
import { museoPajaritos } from './museo-pajaritos.js'
import { religiosos } from './religiosos.js'
import { ferrocarriles } from './ferrocarriles.js'
import { tranvias } from './tranvias.js'
import { lineas as lineasFerrocarril } from './ferrocarriles-lineas.js'
import { tranvias1889 } from './tranvias-1889.js'
import { tranviaLaPastora } from './tranvia-la-pastora.js'
import { tranviasDCN } from './tranvias-dcn.js'
import { tendidoTranvia } from './tendido-tranvia.js'
import { caminos } from './caminos-1889.js'
import { caminosDe1843 } from './caminos-1843.js'
import { CEMENTERIOS_EXTRANJEROS } from './cementerios-extranjeros.js'
import { estaciones } from './estaciones.js'
import { gasometro } from './gasometro.js'
import { plazaLaSabana } from './la-sabana.js'
import { plazuelasTemplos } from './plazuelas-templos.js'
import { cocherasTranvia } from './cocheras-tranvia.js'
import { oficinaLuzElectrica } from './luz-electrica.js'
import { elCuno } from './el-cuno.js'
import { hacienda } from './hacienda.js'
import { estanques } from './estanque-calvario.js'
import { escuelaPolitecnica } from './escuela-politecnica.js'
import { mercadoGanados } from './mercado-ganados.js'
import { quintaGuzman } from './quinta-guzman.js'

/** Datos de hitos sin los constructores de geometría; lo usa el hilo principal para áreas y marcas. */
export const HITOS = Object.freeze([
  plazaBolivar, catedral, ...iglesias, panteon, ...civiles, ...silencio, nuevoCirco,
  metropolitano, ...rotundaYConcordia, sanAgustin, hijosDios, cementerioSur, ...industria, ...puentesGuaire,
  ...templosParroquiales, candelaria, laMerced, sanPablo, // al final: cada hito lleva de semilla su lugar en la lista
  conventoSanFrancisco,
  palacioMunicipal,
  sanMauricio, // #253: la antecesora de la Santa Capilla, de 1772 a 1889
  ...sanJacintoYMercado,
  casaNatal,
  sanCarlos,
  ...esquinaDeCarmelitas, // #255: el convento (1772 y 1843) y Correos (desde 1936)
  teatroNacional, // #256: desde 1911
  ...civiles1935, // #260: la Gobernación y Fomento, desde 1936
  ...calvario, // #251: la capilla de Lourdes desde 1889 y el Arco de la Federación desde 1911
  ...museos, // #261: Bellas Artes desde 1936 y el Museo de Ciencias desde 1946
  maternidadConcepcionPalacios, // #263: el cuerpo original de 1938, en 1946
  quintaAnauco, // #262: la casa de hacienda de 1797, desde 1843
  hipodromo, // #266: la pista del hipódromo de El Paraíso, por plano, desde 1911
  ...parques, // #265: el Parque Carabobo como suelo propio desde 1889
  hotelMajestic, // #103: el hotel de 1930 frente al Teatro Municipal, en 1936 y 1946
  hotelAvila, // #372: el Hotel Ávila de San Bernardino, en 1946
  institutoAnatomico, // #354: la escuela de medicina junto al Hospital Vargas, desde 1911
  mercadoSanPablo, // #364: el mercado de la actual plaza Miranda, solo en 1889
  cuadraBolivar, // #369: la casa de campo de la familia Bolívar junto al Guaire, desde 1843
  sanFelipeNeri, // #335: el oratorio que estuvo en 1772 y 1843 donde después se levantó Santa Teresa
  escuelaMusica, // #267: la sede de la Academia Nacional de Bellas Artes, junto a la Santa Capilla, desde 1936
  temploMasonico, // #336: el Gran Templo Masónico de Jesuitas a Maturín, desde 1889
  corazonDeJesus, // #337: la capilla de 1892 y el templo de tres naves de 1918-1923, desde 1889
  lourdesSanMartin, // #341: la capilla de Palo Grande frente a la plaza Italia, en 1936 y 1946
  mariaAuxiliadora, // #338: María Auxiliadora de los salesianos, en Sarría: el bloque de 1911 y la cruz de 1936
  sanJoseDelAvila, // #343: el Santuario de San José del Ávila: la iglesia de 1936 y el templo de 1945
  ...asistencia, // #348, #349, #353, #355: Beneficencia, Huérfanos, Asilo de Mendigos de Cotiza y Psiquiátrico
  ...conjuntos, // #344, #345, #347: la Academia Militar (1911), el Seminario de Sabana del Blanco (1936) y el Cuartel de Bomberos (1946)
  ...EDUCACION, // #356, #360, #375: el Colegio San José de Tarbes (1911), el Liceo Fermín Toro y el Palacio de Educación (1946)
  ...casas, // #371, #385: la Villa Santa Inés de Caño Amarillo (1889) y la Casona Anauco Arriba de San Bernardino (1843)
  museoPajaritos, // #368: la sede del Museo Boliviano de Villanueva en Pajaritos, en 1946
  ...religiosos, // #333, #334, #339: el Convento de Dominicas (1843), la Casona de San Lázaro (1843) y el Santuario Expiatorio (1946)
  ...lineasFerrocarril, // #273: las vías de ferrocarril fuera de los patios en 1936 (Catia, El Calvario, Sabana Grande), solo suelo
  hacienda, // #565, #566: el Ministerio de Hacienda de Carmelitas (1889–1946) como volumen genérico, con la planta del plano de 1936
  // al final, para no correr la semilla de los de arriba (la semilla es el lugar en esta lista)
  ...plazasParaiso, // #396: la Plaza La República de El Paraíso como suelo propio desde 1911
  ...plazasHistoricas, // #386–#388: las plazas del Panteón (1889), La Pastora (1889) y La Candelaria (1772) como suelo propio
  ...plazasCentro, // #389–#391: las plazas de Capuchinos (1843), Washington (1889) y Falcón (1889) como suelo propio
  ...plazasEstatuas, // #392–#394: las plazas Aclamación (1889), Guzmán Blanco (1889–1911), Macuro y España (1911) como suelo propio
  ...ocio1889, // #365, #366: la huella del Hipódromo y del Circo de Puente Nuevo, solo en 1889
  ...calvarioPaseo, // #436: el paseo de El Calvario del plano de 1889 (caminos, jardines y escalinata), solo suelo
  plazaVenezolano, // #245: la plaza de San Jacinto / El Venezolano como suelo propio, en las seis épocas
  ...parquesTrazados, // #265, #266: los caminos de Los Caobos (1936) y las plazas de La India en El Paraíso (pedestal desde 1911)
  ...ferrocarriles, // #273: las vías de los patios de Caño Amarillo (1889), el Central (1889) y Palo Grande (1911), solo suelo
  ...tranvias, // #274: las líneas de tranvía eléctrico del plano de 1911, como suelo, solo en 1911
  tranvias1889, // #274: las líneas de tranvía de caballos del plano de 1889 (trazo y punto negro), como suelo, solo en 1889
  tranviaLaPastora, // #274: el tranvía de La Pastora de Cilento por las esquinas del DCN, como suelo, en 1936 y 1946
  tranviasDCN, // #274: avenidas Norte y Sur y ramales de la plaza Bolívar
  ...corredores,
  ...caminos, // #270: los caminos de salida que el plano de 1889 dibuja fuera de la ciudad (La Guaira y Petare), como suelo
  ...CEMENTERIOS_EXTRANJEROS, // #568: los cementerios Británico (1843–1911) y Alemán (1889–1936) de Quinta Crespo
  ...estaciones, // #563, #564: los edificios de pasajeros de las estaciones de ferrocarril, por plano
  gasometro, // #567: el gasómetro de la Compañía del Gas, entre el Hoyo y Castán, solo en 1889
  ...plazuelasTemplos, // #569: las plazuelas de Altagracia y Santa Rosalía como suelo propio desde 1911
  ...teatros1911, // #571: la huella del Circo Teatro Olimpia del plano de 1911, sin techo, solo en 1911
  ...cocherasTranvia, // #570: Tranvías Bolívar (n.º 40 de 1889) y la cochera de los Tranvías Eléctricos de la avenida Este (1911)
  oficinaLuzElectrica, // #602: la Oficina de la Luz Eléctrica (n.º 49 de Razetti) entre el Hoyo y Castán, solo en 1911
  ...elCuno, // #604: El Cuño frente a Caja de Agua, la Casa de Moneda (1889) y el Cuartel del Cuño (1911)
  ...estanques, // #596: el estanque del acueducto de Macarao en El Calvario, como agua a ras, con el contorno de cada plano desde 1889
  escuelaPolitecnica, // #597: la Escuela Politécnica (n.º 44 de Mestre) en la esquina de El Mamey, solo en 1889
  mercadoGanados, // #598: el Mercado de Ganados (n.º 33 de Mestre) en San Martín, como suelo, solo en 1889
  quintaGuzman, // #603: la Quinta Guzmán (rótulo de Mestre) junto al Cuartel San Carlos, solo en 1889
  yerbera, // #640: béisbol en San Agustín, 1936 y 1946
  ...surCuatro, // #660: las dos salas y la Casa n.º 22
  clubParaiso, // #634: sede de Los Samanes
  plazaVenezuela,
  plazaLaSabana, // #681: jardín de 1889 y claro de 1911
  ...sedes,
  temploVega,
  granHotel,
  waldorf,
  puenteAnaucoResidencial,
  amparito,
  edificioVeroes,
  casaPrimerasLetras,
  casaHaciendaLaVega,
  ...edificiosLaTorre,
  ...accesos1843,
  ...caminosDe1843, // #270: el camino de Catia que el plano de 1843 dibuja fuera de la ciudad (el signo ȝ̃ y su punteado), como suelo; al final, para no correr semillas
  casaVinculo, // #1055: la Casa del Vínculo de Las Gradillas desde 1911; al final, para no correr semillas
  ...tendidoTranvia, // #274: postes y catenaria del tranvía donde los muestran las postales; al final, para no correr semillas
])

/** Campos geométricos que consume el worker, sin fichas y huellas de colisión. */
export const HITOS_GEOMETRIA = Object.freeze(HITOS.map(({ id, x, y, eje, nace, muere, partes }) => ({ id, x, y, eje, nace, muere, partes })))


