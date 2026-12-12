/**
 * Los hitos (src/hitos.js) como lugares del buscador: se encuentran por su nombre o un alias y sirven de
 * referencia en la prosa ("la cuadra al norte de la Catedral"), para lo que hace falta el nombre con artículo.
 * Un hito sin entrada acá igual entra, con su nombre tal cual.
 */
const APODOS = Object.freeze({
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

/** hitos ({ id, nombre, x, y, nace, muere }) → lugares para `indexarEsquinas`. */
export function lugaresDe(hitos) {
  return hitos.filter((h) => h?.id && h.nombre && Number.isFinite(h.x) && Number.isFinite(h.y)).map((h) => Object.freeze({
    id: h.id, nombre: h.nombre, corto: APODOS[h.id]?.corto ?? h.nombre, alias: APODOS[h.id]?.alias ?? [],
    px: Object.freeze([h.x, h.y]), nace: h.nace ?? 0, muere: h.muere ?? 0,
  }))
}
