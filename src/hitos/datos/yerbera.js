// #640. Lecturas en el mosaico DCN (0,5 m/px), fuentes y límites en docs/yerbera.md.
import { CESPED, MAT_JARDIN, TIERRA, sueloDeCapa } from './trazado-suelo.js'
import { METRO, rectanguloPx } from './marco.js'

const marco = { x: 11002, y: 8956, eje: [1, 0] }
// El borde sur de 1936 deja fuera el solar que entra desde Falcón.
// En 1946 la vuelta curva llega más al sur. Se conserva la franja de casas de la ribera.
const etapas = [
  { nace: 5, muere: 6, poligono: [
    [10905, 8801], [11047, 8831], [11120, 9024], [11111, 9051],
    [10955, 9020], [10950, 9056], [10865, 9040], [10861, 9032],
  ] },
  { nace: 6, muere: 0, poligono: [
    [10890, 8874], [10904, 8842], [10929, 8819], [10959, 8810], [11047, 8830],
    [11113, 8999], [11118, 9022], [11109, 9045], [11089, 9060], [11066, 9068],
    [10880, 9036], [10864, 9024], [10862, 9008],
  ] },
]

// Símbolo orientado por Sur 13 bis. Coordenadas locales en metros desde el home.
// Eje u hacia tercera, v hacia primera. Las dos épocas comparten el mismo dibujo.
const giro = Math.atan2(30, 142)
const c = Math.cos(giro), s = Math.sin(giro)
const px = ([u, v]) => [10937 + (u * c - v * s) / METRO, 8854 + (u * s + v * c) / METRO]
const capa = (anillos, opciones) => sueloDeCapa(marco, [anillos.map(a => a.flatMap(px))], opciones)
const cuadro = (u, v, r) => [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]]
const disco = (u, v, r) => Array.from({ length: 16 }, (_, i) =>
  [u + r * Math.cos(i * Math.PI / 8), v + r * Math.sin(i * Math.PI / 8)])
const base = 90 * 0.3048
const cal = { color: 0xe9e2d0, alto: 0.34 }
// El arco de tierra une las líneas de primera y tercera como en la foto de la p. 186.
const arco = Array.from({ length: 17 }, (_, i) => {
  const angulo = -Math.PI / 6 + i * (5 * Math.PI / 6) / 16
  return [13 + 26 * Math.cos(angulo), 13 + 26 * Math.sin(angulo)]
})
const diamante = [
  capa([[[0, -2], [base + 2, -2], ...arco, [-2, base + 2], [-2, 0]], cuadro(base / 2, base / 2, base / 2 - 2)], { color: TIERRA, alto: 0.24 }),
  capa([disco(0, 0, 4)], { color: TIERRA, alto: 0.26 }),
  capa([disco(13, 13, 3)], { color: TIERRA, alto: 0.24 }),
  ...[[0, 0], [base, 0], [base, base], [0, base]].map(([u, v]) => capa([cuadro(u, v, 0.6)], cal)),
  capa([[[0, -0.18], [50, -0.18], [50, 0.18], [0, 0.18]]], { color: cal.color, alto: 0.3 }),
  capa([[[-0.18, 0], [0.18, 0], [0.18, 77], [-0.18, 77]]], { color: cal.color, alto: 0.3 }),
]

// La planta y el dibujo parten de los mismos módulos. El ángulo se mide desde
// la línea de tercera. La central mira hacia segunda y las alas hacia el diamante.
function tribuna(u, v, angulo, ancho, fondo, filas, cubiertaDesde = 0, balcon = false) {
  const [x, y] = px([u, v])
  const rotacion = angulo - giro
  const eje = [Math.cos(rotacion), -Math.sin(rotacion)]
  return {
    planta: rectanguloPx({ x, y, eje }, ancho, fondo),
    parte: { tipo: 'gradasYerbera', a: (x - marco.x) * METRO, b: (y - marco.y) * METRO,
      angulo: rotacion, ancho, fondo, filas, cubiertaDesde, balcon },
  }
}

// Los bancos laterales se comparten entre cortes. Solo la cubierta nace en 1946.
const primera = Math.PI / 2
const laterales = [tribuna(16, -14, 0, 28, 10, 6, 6), tribuna(-13, 19, primera, 32, 10, 6, 6)]
const tribunas = etapas.map(({ nace, muere }) => {
  const ampliado = nace === 6
  const modulos = [
    tribuna(-7, -7, Math.PI / 4, 13, 8, 5, nace, !ampliado),
    tribuna(ampliado ? 43 : 39, -14, 0, ampliado ? 20 : 12, 8, 5),
    tribuna(-13, ampliado ? 58 : 48, primera, ampliado ? 40 : 20, 8, 5),
  ]
  return {
    huellas: { nace, muere, poligonos: [...modulos, ...laterales].map(m => m.planta) },
    partes: modulos.map(m => ({ ...m.parte, nace, muere })),
  }
})

export const yerbera = Object.freeze({
  id: 'estadio-san-agustin', nombre: 'Stadium San Agustín', ...marco, nace: 5, muere: 0,
  planta: [], plantaPorEpoca: tribunas.map(t => t.huellas), solarCompleto: true, poligonoConcavo: true,
  suprimePorEpoca: etapas, sinArbolesPorEpoca: etapas,
  partes: [
    ...etapas.map(({ poligono, nace, muere }) =>
      sueloDeCapa(marco, [[poligono.flat()]], { nace, muere, color: CESPED, mat: MAT_JARDIN })),
    ...diamante,
    ...laterales.map(m => m.parte),
    ...tribunas.flatMap(t => t.partes),
  ],
  fuente: 'Planos DCN de 1936 y 1946, Stadium San Agustín. Magallanes, contra viento y marea, pp. 72 y 186 (docs/yerbera.md).',
  verificar: [
    'Linderos aproximados, especialmente al sur. Home al noroeste inferido. El diamante es un símbolo, sin medidas locales.',
    'Tribunas esquemáticas según la monografía de San Agustín y la foto de la p. 186. Posiciones, alturas y cubiertas inferidas.',
  ],
})
