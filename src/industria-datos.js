/**
 * Marcas y fichas de los complejos industriales (#361, #362, #363): el matadero viejo de San Martín, el matadero
 * de El Empedrado y la Cervecería Nacional. Mismo formato que src/marcas-datos.js y src/fichas-datos.js; los
 * hitos están en src/hitos/datos/industria.js y el dossier, en docs/industria-integracion.md.
 */
const P89 = 'plano de Mestre de 1889'
const P11 = 'plano de Razetti de 1911'
const FAC_SAN_MARTIN = 'https://fundaayc.com/2016/04/11/1916-demolicion-del-matadero-de-san-martin/'
const FAC_EMPEDRADO = 'https://fundaayc.com/2016/02/29/1902-nuevo-matadero-de-caracas/'
const CAMARA_CIRCO = 'https://camaradecaracas.com/la-camara-caracas-y-sus-historias/cronicas-de-la-ciudad/el-nuevo-circo-de-caracas/'
const FEP_1893 = 'https://bibliofep.fundacionempresaspolar.org/_custom/static/cronologia_hv/zoom/s19/1893-2.html'
const SIGILLO = 'http://mariafsigillo.blogspot.com/2011/10/'
const AMBEV = 'https://es.wikipedia.org/wiki/AmBev_Venezuela'

export const MARCAS_INDUSTRIA = Object.freeze([
  { id: 'matadero-san-martin', hito: 'matadero-san-martin', nace: 3, muere: 5, nivel: 3, alto: 7,
    nombres: [[3, 'Matadero', 'El matadero de la ciudad, en la esquina de San Martín.'],
      [4, 'Antiguo Matadero', 'Así lo llama el plano de 1911: el nuevo matadero de El Empedrado funcionaba desde 1902.']],
    fuente: `${P89} (n.º 34 «Matadero»); ${P11} (n.º 45 «Antiguo Matadero.—E. 8, esquina San Martín»); Fundación Arquitectura y Ciudad: ${FAC_SAN_MARTIN} y ${FAC_EMPEDRADO}`,
    dudas: `Fecha de construcción sin fuente. El anillo de crujías está abierto por el norte en 1889 y cerrado en 1911, según cada plano. La Cámara de Caracas sitúa el Nuevo Circo «al norte del antiguo Matadero» (${CAMARA_CIRCO}); los dos planos lo ponen en el mismo solar, y se siguió a los planos.` },
  { id: 'matadero-empedrado', hito: 'matadero-empedrado', nace: 4, muere: 5, nivel: 3, alto: 7,
    nombre: 'Matadero Público',
    nota: 'El nuevo matadero de Caracas, en El Empedrado, junto al ferrocarril.',
    fuente: `${P11} (n.º 42 «Matadero Público.—Empedrado.—S. 8»); Fundación Arquitectura y Ciudad: ${FAC_EMPEDRADO}`,
    dudas: 'Las seis piezas son las manchas rojas del plano de 1911; qué edificio de la lista de la fuente es cada una no se sabe. El plano de 1936 rotula «Antiguo Matadero» un conjunto de naves 30 a 40 m al suroeste: desde 1936 el mapa usa lo que dibuja ese plano y no lleva esta marca. Fecha de cierre (la fuente dice que funcionó unos 25 años) sin verificar.' },
  { id: 'cerveceria-nacional', hito: 'cerveceria-nacional', nace: 4, muere: 5, nivel: 3, alto: 8,
    nombre: 'Cervecería Nacional',
    nota: 'La primera compañía cervecera del país, en la avenida Este.',
    fuente: `${P11} (n.º 53 «Cervecería Nacional.—Av. E.—Puente Anauco á Paradero»); Fundación Empresas Polar, cronología: ${FEP_1893}; María F. Sigillo, «Esquina Cervecería» (2011): ${SIGILLO}`,
    dudas: 'Solo en 1911: es el único plano que dice qué edificio era la cervecería. Siguió en La Candelaria hasta 1965 y llegó a ocupar toda la manzana, pero ningún plano posterior la rotula ni fija su forma. El cuerpo rojo sin número que el mismo plano pinta al otro lado de la avenida es la cochera de los Tranvías Eléctricos.' },
])

export const FICHAS_INDUSTRIA = Object.freeze({
  'matadero-san-martin': {
    textos: [
      [3, 'El matadero de la ciudad ocupaba la manzana al sur de la esquina de San Martín, «entre las esquinas San Martín, San Roque, San Mateo y Urdaneta» (Fundación Arquitectura y Ciudad). El plano de Mestre de 1889 lo dibuja con el n.º 34: crujías alrededor de un gran patio, abiertas por el norte, donde solo hay un cuerpo suelto. Al norte, el mercado de ganados (n.º 33). Fue refaccionado tras un decreto del 25 de junio de 1893.'],
      [4, 'El plano de Razetti de 1911 lo llama «Antiguo Matadero» (n.º 45) y lo pinta como un anillo cerrado alrededor del patio: el matadero nuevo de El Empedrado funcionaba desde 1902, y los dos convivieron poco tiempo. Su demolición comenzó en 1916, para levantar en el mismo solar el Nuevo Circo.'],
    ],
    hoy: 'el Nuevo Circo de Caracas, inaugurado en 1919 en el mismo solar.',
    dudas: 'La huella sale de los dos planos calzados (errores de unos 7 m); las alturas, las cubiertas y los vanos son interpretativos, y ningún plano dibuja chimeneas. Fecha de construcción sin fuente. El plano de 1911 lo dibuja unos 18 m más al oeste que el de 1889; se siguió al de 1889, de mayor escala.',
  },
  'matadero-empedrado': {
    textos: [
      [4, '«A mediados del año 1902 estaba en funcionamiento el Nuevo Matadero de Caracas», en «El Empedrado», junto al río Catia y con frente al Ferrocarril de Venezuela, cerca de la estación Palo Grande. Lo proyectó en Alemania el ingeniero berlinés M. Castner y lo construyó Carlos Johae (Fundación Arquitectura y Ciudad). Tenía mataderos para ganado mayor y para cerdos, talleres y administración, un depósito clarificador, oficinas y habitaciones, sanitarios, plataformas y corrales. El plano de Razetti de 1911 lo rotula «Matadero» (n.º 42) y dibuja un recinto con seis cuerpos: son los que ves.'],
    ],
    hoy: 'la zona del Hospital Militar, según Fundación Arquitectura y Ciudad.',
    dudas: 'No se sabe qué edificio de la lista es cada cuerpo del plano. Alturas, cubiertas y vanos son interpretativos. Funcionó unos 25 años y luego fue sede de la Administración de las Aguas de Caracas, sin fechas verificadas; el plano de 1936 lo rotula «Antiguo Matadero» y desde entonces el mapa usa lo que dibuja ese plano.',
  },
  'cerveceria-nacional': {
    textos: [
      [4, 'La Cervecería Nacional, «la primera compañía cervecera del país», reunió a sus accionistas en Caracas en 1893 (Fundación Empresas Polar). El plano de Razetti de 1911 la ubica en la avenida Este, entre Puente Anauco y Paradero (n.º 53), y la pinta como un cuerpo angosto con frente a la avenida: es el que ves. De ella toma su nombre la esquina Cervecería, al comienzo del paseo Rubén Darío (María F. Sigillo).'],
    ],
    hoy: 'La Candelaria. La fábrica, Cervecería Caracas desde abril de 1925, se mudó a Boleíta en 1965.',
    dudas: `La forma es la mancha roja del plano de 1911; alturas y cubiertas son interpretativas. Después «llegó a ocupar toda la manzana» (${SIGILLO}), sin fecha ni plano que lo dibuje: por eso no se muestra en 1936 ni en 1946. La mudanza de 1965 sale de Wikipedia (${AMBEV}).`,
  },
})
