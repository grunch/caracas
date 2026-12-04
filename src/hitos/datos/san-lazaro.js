/**
 * San Lázaro (#334): la casona del antiguo hospital de lázaros, en el ángulo sureste de la esquina de San Lázaro,
 * que después fue cuartel y parque de artillería, Escuela de Artes y Oficios, Liceo Andrés Bello, Escuela Técnica
 * Industrial e Instituto de Medicina Experimental, hasta que la derribaron en los años 50 para abrir la avenida
 * Bolívar (docs/religiosos-integracion.md).
 *
 * La planta es la del conjunto rayado que el plano DCN de 1936 rotula «Liceo Andrés Bello»
 * (docs/religiosos-georreferencia.json): un cuerpo macizo al oeste con un patio chico, el patio grande arbolado al
 * este con un ala norte sobre la calle, un ala sur y, cerrándolo por el este, el ala del noreste y el ala este. El
 * croquis de Granier-Doyeux (1953) pone el «edificio del antiguo Hospital» al oeste del solar y la sede del Instituto
 * al noreste; Calvo Lairet recuerda en 1932 el liceo «en una edificación construida en los jardines» de la casona.
 * Por eso las dos alas del este, que el plano de Razetti de 1911 todavía deja fuera del bloque rojo n.º 32, son el
 * edificio nuevo: solo desde 1936. Lo demás es la casona, que según Granier-Doyeux «ha sufrido modificaciones
 * relativamente escasas»: va desde 1843, cuando el plano de Jesurún ya rellena la manzana entera (letra n,
 * «Parque»). En 1772 no se dibuja: el plano de 1772 pone el símbolo de iglesia y un recinto abierto donde iría el
 * cuerpo del oeste (ver `verificar`).
 *
 * El marco va con la calle del norte: a = metros hacia el este a lo largo de ella, b = metros hacia el sur. El
 * origen es la esquina noroeste del conjunto de 1936.
 */
import { rectanguloPx } from './marco.js'

export const MARCO = Object.freeze({ x: 10270, y: 7790, eje: Object.freeze([0.9839, 0.1788]) })

/** La casona, [a0, a1, b0, b1] en metros del marco: el cuerpo del oeste (partido por su patio chico) y las alas del patio. */
export const CASONA = Object.freeze({
  oesteNorte: Object.freeze([0, 40.7, 0, 15]),
  oesteOeste: Object.freeze([0, 10, 15, 22.9]),
  oesteEste: Object.freeze([23.6, 40.7, 15, 22.9]),
  oesteSur: Object.freeze([0, 40.7, 22.9, 65]),
  norte: Object.freeze([40.7, 56.4, 0, 11.4]), // sobre la calle, junto al patio
  sur: Object.freeze([63.6, 89.3, 57.9, 65]),
})
/** El edificio nuevo de los jardines, al este (desde 1936), y el cuerpo que el plano de 1936 pega al sur del patio. */
export const NUEVO = Object.freeze({
  noreste: Object.freeze([75, 100, 0, 11.4]),
  este: Object.freeze([89.3, 100, 11.4, 65]),
  apendiceSur: Object.freeze([41.4, 59.3, 65, 74.3]),
})
/** Lo que queda abierto: el patio chico del cuerpo del oeste, el patio grande arbolado y su boca a la calle. */
export const PATIOS = Object.freeze({
  chico: Object.freeze([10, 23.6, 15, 22.9]),
  grande: Object.freeze([40.7, 89.3, 11.4, 57.9]),
  boca: Object.freeze([56.4, 75, 0, 11.4]),
})

/** Casona de un piso alto (foto de Granier-Doyeux, «hacia 1940»); el edificio del Instituto, de dos (foto «hasta 1952»). */
export const ALTO_CASONA_M = 7
export const ALTO_NUEVO_M = 10
const HOLGURA_M = 0.5

const rect = ([a0, a1, b0, b1]) => rectanguloPx(MARCO, a1 - a0, b1 - b0, (a0 + a1) / 2, (b0 + b1) / 2)
const cuerpo = (alto, vida) => ([a0, a1, b0, b1]) => {
  const [da, db] = [a1 - a0, b1 - b0]
  return { tipo: 'cuerpo', a: (a0 + a1) / 2, b: (b0 + b1) / 2, giro: da >= db ? 0 : Math.PI / 2, largo: Math.max(da, db), ancho: Math.min(da, db), alto, techo: 'plano', ...vida }
}
const H = HOLGURA_M
const COLONIAL = { nace: 2, muere: 5 } // 1843, 1889 y 1911
const DESDE_1936 = { nace: 5, muere: 0 }
const casona = Object.values(CASONA).map(rect)
const nuevo = Object.values(NUEVO).map(rect)
const reservaColonial = [rect([-H, 89.3 + H, -H, 65 + H])]
const reserva1936 = [rect([-H, 100 + H, -H, 65 + H]), rect([41.4 - H, 59.3 + H, 65, 74.3 + H])]
const porEpoca = (poligonos, vida) => poligonos.map((poligono) => ({ ...vida, poligono }))

export const GRANIER = 'Marcel Granier-Doyeux, «La Casona de San Lázaro», Revista de la Sociedad Venezolana de Historia de la Medicina 1 (1), 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-4'
export const ESCALONA = 'Roger Escalona, «Los hospitales de Caracas hasta 1891», SVHM (2006): https://revista.svhm.org.ve/ediciones/2006/1-2/art-3'
export const CALVO = 'Leopoldo Moreno Brandt, «Alejandro Calvo Lairet, un hombre útil», SVHM 60 (1-2), 2011: https://revista.svhm.org.ve/ediciones/2011/1-2/art-5'
export const UCV_IME = 'UCV Noticias, «Instituto de Medicina Experimental de la UCV recibe visita de reliquia del Dr. José Gregorio Hernández» (2-8-2021): https://ucvnoticias.wordpress.com/2021/08/02/instituto-de-medicina-experimental-de-la-ucv-recibe-visita-de-reliquia-del-dr-jose-gregorio-hernandez/'
export const FII = 'Fundación Instituto de Ingeniería, «Educación técnica industrial en Venezuela»: https://fii.gob.ve/educacion-tecnica-industrial-en-venezuela/'

export const sanLazaro = Object.freeze({
  id: 'san-lazaro', nombre: 'Casona de San Lázaro', ...MARCO, nace: 2, muere: 0,
  planta: [], // cambia en 1936: van en plantaPorEpoca
  plantaPorEpoca: [
    { ...COLONIAL, poligonos: casona, suprime: reservaColonial },
    { ...DESDE_1936, poligonos: [...casona, ...nuevo], suprime: reserva1936 },
  ],
  suprimePorEpoca: [...porEpoca(reservaColonial, COLONIAL), ...porEpoca(reserva1936, DESDE_1936)],
  sinArbolesPorEpoca: [...porEpoca(reservaColonial, COLONIAL), ...porEpoca(reserva1936, DESDE_1936)],
  solarCompleto: true,
  partes: [
    ...Object.values(CASONA).map(cuerpo(ALTO_CASONA_M, { nace: 2, muere: 0 })),
    ...Object.values(NUEVO).map(cuerpo(ALTO_NUEVO_M, DESDE_1936)),
  ],
  fuente: `plano DCN de 1936 (conjunto rayado rotulado «Liceo Andrés Bello», en el ángulo sureste de la esquina de San Lázaro, con su patio arbolado); plano DCN de 1946 (el mismo solar, sin rótulo legible); plano de Razetti de 1911 (bloque rojo n.º 32 «Escuela de Artes y Oficios.—E. 6, esquina San Lázaro»); plano de Mestre de 1889 (n.º 32 «Escuela de artes y oficios»); plano de Jesurún de 1843 (la manzana rayada con la letra n, «Parque»); ${GRANIER} («En el ángulo sudeste de la actual esquina de San Lázaro, fue construido el hospital del mismo nombre, en el año 1753»; «la vieja mansión colonial hará las veces de Cuartel de Artillería y de “Maestranza”»; «los antiguos claustros de San Lázaros servirán de local a la Escuela de Artes y Oficios»; «se elevará un nuevo edificio en los terrenos situados hacia el Este»; croquis «Plano de ubicación del Instituto de Medicina Experimental»; fotos «Fachada modernizada de la vieja casona de San Lázaro, hacia 1940» y «Fachada del Instituto de Medicina Experimental, hasta 1952»); ${ESCALONA} («En 1757 se edificó la iglesia»; «fue derribada en la década de los 50 para la construcción de la Avenida Bolívar»); ${CALVO} (1932: el liceo, «en una casa colonial grande donde funcionaba la escuela de Artes y Oficios», «en una edificación construida en los jardines de esta casa»); ${UCV_IME} («En 1945 fue trasladado a la Esquina de San Lázaro antiguo Hospital Real de San Lázaro»); ${FII} (en julio de 1936 la escuela «cambia su nombre por “Escuela Técnica Industrial”»)`,
  verificar: [
    'Planta leída a ojo sobre el plano de 1936, no mensura: un conjunto de unos 100 × 65 m. Los planos de 1843 y 1889 rellenan la manzana entera y el de 1911 un bloque de unos 78 × 66 m; ninguno dibuja patios. Antes de 1936 va la casona del plano de 1936 sin el edificio nuevo, porque Granier-Doyeux dice que el edificio primitivo cambió poco; que la planta de 1843 fuera esa no está probado.',
    'Qué parte es el edificio nuevo es una inferencia: el croquis de Granier-Doyeux pone el Instituto al noreste del solar y el plano de 1911 deja fuera de su bloque rojo una franja de unos 11 m al este, que es lo que ocupan las dos alas del este en 1936. Ninguna fuente fecha la obra; Calvo Lairet ya la recuerda en 1932.',
    'Alturas por proporción con dos fotos sin licencia establecida, que no se copian: la casona de un piso alto, unos 7 m con su pretil («hacia 1940»), y el edificio del Instituto de dos pisos, unos 10 m («hasta 1952»). Que el edificio nuevo tuviera ya dos pisos en 1936 no está probado. Techo plano: es la envolvente; los tejados de la casona no tienen fuente.',
    'El oratorio no se dibuja aparte: Granier-Doyeux lo pone dentro de la casona, con la puerta en la primera ventana del salón que mira al oeste y el arco del presbiterio al fondo de esa sala, sin medidas.',
    'En 1772 no se dibuja: donde iría el cuerpo del oeste de la casona (de 0 a 41 m del marco), el plano de 1772 dibuja un recinto de línea punteada sin edificar, y el símbolo de iglesia y la masa roja quedan al este, donde en 1936 está el patio grande. Con un calce de 18,7 m de RMS no se sabe si es otra disposición del hospital o un error del plano.',
    'El terremoto de 1812 dañó el edificio («Ambos sanatorios fueron destruidos por el terremoto de 1812», Escalona) y los enfermos volvieron a él en 1824, «luego de ser éste reparado»: qué cambió no se sabe.',
  ],
})
