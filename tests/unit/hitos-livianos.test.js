// Los hitos livianos (#422, Fase A4): lo que el hilo de la página lee de cada hito, sin sus `partes`, para que
// los datos de la geometría no viajen en el JS de entrada. Tienen que dar exactamente lo mismo que los completos.
import { describe, expect, test } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { CAMPOS_LIVIANOS, livianoDe, hitosLivianosDeJSON, codigoDeHitosLivianos } from '../../src/hitos/livianos-lib.js'
import { hitosLivianosVite } from '../../tools/rendimiento/hitos-livianos-vite.mjs'
import { zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { poligonosConVida } from '../../src/hitos/datos/fases-geometricas.js'
import { terrazasDeHitos } from '../../src/relieve.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { suelosDelShader } from '../../src/hitos/suelos-propios.js'
import { hijosDios } from '../../src/hitos/datos/hijos-dios.js'
import { cementerioSur } from '../../src/hitos/datos/cementerio-sur.js'
import { puentesGuaire } from '../../src/hitos/datos/puentes-guaire.js'

const coords = { aMundo: (x, y) => ({ x: x * 0.5, z: y * 0.5 }) }

describe('livianoDe', () => {
  test('deja solo los campos que lee la página, sin las partes', () => {
    // Arrange
    const hito = { id: 'h', nombre: 'H', x: 1, y: 2, eje: [1, 0], nace: 2, muere: 0, partes: [{ tipo: 'prisma' }], fuente: 'f', verificar: 'v' }

    // Act
    const liviano = livianoDe(hito)

    // Assert
    expect(liviano).toEqual({ id: 'h', nombre: 'H', x: 1, y: 2, eje: [1, 0], nace: 2, muere: 0 })
    expect(Object.isFrozen(liviano)).toBe(true)
    expect(hito.partes).toHaveLength(1)
  })

  test('no inventa los campos que el hito no trae', () => {
    expect(Object.keys(livianoDe({ id: 'solo' }))).toEqual(['id'])
  })

  test('ningún campo liviano es la geometría', () => {
    expect(CAMPOS_LIVIANOS).not.toContain('partes')
    expect(CAMPOS_LIVIANOS).not.toContain('planta')
  })
})

describe('HITOS_LIVIANOS', () => {
  test('un liviano por hito, en el mismo orden, sin partes', () => {
    expect(HITOS_LIVIANOS.map((h) => h.id)).toEqual(HITOS.map((h) => h.id))
    expect(HITOS_LIVIANOS.every((h) => !('partes' in h))).toBe(true)
    expect(Object.isFrozen(HITOS_LIVIANOS)).toBe(true)
  })

  test('las zonas que suprimen techos son las mismas', () => {
    expect(zonasDeSupresion(HITOS_LIVIANOS)).toEqual(zonasDeSupresion(HITOS))
  })

  test('las zonas sin árboles son las mismas', () => {
    const zonas = (hitos) => hitos.flatMap((h) => poligonosConVida(h, 'sinArboles'))
    expect(zonas(HITOS_LIVIANOS)).toEqual(zonas(HITOS))
  })

  test('las terrazas son las mismas', () => {
    expect(terrazasDeHitos(HITOS_LIVIANOS, coords)).toEqual(terrazasDeHitos(HITOS, coords))
  })

  test('las marcas que apuntan a un hito salen iguales', () => {
    expect(normalizarMarcas(MARCAS, { hitos: HITOS_LIVIANOS, coords })).toEqual(normalizarMarcas(MARCAS, { hitos: HITOS, coords }))
  })

  test('los lugares del buscador son los mismos', () => {
    expect(lugaresDe(HITOS_LIVIANOS)).toEqual(lugaresDe(HITOS))
  })

  test('el shader del suelo tapa los mismos recintos que con los módulos de cada hito', () => {
    // la lista que armaba suelos-propios.js antes de leer los livianos
    const antes = [
      ...hijosDios.sueloPropio.map((poligono) => ({ id: hijosDios.id, poligono, desde: hijosDios.nace, hasta: hijosDios.muere })),
      ...[cementerioSur, ...puentesGuaire].flatMap((h) => poligonosConVida(h, 'sueloPropio').map((z) => ({ id: h.id, ...z }))),
    ]
    const ahora = suelosDelShader(HITOS_LIVIANOS).map(({ h, ...z }) => ({ id: h.id, ...z }))
    expect(ahora).toEqual(antes)
  })
})

describe('el JSON de los livianos (lo que el build mete en el JS de entrada)', () => {
  test('ida y vuelta por JSON da los mismos hitos livianos', () => {
    // Arrange
    const texto = JSON.stringify(HITOS.map(livianoDe))

    // Act
    const vuelta = hitosLivianosDeJSON(texto)

    // Assert
    expect(vuelta).toEqual(HITOS_LIVIANOS)
    expect(Object.isFrozen(vuelta)).toBe(true)
    expect(vuelta.every(Object.isFrozen)).toBe(true)
  })

  test('rechaza un número que JSON no puede llevar', () => {
    expect(() => codigoDeHitosLivianos([{ id: 'roto', x: Number.NaN }])).toThrow(/roto/)
  })

  test('el módulo generado exporta HITOS_LIVIANOS igual al de los datos', async () => {
    // Arrange
    const codigo = codigoDeHitosLivianos(HITOS)
    const url = new URL('../../src/hitos/livianos-lib.js', import.meta.url).href

    // Act
    const modulo = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(codigo.replace('./livianos-lib.js', url))}`)

    // Assert
    expect(modulo.HITOS_LIVIANOS).toEqual(HITOS_LIVIANOS)
  })
})

describe('el plugin del build', () => {
  const ruta = new URL('../../src/hitos/livianos.js', import.meta.url).pathname

  test('en el build reemplaza el módulo de los livianos por el JSON ya calculado', async () => {
    // Arrange
    const plugin = hitosLivianosVite()

    // Act
    const codigo = await plugin.load(ruta)

    // Assert
    expect(codigo).toContain('hitosLivianosDeJSON(')
    expect(codigo).not.toContain('datos/index.js')
    expect(codigo).not.toContain('partes')
  })

  test('no toca los demás módulos', async () => {
    const plugin = hitosLivianosVite()
    expect(await plugin.load(ruta.replace('livianos.js', 'malla.js'))).toBeNull()
  })

  test('en el servidor de desarrollo deja el módulo tal cual', () => {
    expect(hitosLivianosVite().apply).toBe('build')
  })
})
