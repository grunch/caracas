/**
 * Los atributos de los hitos, en menos bytes (#614, fase 2.1). Del lienzo salen todos en float32 (84 bytes por
 * vértice, y en 1946 son 2,4 millones de vértices: 207 MB de GPU); acá pasan a un tipo más chico los que no
 * pierden nada que se vea:
 * - `normales`: bytes con signo, normalizados (−127…127 → −1…1): la dirección queda a menos de medio grado.
 * - `vidas`: bytes (épocas 0…6), exactas.
 * - `hitos` (aHito): enteros de 16 bits. Semilla, material y apoyo ya eran enteros; la distancia a la plaza va
 *   al metro (la usa la ola, que mide cientos de metros de ancho, y es la misma en todos los vértices de un hito).
 * Tres.js entrega los enteros sin normalizar como float al shader, que no cambia (src/hitos/material.js).
 *
 * No se tocan: `posiciones`; `colores`, que además de colores lleva parámetros (hasta 421, y negativos); `uvs`,
 * en metros (±200) y leídas con fract() al milímetro; ni `anclas`, que deciden a qué altura del terreno se apoya
 * cada vértice.
 */
export const BYTES_POR_VERTICE = Object.freeze({ antes: 84, ahora: 61 })

const MAX_U8 = 255
const MAX_U16 = 65535
const MAX_I8 = 127

function enteros(origen, Tipo, maximo, nombre, redondear = () => false) {
  const destino = new Tipo(origen.length)
  for (let i = 0; i < origen.length; i++) {
    const v = redondear(i) ? Math.round(origen[i]) : origen[i]
    if (!Number.isInteger(v) || v < 0 || v > maximo) throw new Error(`hitos: ${nombre}[${i}] = ${origen[i]} no cabe en ${Tipo.name}`)
    destino[i] = v
  }
  return destino
}

/** Los mismos datos de construirHitos con `normales`, `vidas` e `hitos` en tipos chicos; no cambia los que recibe. */
export function compactarHitos(datos) {
  const normales = new Int8Array(datos.normales.length)
  for (let i = 0; i < normales.length; i++) normales[i] = Math.round(Math.max(-1, Math.min(1, datos.normales[i])) * MAX_I8)
  return {
    ...datos,
    normales,
    vidas: enteros(datos.vidas, Uint8Array, MAX_U8, 'vida'),
    // (de aHito solo se redondea la distancia, la primera de cada cuatro)
    hitos: enteros(datos.hitos, Uint16Array, MAX_U16, 'aHito', (i) => i % 4 === 0),
  }
}
