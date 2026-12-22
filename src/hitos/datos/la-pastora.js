/**
 * La Pastora por épocas (#969): el templo colonial de tres naves (1772), lo que Bellermann dibujó en 1842 (la torre,
 * los arcos sin techo y la capilla baja de delante) y la iglesia de dos torres (desde 1889). El origen es el pie de la
 * fachada en el plano de 1936; el eje entra en la nave (al norte) y b crece hacia el este. Lecturas, medidas y
 * discrepancias de las fuentes: docs/la-pastora-por-epocas.md.
 */
import { rectanguloPx } from './marco.js'
import { ALTO_SUELO_M, triangularEnMarco } from './trazado-suelo.js'
import { MAT } from '../lienzo.js'

const marco = { x: 8113, y: 4866, eje: [0.118, -0.993] } // el damero de La Pastora, por sus dos torres en el plano de 1936
const rect = (a0, a1, b0, b1) => rectanguloPx(marco, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const MURO = 0xd8cbb0 // cal gastada de los muros sin techo: sin fuente para el tono
const TIERRA_CLARA = 0xe2d3b6 // el tono de las calles de tierra vecinas, para que la plaza se lea como parte de ellas

const ATRIO = -17 // hasta aquí deja el plano de 1936 en blanco el espacio delante de la fachada
const PLAZA = { sur: -73.3, norte: -23.7, oeste: -10, este: 18.9 } // el cuadro de la Plaza La Pastora (plazas-historicas.js)

/** Un suelo de tierra a ras, de la lista de esquinas [a, b]. */
const tierra = (esquinas, vida) => ({
  tipo: 'suelo', ...vida, alto: ALTO_SUELO_M, mat: MAT.CAMINO, color: TIERRA_CLARA,
  triangulos: triangularEnMarco(marco, [esquinas.flatMap(([a, b]) => rect(a, a, b, b)[0])]),
})

// --- 1772: «de tres naves con arcos de ladrillos… tirantes cubiertos de tejas… tres puertas que miraban al sur» ---
const TEMPLO = { largo: 34, ancho: 18 }

// --- 1843: el dibujo de Bellermann (1842), con las figuras a 1,65 m de alto como escala ---
const TORRE = { a: 2, b: -7.7, lado: 4 }
const NAVE_LATERAL = { a: 0.35, b: -3.7, largo: 4, alto: 4.2, luz: 2.6, altoArco: 3 }
const NAVE_CENTRAL = { a: 0.35, b: 1.6, largo: 6.6, alto: 5.4, luz: 4.4, altoArco: 4.4 }
const CAPILLA = { a: -13.5, b: 8, largo: 12, ancho: 8 }
const CRUZ = { a: -15.4, b: 10.6, lado: 2.4 }
const MUROS = [-1.7, 4.9].map((b) => ({ a: 7.35, b, largo: 13.3, ancho: 0.7 })) // la nave del medio, sin techo, de los arcos a la cabecera
const CABECERA = { a: 17, b: 1.6, largo: 8, ancho: 6 }

const templo1889 = {
  tipo: 'iglesia', largo: 40, ancho: 25, alto: 10, fachada: 'clasica',
  torres: { n: 2, lado: 5.5, cuerpos: [{ alto: 10, vanos: 'ventana' }, { alto: 4.95, vanos: 'arco' }], remate: { tipo: 'cupula', alto: 3.2 } },
}

const en = (nace, muere, partes) => partes.map((p) => ({ ...p, nace, muere }))
const cuadro = ({ a, b, lado, largo = lado, ancho = lado }) => rect(a - largo / 2, a + largo / 2, b - ancho / 2, b + ancho / 2)
const reserva = [rect(ATRIO, 40, -12.5, 12.5)]
const plaza = [{ nace: 1, muere: 3, poligono: rect(PLAZA.sur, ATRIO, PLAZA.oeste, PLAZA.este) }]

export const laPastora = Object.freeze({
  id: 'la-pastora', nombre: 'Iglesia de La Pastora', ...marco, nace: 1, muere: 0,
  planta: [],
  plantaPorEpoca: [
    { nace: 1, muere: 2, poligonos: [rect(0, TEMPLO.largo, -TEMPLO.ancho / 2, TEMPLO.ancho / 2)] },
    {
      nace: 2, muere: 3,
      poligonos: [
        cuadro(TORRE), rect(0, 0.7, -5.7, 4.9), ...MUROS.map(cuadro), cuadro({ ...CABECERA, largo: CABECERA.ancho, ancho: CABECERA.largo }), cuadro(CRUZ),
        rect(CAPILLA.a, CAPILLA.a + CAPILLA.largo, CAPILLA.b - CAPILLA.ancho / 2, CAPILLA.b + CAPILLA.ancho / 2),
      ],
    },
    { nace: 3, muere: 0, poligonos: [rect(0, templo1889.largo, -templo1889.ancho / 2, templo1889.ancho / 2)] },
  ],
  suprime: reserva, suprimePorEpoca: plaza, sinArboles: reserva, sinArbolesPorEpoca: plaza, solarCompleto: true,
  partes: [
    ...en(1, 2, [{ tipo: 'temploDeNaves', ...TEMPLO, altoLateral: 5.4, altoCentral: 7.8, cubierta: 'teja', pantalla: true }]),
    ...en(2, 3, [
      { tipo: 'torre', ...TORRE, cuerpos: [{ alto: 5.4 }, { alto: 4.2, vanos: 'ventana' }], remate: { tipo: 'cupula', alto: 3.6, cubierta: 0xe6ddc8 } },
      ...[NAVE_LATERAL, NAVE_CENTRAL].map((m) => ({ tipo: 'arqueria', ...m, arcos: 1, espesor: 0.7, color: MURO })),
      ...MUROS.map((m) => ({ tipo: 'cuerpo', ...m, alto: 4.2, techo: 'plano', color: MURO })),
      { tipo: 'cuerpo', ...CABECERA, giro: Math.PI / 2, alto: 5, altoTecho: 1.8 },
      { tipo: 'iglesia', ...CAPILLA, alto: 3.4, altoTecho: 2.3, fachada: 'lisa' },
      { tipo: 'torre', ...CRUZ, cuerpos: [{ alto: 2 }], remate: { tipo: 'chapitel', alto: 0.7, cubierta: 0xe6ddc8 } },
    ]),
    ...en(3, 0, [templo1889]),
    // el espacio blanco de los planos de 1772 y 1843 delante de la iglesia; desde 1889 solo el atrio, con la plaza aparte
    tierra([[PLAZA.sur, PLAZA.oeste], [PLAZA.sur, PLAZA.este], [ATRIO, PLAZA.este], [ATRIO, 12.5], [0, 12.5], [0, PLAZA.oeste]], { nace: 1, muere: 3 }),
    tierra([[ATRIO, -12.5], [ATRIO, 12.5], [0, 12.5], [0, -12.5]], { nace: 3, muere: 0 }),
  ],
  fuente: 'Lugar: plano de Caracas de 1936 (rótulo «Iglesia La Pastora») y símbolo de iglesia del plano de 1772, que el de 1775 numera «14. Temp. de la Pastora». 1772: visita del obispo Martí, parafraseada en La Prensa de Lara: https://laprensadelara.com/nacionales/devocion-divina-pastora-en-caracas/. 1843: Ferdinand Bellermann, «Kirche La Pastora in Caracas», 1842, Kupferstichkabinett, Staatliche Museen zu Berlin, SZ Bellermann 115: https://search.smb.museum/object/obj-1401080. 1889: Carmen Michelena: https://carmen-michelena.blogspot.com/2012/12/el-terremoto-de-caracas-de-1812-dos.html',
  verificar: [
    '1772: las tres naves, la teja y las tres puertas al sur son de una paráfrasis de prensa de Martí, sin ver el tomo. No menciona torre, y no se pone: que calle no prueba que no la hubiera. Las medidas y las alturas son inferidas.',
    '1843: medidas a ojo del dibujo, con las figuras como escala. La capilla tapa lo que hay detrás: la nave del este no se dibuja. Los muros de la nave y la cabecera techada salen del óleo de Bellermann (https://search.smb.museum/object/obj-1401379), sin medida.',
    '1889: la obra terminó en diciembre de 1889 o se inauguró en 1890, según la fuente. Planta del recuadro de 1936; alturas a ojo; las torres, por la foto de 1892.',
    'El símbolo de 1772 cae unos 45 m al sur de este punto en el plano calzado, que ahí solo tiene esta iglesia como ancla: se conserva el lugar de 1936.',
  ],
})
