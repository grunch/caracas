// Generado por tools/guacamayas/generar.py: no se edita a mano (specs/18-guacamayas.md).
/** Los huesos de la guacamaya en vuelo; la posada usa los cinco primeros. */
export const HUESOS = 'cuerpo cabeza cola pata_i pata_d timonera_i1 timonera_i2 timonera_i3 timonera_i4 timonera_i5 timonera_i6 timonera_d1 timonera_d2 timonera_d3 timonera_d4 timonera_d5 timonera_d6 humero_i antebrazo_i mano_i p1_i p2_i p3_i p4_i p5_i p6_i p7_i p8_i p9_i p10_i s1_i s2_i s3_i s4_i s5_i s6_i s7_i s8_i s9_i s10_i t1_i t2_i t3_i humero_d antebrazo_d mano_d p1_d p2_d p3_d p4_d p5_d p6_d p7_d p8_d p9_d p10_d s1_d s2_d s3_d s4_d s5_d s6_d s7_d s8_d s9_d s10_d t1_d t2_d t3_d'.split(' ')
/** De quién cuelga cada hueso (−1: del ave). */
export const PADRES = [-1, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 17, 18, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 17, 17, 17, 0, 43, 44, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 43, 43, 43]
/** Dónde gira cada uno: metros en el marco del ave (x su izquierda, y arriba, z el pico). */
export const PIVOTES = [[0, 0, 0], [0, -.004, .076], [0, .004, -.15], [.02, -.026, -.084], [-.02, -.026, -.084], [.0016, .004, -.15], [.0029, .0029, -.15], [.0042, .0018, -.15], [.0055, .0007, -.15], [.0068, -.0004, -.15], [.0081, -.0015, -.15], [-.0016, .004, -.15], [-.0029, .0029, -.15], [-.0042, .0018, -.15], [-.0055, .0007, -.15], [-.0068, -.0004, -.15], [-.0081, -.0015, -.15], [.036, .018, .055], [.1056, .018, .0062], [.1884, .018, .0709], [.1934, .0169, .0658], [.202, .0164, .064], [.2107, .0158, .0621], [.2194, .0153, .0603], [.2281, .0147, .0584], [.2368, .0142, .0566], [.2455, .0136, .0548], [.2541, .0131, .0529], [.2628, .0125, .0511], [.2715, .012, .0492], [.1859, .0175, .065], [.1776, .0181, .0585], [.1693, .0186, .052], [.1611, .0192, .0456], [.1528, .0197, .0391], [.1445, .0202, .0326], [.1362, .0208, .0262], [.128, .0214, .0197], [.1197, .0219, .0132], [.1114, .0224, .0068], [.098, .023, .004], [.084, .0236, .008], [.07, .0241, .014], [-.036, .018, .055], [-.1056, .018, .0062], [-.1884, .018, .0709], [-.1934, .0169, .0658], [-.202, .0164, .064], [-.2107, .0158, .0621], [-.2194, .0153, .0603], [-.2281, .0147, .0584], [-.2368, .0142, .0566], [-.2455, .0136, .0548], [-.2541, .0131, .0529], [-.2628, .0125, .0511], [-.2715, .012, .0492], [-.1859, .0175, .065], [-.1776, .0181, .0585], [-.1693, .0186, .052], [-.1611, .0192, .0456], [-.1528, .0197, .0391], [-.1445, .0202, .0326], [-.1362, .0208, .0262], [-.128, .0214, .0197], [-.1197, .0219, .0132], [-.1114, .0224, .0068], [-.098, .023, .004], [-.084, .0236, .008], [-.07, .0241, .014]]
/** Hacia dónde apunta cada hueso y cada pluma con el ala abierta: grados desde el costado hacia la cola. */
export const RUMBOS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 35, -38, 12, 70, 62, 54, 46.5, 39.5, 33, 27.5, 22.5, 18, 14, 73.5, 75.11, 76.72, 78.33, 79.94, 81.56, 83.17, 84.78, 86.39, 88, 89.5, 91, 92.5, 35, -38, 12, 70, 62, 54, 46.5, 39.5, 33, 27.5, 22.5, 18, 14, 73.5, 75.11, 76.72, 78.33, 79.94, 81.56, 83.17, 84.78, 86.39, 88, 89.5, 91, 92.5]
/** Posada: dónde giran la cabeza (la base del cuello) y la cola; el origen es el punto donde agarra. */
export const PIVOTES_POSADA = { cabeza: [0, .155, .013], cola: [0, .008, -.112] }
/** Las especies, en el orden de los cuadros de la textura de color (2 × 2), con su tamaño frente a la azul y amarilla. */
export const ESPECIES = [
  { clave: 'ararauna', nombre: 'guacamaya azul y amarilla', cientifico: 'Ara ararauna', escala: 1.0 },
  { clave: 'chloropterus', nombre: 'guacamaya roja y verde', cientifico: 'Ara chloropterus', escala: 1.05 },
  { clave: 'macao', nombre: 'guacamaya bandera', cientifico: 'Ara macao', escala: 0.98 },
  { clave: 'severus', nombre: 'maracaná', cientifico: 'Ara severus', escala: 0.56 },
]
/** Lo que hay que saber para leer la malla: metros por unidad de posición y cuánto baja el envés en la textura. */
export const PASO_POS = 1 / 32000
export const ENVES = 252 / 1024
