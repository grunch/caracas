/**
 * La marca de la Oficina de la Luz Eléctrica (#602), entre las esquinas del Hoyo y Castán, en 1911. Mismo formato que
 * src/marcas-datos.js; la ficha va aparte (src/luz-electrica-fichas.js) y el hito, en src/hitos/datos/luz-electrica.js.
 */
const P11 = 'plano de Razetti de 1911 (n.º 49 «Oficina de la Luz Eléctrica.—Av. Sur.—Hoyo á Castán»): https://maps.princeton.edu/catalog/princeton-05741v14j'
const JIMENEZ = 'Germán Jiménez, abril de 1903 (El Cojo Ilustrado n.º 281): https://www.camaradecaracas.com/blog/biblioteca-digital-5/la-planta-el-encantado-monumento-nacional-778'

export const MARCAS_LUZ_ELECTRICA = Object.freeze([
  { id: 'oficina-luz-electrica', hito: 'oficina-luz-electrica', nace: 4, muere: 5, nivel: 3, alto: 17,
    nombre: 'Oficina de la Luz Eléctrica',
    nota: 'La oficina de la luz eléctrica en la avenida Sur, entre las esquinas del Hoyo y Castán, donde en 1889 estaba el gasómetro.',
    fuente: `${P11}; ${JIMENEZ}`,
    dudas: 'Volumen genérico: el plano da la planta y el nombre, no la altura (los 15 m son la regla del generador) ni la compañía. Que fuera de la Compañía del Gas y de la Luz Eléctrica es probable y no está verificado; tampoco se sabe si había máquinas o una subestación.' },
])
