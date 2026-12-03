/**
 * #448: once árboles de monte morían en las riberas del Guaire sin hito que los tape.
 *
 * El invariante que se mide acá: un árbol que viviría en la época `e` y que la supresión deja muerto tiene que
 * estar bajo la zona de **algún** hito en pie en esa época. Las reservas de cauce de los puentes se iban con el
 * puente, pero el árbol que habían matado no volvía, porque su vida era un solo tramo [nace, muere).
 */
import { describe, test, expect } from 'vitest'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { poligonosConVida } from '../../src/hitos/datos/fases-geometricas.js'
import { visibleEn } from '../../src/epocas.js'

const EPOCAS = [0, 1, 2, 3, 4, 5, 6]
const cuadrado = (x, y, lado) => [[x, y], [x + lado, y], [x + lado, y + lado], [x, y + lado]]

/** Los datos de arboles.bin de unos árboles { x, y, nace, muere, silvestre }. */
function arbolesDe(arboles) {
  const n = arboles.length
  const campo = (f, Tipo) => Tipo.from(arboles.map(f))
  return {
    n,
    x: campo((a) => a.x, Uint16Array), y: campo((a) => a.y, Uint16Array),
    radio: campo(() => 3, Float32Array),
    nace: campo((a) => a.nace ?? 0, Uint16Array), muere: campo((a) => a.muere ?? 0, Uint16Array),
    silvestre: campo((a) => (a.silvestre ?? 1), Uint8Array),
  }
}

/** Las posiciones de los árboles en pie en la época `e` (hay una instancia por tramo de vida). */
function arbolesEnPie(datos, e) {
  const vivos = []
  for (let i = 0; i < datos.n; i++) {
    if (visibleEn(datos.nace[i], datos.muere[i], e)) vivos.push(`${datos.x[i]},${datos.y[i]}`)
  }
  return vivos
}

/** Las épocas en que un árbol que viviría queda muerto sin ninguna zona en pie que lo tape (#448). */
function epocasSinDueño(datos, hitos) {
  const zonas = hitos.flatMap((h) => poligonosConVida(h, 'sinArboles'))
  const salida = suprimirArbolesDeHitos(datos, hitos)
  const huerfanas = []
  for (let i = 0; i < datos.n; i++) {
    const punto = [datos.x[i], datos.y[i]]
    for (const e of EPOCAS) {
      if (!visibleEn(datos.nace[i], datos.muere[i], e)) continue
      if (arbolesEnPie(salida, e).includes(`${punto[0]},${punto[1]}`)) continue
      const tapado = zonas.some((z) => z.desde <= e && (!z.hasta || z.hasta > e) && puntoEnPoligono(punto, z.poligono))
      if (!tapado) huerfanas.push({ arbol: i, epoca: e })
    }
  }
  return huerfanas
}

describe('un árbol de monte bajo la reserva de un puente que muere', () => {
  // un puente con su reserva de cauce: nace en la época 1 y muere en la 4
  const puente = { nace: 1, muere: 4, sinArboles: [cuadrado(0, 0, 10)] }
  const DEL_GUAIRE = { x: 5, y: 5, nace: 0, muere: 0, silvestre: 1 }

  test('muere mientras el puente está en pie y vuelve cuando el puente ya no está', () => {
    // Arrange
    const datos = arbolesDe([DEL_GUAIRE])

    // Act
    const salida = suprimirArbolesDeHitos(datos, [puente])

    // Assert
    expect(EPOCAS.map((e) => arbolesEnPie(salida, e).length)).toEqual([1, 0, 0, 0, 1, 1, 1])
  })

  test('no deja ninguna época sin dueño: ningún árbol muerto sin zona en pie que lo tape', () => {
    // Arrange: uno bajo la reserva, uno fuera de ella y uno que ya moría antes de que el puente se vaya
    const datos = arbolesDe([DEL_GUAIRE, { x: 50, y: 50 }, { x: 6, y: 6, nace: 0, muere: 3 }])

    // Act
    const huerfanas = epocasSinDueño(datos, [puente])

    // Assert
    expect(huerfanas).toEqual([])
  })

  test('la reserva del hito que no muere se queda el árbol para siempre', () => {
    // Arrange
    const datos = arbolesDe([DEL_GUAIRE])

    // Act
    const salida = suprimirArbolesDeHitos(datos, [{ nace: 2, muere: 0, sinArboles: [cuadrado(0, 0, 10)] }])

    // Assert
    expect(EPOCAS.map((e) => arbolesEnPie(salida, e).length)).toEqual([1, 1, 0, 0, 0, 0, 0])
    expect(epocasSinDueño(datos, [{ nace: 2, muere: 0, sinArboles: [cuadrado(0, 0, 10)] }])).toEqual([])
  })

  test('el árbol que nace con la reserva en pie espera a que se vaya, sin instancia de más', () => {
    // Arrange: nace en la época 2, con el puente (1–4) ya en pie
    const datos = arbolesDe([{ x: 5, y: 5, nace: 2, muere: 0 }])

    // Act
    const salida = suprimirArbolesDeHitos(datos, [puente])

    // Assert
    expect(salida.n).toBe(1)
    expect(EPOCAS.map((e) => arbolesEnPie(salida, e).length)).toEqual([0, 0, 0, 0, 1, 1, 1])
  })
})
