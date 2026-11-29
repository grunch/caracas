import { TONO, caja, cornisa, cupula, tronco, vano } from './piezas.js'

/**
 * El Hotel Majestic (1930-1949), frente a la plaza Monagas y el Teatro Municipal (#103). El solar viene de las
 * medidas publicadas por la FAC (33,96 m de frente a la plaza por 13,93 m sobre la calle Sur 4, 473 m²); el
 * alzado, de la fotografía de Willem van de Poll de 1948 (fuentes/imagenes/1948-commons-hotel-majestic):
 * planta baja comercial con arcos, cuatro pisos de vanos regulares con balcones y la torre cupulada en la
 * esquina de la calle Sur 4, que remata el conjunto. Ninguna altura está medida: los 17,6 m del cuerpo y la
 * torre son interpretativos. Balcones, toldos y la figura del remate no se modelan (pocos triángulos).
 * En el marco local: `x` corre por el frente (a de los datos) y `z` hacia el sur (b); el frente da al sur.
 */
export function hotelMajestic(p, { frente = 33.5, fondo = 13.5 } = {}) {
  const pisos = 4
  const altoPB = 4.4
  const altoPiso = 3.3
  const alto = altoPB + pisos * altoPiso // 17,6 m
  caja(p, { ancho: frente, fondo, alto, color: TONO.CAL })
  caja(p.en(0, alto, 0), { ancho: frente + 0.9, fondo: fondo + 0.9, alto: 0.4, color: TONO.PIEDRA_CLARA, flota: true })
  cornisa(p.mirando(0, altoPB, fondo / 2, 0, 1), { largo: frente, ancho: 0.25, vuelo: 0.2 })

  // Frente sur, a la plaza: arcos comerciales abajo y cuatro pisos de vanos regulares (la foto muestra el ritmo).
  const sur = fondo / 2 + 0.04
  for (let i = 0; i < 6; i++) {
    const x = -13.75 + i * 5.5
    vano(p.mirando(x, 0, sur, 0, 1), { ancho: 2.4, alto: 3.5, arco: true })
  }
  const este = frente / 2 + 0.04
  for (let n = 1; n <= pisos; n++) {
    const y = altoPB + (n - 1) * altoPiso + 0.7
    for (let i = 0; i < 7; i++) vano(p.mirando(-13.2 + i * 4.4, y, sur, 0, 1), { ancho: 1.5, alto: 2.3, arco: false })
    // Costado este, sobre la calle Sur 4: tres vanos por piso.
    for (let i = -1; i <= 1; i++) vano(p.mirando(este, y, i * 4.2, 1, 0), { ancho: 1.5, alto: 2.3, arco: false })
  }

  // La torre de la esquina sureste (plaza × Sur 4): tambor redondo con óculos y media naranja, el símbolo del hotel.
  const torre = p.en(frente / 2 - 2.7, 0, fondo / 2 - 2.7)
  const altoTambor = 5.6
  tronco(torre.en(0, alto - 2.4, 0), { radio: 2.7, alto: altoTambor, lados: 12, color: TONO.CAL, flota: true })
  for (const [da, db] of [[0, 1], [1, 0]]) {
    vano(torre.mirando(da * 2.66, alto + 1.6, db * 2.66, da, db), { ancho: 1.1, alto: 1.1 })
  }
  cupula(torre.en(0, alto - 2.4 + altoTambor, 0), { radio: 2.85, alto: 2.7, lados: 12, color: TONO.COBRE })
}
