import { MAT } from '../lienzo.js'
import { plazoletas, salidas } from '../../corredores.js'
import { MARCO_TRANVIAS, franjaDeEje } from './tranvias.js'
import { contornoDeEje } from './caminos-1889.js'
import { rectanguloPx } from './marco.js'
import { aMetrosDelMarco, triangularEnMarco } from './trazado-suelo.js'
import { ejesDCN } from './tranvias-dcn.js'
import { EJES } from './tranvias-vias.js'

const fuente = 'Razetti 1911 y hojas DCN de 1936 y 1946. Lectura y límites en docs/corredores.md'
const vida = (año) => (año === 1911 ? { nace: 4, muere: 5 } : { nace: 5, muere: 0 })
// No se conoce la extensión de la obra de 1919. Solo se ilustra San Martín
// donde el plano permite medir su sección, sin prolongarla hasta la plaza.
const macadam = id => ['san-martin', 'san-martin-razetti', 'san-martin-suroeste'].includes(id)
const obras = 'https://benemeritojuanvicentegomez.blogspot.com/2015/03/obras-publicas-del-gral-juan-vicente.html'
const mismoPunto = ([a, b], [c, d]) => a === c && b === d
/** Los vecinos de una franja en sus extremos: el punto de al lado en la que llega y en la que sigue. */
const vecinosDe = (eje) => ({
  antes: salidas.find((s) => mismoPunto(s[4].at(-1), eje[0]))?.[4].at(-2),
  despues: salidas.find((s) => mismoPunto(s[4][0], eje.at(-1)))?.[4][1],
})
const calles = salidas
  .map(([id, nombre, año, ancho, eje]) => ({
    id: 'salida-' + id,
    nombre,
    ...MARCO_TRANVIAS,
    ...vida(año),
    planta: [],
    transitable: true,
    sinArboles: [contornoDeEje(eje, ancho / 2)],
    partes: [
      {
        tipo: 'suelo',
        alto: 0.09,
        color: año === 1911 ? 0xb39a72 : macadam(id) ? 0x978775 : 0x918b80,
        mat: macadam(id) ? MAT.MACADAM : MAT.LISO,
        triangulos: franjaDeEje(MARCO_TRANVIAS, eje, ancho, 18, vecinosDe(eje)),
      },
    ],
    fuente: macadam(id) ? fuente + '. Macadam en 1919, ' + obras : fuente,
    verificar: ['Sección interpolada entre muestras. Continuidad hasta 1946 estimada.',
      ...(macadam(id) ? ['Firme inferido en 1936 y 1946.'] : [])],
  }))

// El contorno de la plazoleta, con el mismo suelo que las avenidas de 1936; el cuadrado del medio queda fuera.
const plazas = plazoletas.map(([id, nombre, año, [contorno, ...huecos]]) => ({
  id: 'plazoleta-' + id,
  nombre,
  ...MARCO_TRANVIAS,
  ...vida(año),
  planta: [],
  transitable: true,
  sinArboles: [contorno],
  partes: [
    {
      tipo: 'suelo',
      alto: 0.09,
      color: 0x918b80,
      triangulos: triangularEnMarco(MARCO_TRANVIAS, [contorno, ...huecos].map((anillo) => anillo.flat())),
    },
  ],
  fuente,
  verificar: ['Contorno leído por el medio de las líneas del plano de 1936. Continuidad hasta 1946 estimada.'],
}))

// Nave occidental de 1911 ajustada hacia el norte para despejar el lecho.
export const galpones = [
  [1911, 4652, 8542, 27.5, 17.6, -6.7],
  [1911, 4546, 8661, 64.5, 14.1, -29.7],
  [1911, 4734, 8680, 84, 20, -11],
  [1936, 4390, 8750, 40, 10, -53],
  [1936, 4760, 8817, 116, 16, -9],
  [1936, 4925, 8567, 45, 36, -6],
].map(([año, x, y, largo, ancho, grados], i) => {
  const r = (grados * Math.PI) / 180,
    marco = { x, y, eje: [Math.cos(r), Math.sin(r)] }
  const planta = [rectanguloPx(marco, largo, ancho)]
  return {
    id: 'nave-palo-' + i,
    nombre: 'Nave de Palo Grande',
    ...marco,
    ...vida(año),
    planta,
    suprime: planta,
    sinArboles: planta,
    solarCompleto: true,
    partes: [
      {
        tipo: 'cuerpo',
        largo,
        ancho,
        alto: 6,
        altoTecho: 2,
        techo: 'cuatro',
        teja: 0x7c8382,
        ventanas: { n: Math.round(largo / 6), y: 2, ancho: 1.8, alto: 2, arco: false },
      },
    ],
    fuente,
    verificar: ['Volumen aproximado. No se conoce la altura ni la función de cada nave.'],
  }
})

// Un tramo representativo del acceso al Hospital Vargas. Cada época usa su eje.
const cables = [
  [1911, EJES[1911][0]],
  [1936, ejesDCN.vargas.slice(-2)],
].map(([año, eje]) => ({
  id: 'hilo-vargas-' + año,
  nombre: 'Tendido del tranvía',
  x: eje[0][0],
  y: eje[0][1],
  eje: [1, 0],
  ...vida(año),
  planta: [],
  transitable: true,
  fuente,
  verificar: ['Apoyos y altura esquemáticos.'],
  partes: [{ tipo: 'hiloTranvia', puntos: eje.map(aMetrosDelMarco({ x: eje[0][0], y: eje[0][1], eje: [1, 0] })) }],
}))

export const corredores = [...calles, ...plazas, ...galpones, ...cables]
