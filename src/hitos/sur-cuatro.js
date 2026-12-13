import { caja, cuerpo, escalinata, tronco, vano, verja, TONO } from './piezas.js'

// Los frentes dan a +z. Los paños van sobre las caras de los cuerpos macizos.
function bloque(p, x, y, z, ancho, alto, fondo, color) {
  caja(p.en(x, y, z), { ancho, alto, fondo, color })
}

function paño(p, x, y, z, ancho, alto, color, arco = false) {
  vano(p.en(x, y, z), { ancho, alto, color, arco })
}

function casa(p, ancho, fondo) {
  cuerpo(p.en(0, 0, 11 - fondo / 2), {
    largo: ancho, ancho: fondo, alto: 6.6, altoTecho: 1.8, alero: 0, color: 0xe2b17b,
  })
  for (const x of [-4, -2, 0, 2, 4]) {
    paño(p, x, x ? .8 : 0, 11, x ? 1.1 : 1.6, x ? 1.9 : 2.9, TONO.MADERA)
    paño(p, x, 3.6, 11, 1.2, 2.3, TONO.COBRE)
  }
  bloque(p, 0, 3.3, 11.3, 10.4, .25, .8, TONO.CAL)
  verja(p.en(-5.15, 3.55, 11.7), { largo: 10.3, alto: .96 })
}

// La Guía describe el arco, los dos resaltes, cuatro columnas y la escalinata.
function ayacucho(p) {
  bloque(p, 0, 0, 6, 22, 13.7, 6)
  paño(p, 0, 0, 9, 12.8, 13.1, TONO.PIEDRA_CLARA, true)
  paño(p, 0, 0, 9.08, 11.6, 12.5, TONO.VANO, true)
  // Montantes de la luneta y puertas del vestíbulo detrás de la columnata.
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.2
    paño(p, x, 7.25, 9.17, .13, Math.sqrt(5.8 ** 2 - x ** 2) - .56, TONO.CAL_SOMBRA)
    paño(p, x, 1, 9.17, .96, 4.4, TONO.MADERA)
    paño(p, x, 2, 9.25, .71, 3.1, TONO.COBRE)
  }
  for (const lado of [-1, 1]) {
    const x = lado * 8.5
    bloque(p, x, 0, 10, 5, 13.7, 2)
    for (const y of [.9, 6.6]) {
      paño(p, x, y, 11, 2.9, 4.9, TONO.CAL_SOMBRA, true)
      paño(p, x, y, 11.08, 2.3, 4.6, TONO.MADERA, true)
    }
    bloque(p, x, 12, 10, 5, .45, 2.4, TONO.PIEDRA_CLARA)
    for (const a of [2, 5]) {
      const eje = p.en(lado * a, 0, 9.85)
      tronco(eje.en(0, 1, 0), { radio: .48, radioArriba: .38, alto: 5.25 })
      for (const y of [.85, 6.2]) bloque(eje, 0, y, 0, 1.16, .45, 1.16)
    }
  }
  bloque(p, 0, 6.65, 9.9, 12, .6, 1.6, TONO.CAL_SOMBRA)
  bloque(p, 0, 13.7, 7, 22, .5, 8.5, TONO.CAL_SOMBRA)
  escalinata(p.en(0, 1.02, 9.2), { ancho: 12, peldaños: 9, huella: .37 })
}

// Letras de la marquesina en una retícula de 3 × 5. Cada fila usa tres bits.
function rotulo(p) {
  //                C        O        N        T        I        N        E        N        T        A        L
  const letras = ['74447', '75557', '55755', '72222', '72227', '55755', '74647', '55755', '72222', '25755', '44447']
  for (const [i, letra] of letras.entries()) {
    for (let j = 0; j < 5; j++) {
      for (let k = 0; k < 3; k++) {
        if (letra[j] & (4 >> k)) paño(p, (i - 5) * 1.1 + (k - 1) * .23, 4.55 - .17 * j, 12.58, .23, .17, TONO.HIERRO)
      }
    }
  }
}

// Interpretación del Continental. No se atribuye la marquesina a una reforma concreta.
function cine(p) {
  const verde = 0x226366, oro = 0xe6ad48
  bloque(p, 0, 0, 6.5, 22, 10.6, 7, 0xedcf98)
  for (const lado of [-1, 1]) {
    for (const y of [5.3, 7.8]) {
      paño(p, lado * 7.4, y, 10, 6.8, 1.6, verde)
      for (const a of [5.4, 7.4, 9.4]) paño(p, lado * a, y, 10.1, .18, 1.6, TONO.CAL)
    }
  }
  for (const [ancho, alto, z, color] of [[8, 12, 10, TONO.CAL], [5.6, 13.6, 10.25, verde], [3, 15, 10.5, verde]]) {
    bloque(p, 0, 0, z, ancho, alto, 1, color)
  }
  for (const x of [-1, 0, 1]) bloque(p, x, 5, 11, .32, 10.3 - Math.abs(x), .5, oro)
  for (let i = -4; i <= 4; i++) {
    const z = Math.abs(i) < 2 ? 11 : 10
    paño(p, i * 2.4, 0, z, 2, 3.4, TONO.HIERRO)
    paño(p, i * 2.4, .6, z + .08, 1.6, 2.3, TONO.COBRE)
  }
  bloque(p, 0, 3.55, 11, 19, 1.5, 3, verde)
  paño(p, 0, 3.8, 12.5, 18.8, 1, TONO.VIDRIO)
  rotulo(p)
  for (const y of [3.55, 4.85]) bloque(p, 0, y, 11, 19.3, .2, 3.3, oro)
}

export function surCuatro(p, { id, ancho, fondo }) {
  if (id === 'casa-sur-4-22') return casa(p, ancho, fondo)
  // Sala de cubierta a dos aguas detrás del vestíbulo.
  cuerpo(p.en(0, 0, 3 - (fondo - 8) / 2), {
    largo: ancho, ancho: fondo - 8, alto: 9, altoTecho: 2, alero: 0, teja: TONO.ZINC,
  })
  if (id === 'teatro-ayacucho') ayacucho(p)
  else cine(p)
}
