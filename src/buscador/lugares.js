import { sedesHistoricas } from '../sedes-datos.js'
import { lugaresBase } from './lugares-base.js'

/**
 * Los hitos (src/hitos.js) como lugares del buscador: se encuentran por su nombre o un alias y sirven de
 * referencia en la prosa ("la cuadra al norte de la Catedral"), para lo que hace falta el nombre con artículo.
 * Un hito sin entrada acá igual entra, con su nombre tal cual.
 */
const APODOS = Object.freeze({
  'casa-escofet': { corto: 'la casa de Jaime Escofet', alias: ['Casa Escofet'] },
  'hotel-madrid': { corto: 'el Hotel Madrid', alias: ['Edificio Alcázar'] },
  'plaza-venezuela': { corto: 'la Plaza Monumental', alias: ['Plaza Venezuela', 'Plaza Monumental de Los Caobos'] },
  'plaza-bolivar': { corto: 'la Plaza Bolívar', alias: ['Plaza Mayor'] },
  catedral: { corto: 'la Catedral', alias: ['Catedral'] },
  'san-francisco': { corto: 'la iglesia de San Francisco', alias: ['Iglesia San Francisco'] },
  altagracia: { corto: 'la iglesia de Altagracia', alias: ['Iglesia Altagracia'] },
  'santa-capilla': { corto: 'la Santa Capilla', alias: ['Iglesia Santa Capilla'] },
  'san-mauricio': { corto: 'la iglesia de San Mauricio', alias: ['San Mauricio'] },
  'santa-teresa': { corto: 'la basílica de Santa Teresa', alias: ['Iglesia Santa Teresa', 'Basílica Santa Teresa'] },
  'la-pastora': { corto: 'la iglesia de La Pastora', alias: ['Iglesia La Pastora'] },
  panteon: { corto: 'el Panteón Nacional', alias: [] },
  'casa-amarilla': { corto: 'la Casa Amarilla', alias: [] },
  gobernacion: { corto: 'el Palacio de la Gobernación', alias: ['Gobernación'] },
  fomento: { corto: 'el Ministerio de Fomento', alias: ['Fomento'] },
  correos: { corto: 'Correos', alias: ['Correos', 'Correo de Carmelitas'] },
  carmelitas: { corto: 'el convento de las Carmelitas', alias: ['Carmelitas'] },
  'carmelitas-celdas': { corto: 'las celdas del convento de las Carmelitas', alias: [] },
  capitolio: { corto: 'el Capitolio', alias: ['Capitolio', 'Palacio Federal', 'Palacio Legislativo'] },
  'palacio-arzobispal': { corto: 'el Palacio Arzobispal', alias: ['Palacio Episcopal', 'Arzobispado'] },
  universidad: { corto: 'la Universidad', alias: ['Universidad', 'Universidad Central'] },
  miraflores: { corto: 'el Palacio de Miraflores', alias: ['Palacio de Miraflores'] },
  'teatro-nacional': { corto: 'el Teatro Nacional', alias: [] },
  'san-felipe-neri': { corto: 'el Oratorio de San Felipe Neri', alias: ['San Felipe Neri', 'Oratorio de San Felipe'] },
  'escuela-musica': { corto: 'la Escuela de Música', alias: ['Escuela de Música', 'Academia de Bellas Artes', 'José Ángel Lamas'] },
  'templo-masonico': { corto: 'el Gran Templo Masónico', alias: ['Templo Masónico'] },
  // #601: la estación tiene un edificio en 1889 y otro desde 1911; el mismo nombre lleva al de la época que se mira
  // (src/buscador.js, `resolver`). «Estación Santa Rosa» es el nombre que le dan la FAC y Morrison.
  'estacion-central': { corto: 'la estación del Ferrocarril Central', alias: ['Estación Santa Rosa'] },
  'estacion-central-1889': { corto: 'la estación del Ferrocarril Central', alias: ['Estación Santa Rosa'] },
  // #640: la marca dice «Estadio Cerveza Caracas» en 1946; «La Yerbera» es el nombre del lugar (docs/yerbera.md)
  'estadio-san-agustin': { corto: 'el Stadium San Agustín', alias: ['Estadio Cerveza Caracas', 'La Yerbera'] },
})

export function lugaresDe(hitos) {
  // El nombre del liceo se mudó en 1945. San Lázaro sigue en pie en ambos cortes.
  const etapas = new Map(sedesHistoricas.map(h => [h.id, h.nombres]))
  return lugaresBase(hitos, APODOS).flatMap(lugar => {
    if (lugar.id === 'san-lazaro') {
      const nombre = 'Liceo Andrés Bello'
      return [lugar, { ...lugar, nombre, corto: nombre, alias: [], nace: 5, muere: 6 }]
    }
    const nombres = etapas.get(lugar.id)
    if (!nombres) return [lugar]
    const alias = nombres.map(([, nombre]) => nombre)
    if (lugar.id === 'cine-rialto') alias.push('Princesa', 'Teatro Princesa', 'Teatro Rialto')
    if (lugar.id === 'hospital-pirineos') alias.push('Hospital Municipal de Niños')
    return nombres.map(([nace, nombre], i) => ({
      ...lugar, nombre, corto: nombre, alias, nace, muere: nombres[i + 1]?.[0] ?? 0, aproximado: true,
    }))
  })
}
