/**
 * Maternidad Concepción Palacios (#263): el cuerpo original de 1938, alrededor de su patio. La planta es el contorno
 * del plano DCN de 1946 (docs/maternidad-georreferencia.json); la época y los tres niveles salen del registro de
 * Docomomo Venezuela (docs/maternidad-integracion.md). Es una envolvente de techo plano: lo que no tiene fuente no
 * se dibuja y queda en `verificar`.
 *
 * El marco va derecho con el plano (eje hacia el este): a = metros al este del origen, b = metros al sur. El
 * contorno se escribe en píxeles del mosaico de 1936, tal como se leyó sobre el plano de 1946 ya calzado.
 */
import { METRO } from './marco.js'

const DOCOMOMO = 'Valeria Ragonne, registro Docomomo Venezuela «Maternidad Concepción Palacios» (27 de junio de 2011): https://docomomovenezuela.blogspot.com/2011/06/docomomo-iscregisters_2334.html'

const maternidad = { x: 5348, y: 9138, eje: [1, 0] } // el medio del patio
/** El contorno del cuerpo principal y el de su patio, en píxeles (cuatro vértices cada uno, del noroeste en el sentido del reloj). */
export const CONTORNO_MATERNIDAD_PX = Object.freeze({
  exterior: Object.freeze([[5292, 9110], [5392, 9077], [5424, 9166], [5309, 9206]]),
  patio: Object.freeze([[5323, 9122], [5360, 9110], [5372, 9152], [5338, 9165]]),
})
/** Las cuatro alas: cada una va de un lado del contorno al lado del patio que tiene enfrente. */
const ALAS_PX = CONTORNO_MATERNIDAD_PX.exterior.map((v, i, ext) => {
  const j = (i + 1) % ext.length
  return [v, ext[j], CONTORNO_MATERNIDAD_PX.patio[j], CONTORNO_MATERNIDAD_PX.patio[i]]
})
export const NIVELES_MATERNIDAD = 3 // «tres niveles» (Docomomo)
export const ALTO_NIVEL_M = 4 // estimado: sin medida publicada
export const ALTO_MATERNIDAD_M = NIVELES_MATERNIDAD * ALTO_NIVEL_M
const aMetros = ([px, py]) => [(px - maternidad.x) * METRO, (py - maternidad.y) * METRO]
// lo que el hito reserva: el contorno del cuerpo principal (con el patio), sin holgura. El ala de pabellones del
// suroeste y los dos edificios chicos que el plano de 1936 dibuja a los lados no son de este hito.
const recinto = [CONTORNO_MATERNIDAD_PX.exterior]

export const maternidadConcepcionPalacios = Object.freeze({
  // Nace en 1946: se inauguró el 17 de diciembre de 1938. El plano de 1936 ya raya ahí una «Casa de Maternidad»,
  // pero el concurso se falló el 16 de julio de 1936 y la obra empezó en noviembre: en 1936 era un proyecto.
  id: 'maternidad', nombre: 'Maternidad Concepción Palacios', ...maternidad, nace: 6, muere: 0,
  planta: ALAS_PX,
  suprime: recinto, sinArboles: recinto, solarCompleto: true,
  // Una envolvente: las cuatro alas de tres niveles con el patio abierto. Sin el escalonado hacia el eje central,
  // la marquesina, los corredores de columnas ni el ala de pabellones del suroeste.
  partes: [{ tipo: 'prismas', poligonos: ALAS_PX.map((ala) => ala.map(aMetros)), alto: ALTO_MATERNIDAD_M }],
  fuente: `${DOCOMOMO} (proyecto del ingeniero Willy Ossott, ganador del concurso fallado el 16 de julio de 1936; obra iniciada en noviembre de 1936; inaugurada el 17 de diciembre de 1938; nombre original «Casa de Maternidad Modelo»; tres niveles alrededor de un patio central, con corredores abiertos de columnas pareadas; cuerpo horizontal que sube en escalones hacia un eje central, con marquesina en el acceso; ampliada en los años cincuenta hacia el oeste con un bloque de diez pisos); contorno del plano DCN de 1946; plano DCN de 1936 (rótulo «Casa de Maternidad» sobre un contorno rayado distinto)`,
  verificar: [
    'Alturas sin fuente: Docomomo dice «tres niveles» y no da medidas. Los 12 m son tres niveles de 4 m estimados; tolerancia ±3 m.',
    'Planta de unos 53 × 47 m con un patio de unos 20 × 21 m: cuatro vértices por fuera y cuatro en el patio, leídos en el plano de 1946 (1,1 m por píxel; calce de 2,07 m RMS). No es mensura. La muesca de la esquina noreste y los cuerpos chicos pegados a los lados no se modelan.',
    'El plano de 1936 raya en el mismo lugar una «Casa de Maternidad» de otra forma (un bloque escalonado de unos 55 × 65 m, sin patio): es anterior a la obra, que empezó en noviembre de 1936, y no coincide con lo construido. No se dibuja nada en 1936.',
    'No se modela el escalonado hacia el eje central, la marquesina, los corredores de columnas ni el patio de palmeras: Docomomo los nombra sin medidas ni planta, y sus imágenes no tienen licencia establecida.',
    'El ala de pabellones en peine que el plano de 1946 dibuja al suroeste, unida por una galería, no se modela: ninguna fuente dice qué era, cuántos pisos tenía ni si es de 1938. Tampoco es el bloque de diez pisos de los años cincuenta, que es posterior al plano.',
    'Fachada y acceso hacia la avenida San Martín (al norte), por el jardín que el plano de 1946 dibuja de ese lado y la «marquesina en el acceso» de Docomomo; no se dibuja la puerta. La avenida es la que dibuja el plano de 1946; del ensanche posterior (1954 según el issue #263, sin cotejar) no se toma nada.',
    'El frente norte queda de 4 a 7 m fuera del polígono actual de OpenStreetMap del hospital (way 216686973, © OpenStreetMap contributors, ODbL 1.0), y el resto, dentro: puede ser el margen de los calces o el ensanche de la avenida; no se resolvió, y el edificio va donde lo dibuja el plano de 1946.',
    'Autoría: Docomomo da al ingeniero Willy Ossott; no se cotejó con otra fuente. Cita a Puigbó y Briceño-Iragorry (2004) y a Gasparini y Posani (1969, p. 341), que no se leyeron.',
  ],
})
