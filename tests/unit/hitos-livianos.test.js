// Los hitos livianos (#422, Fase A4): lo que el hilo de la página lee de cada hito, sin sus `partes`, para que
// los datos de la geometría no viajen en el JS de entrada. Tienen que dar exactamente lo mismo que los completos.
// Las huellas (qué techos y árboles quita cada hito) no hacen falta hasta que llegan las casas: van aparte, en
// src/hitos/huellas.js, que la página pide con import() al arrancar.
import { describe, expect, test } from 'vitest'
import { HITOS } from '../../src/hitos/datos/index.js'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { HITOS_CON_HUELLAS } from '../../src/hitos/huellas.js'
import {
  CAMPOS_LIVIANOS, CAMPOS_HUELLAS, CAMPOS_AL_ABRIR, CAMPOS_CON_HUELLAS, LIVIANOS_AL_ABRIR, LIVIANOS_CON_HUELLAS,
  livianoDe, seLeeAlAbrir, hitosLivianosDeJSON, codigoDeHitosLivianos,
} from '../../src/hitos/livianos-lib.js'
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
import { CEMENTERIOS_EXTRANJEROS } from '../../src/hitos/datos/cementerios-extranjeros.js'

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
  test('un liviano por cada hito que la página lee al abrir, en el mismo orden, sin partes', () => {
    expect(HITOS_LIVIANOS.map((h) => h.id)).toEqual(HITOS.filter(seLeeAlAbrir).map((h) => h.id))
    expect(HITOS_LIVIANOS.every((h) => !('partes' in h))).toBe(true)
    expect(Object.isFrozen(HITOS_LIVIANOS)).toBe(true)
  })

  test('no traen las huellas: esas llegan después, con src/hitos/huellas.js', () => {
    const conHuella = HITOS_LIVIANOS.filter((h) => CAMPOS_HUELLAS.some((c) => c in h)).map((h) => h.id)
    expect(conHuella).toEqual([])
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
      ...[cementerioSur, ...puentesGuaire, ...CEMENTERIOS_EXTRANJEROS].flatMap((h) => poligonosConVida(h, 'sueloPropio').map((z) => ({ id: h.id, ...z }))),
    ]
    const ahora = suelosDelShader(HITOS_LIVIANOS).map(({ h, ...z }) => ({ id: h.id, ...z }))
    expect(ahora).toEqual(antes)
  })
})

describe('seLeeAlAbrir: un hito que no es un lugar no se baja al abrir', () => {
  const pieza = { id: 'pieza', nombre: 'Pieza', x: 1, y: 2, eje: [1, 0], nace: 1, muere: 0, enBuscador: [] }

  test('sin lugares en el buscador, terraza ni suelo propio, no se lee', () => {
    expect(seLeeAlAbrir(pieza)).toBe(false)
  })

  test('se lee si es un lugar, o si trae terraza o suelo propio', () => {
    const { enBuscador, ...lugar } = pieza
    expect(seLeeAlAbrir(lugar)).toBe(true)
    expect(seLeeAlAbrir({ ...pieza, enBuscador: [{ id: 'l', nombre: 'L', x: 1, y: 2 }] })).toBe(true)
    for (const campo of ['terraza', 'sueloPropio', 'sueloPropioPorEpoca']) expect(seLeeAlAbrir({ ...pieza, [campo]: [] })).toBe(true)
  })

  test('el módulo del build tampoco lo lleva, y las huellas sí', () => {
    const lugar = { ...pieza, id: 'lugar', enBuscador: undefined }
    expect(codigoDeHitosLivianos([lugar, pieza])).not.toContain('pieza')
    expect(codigoDeHitosLivianos([lugar, pieza], LIVIANOS_CON_HUELLAS)).toContain('pieza')
  })
})

describe('los campos: al abrir y con las huellas', () => {
  test('las huellas y los de abrir se reparten los campos livianos, sin repetir ninguno', () => {
    expect([...CAMPOS_AL_ABRIR, ...CAMPOS_HUELLAS].sort()).toEqual([...CAMPOS_LIVIANOS].sort())
    expect(CAMPOS_AL_ABRIR.filter((c) => CAMPOS_HUELLAS.includes(c))).toEqual([])
  })

  test('las huellas son lo que quita techos y árboles, y no lo que usan el terreno, el shader, las marcas o el buscador', () => {
    expect(CAMPOS_HUELLAS).toEqual(expect.arrayContaining(['suprime', 'suprimePorEpoca', 'sinArboles', 'sinArbolesPorEpoca']))
    for (const c of ['id', 'nombre', 'x', 'y', 'eje', 'nace', 'muere', 'terraza', 'sueloPropio', 'sueloPropioPorEpoca']) {
      expect(CAMPOS_AL_ABRIR).toContain(c)
    }
  })

  test('livianoDe deja solo los campos que se le piden', () => {
    // Arrange
    const hito = { id: 'h', x: 1, suprime: [[[0, 0], [1, 0], [1, 1]]], partes: [] }

    // Act
    const alAbrir = livianoDe(hito, CAMPOS_AL_ABRIR)
    const conHuellas = livianoDe(hito, CAMPOS_LIVIANOS)

    // Assert
    expect(alAbrir).toEqual({ id: 'h', x: 1 })
    expect(conHuellas).toEqual({ id: 'h', x: 1, suprime: hito.suprime })
  })
})

describe('HITOS_CON_HUELLAS (src/hitos/huellas.js)', () => {
  test('un hito por hito, en el mismo orden, sin partes y congelados', () => {
    expect(HITOS_CON_HUELLAS.map((h) => h.id)).toEqual(HITOS.map((h) => h.id))
    expect(HITOS_CON_HUELLAS.every((h) => !('partes' in h))).toBe(true)
    expect(Object.isFrozen(HITOS_CON_HUELLAS)).toBe(true)
  })

  test('las zonas que suprimen techos son las mismas', () => {
    expect(zonasDeSupresion(HITOS_CON_HUELLAS)).toEqual(zonasDeSupresion(HITOS))
  })

  test('las zonas sin árboles son las mismas', () => {
    const zonas = (hitos) => hitos.flatMap((h) => poligonosConVida(h, 'sinArboles'))
    expect(zonas(HITOS_CON_HUELLAS)).toEqual(zonas(HITOS))
  })

  test('solo traen el id, la vida y las huellas: lo de abrir no se baja dos veces', () => {
    expect(CAMPOS_CON_HUELLAS).toEqual(['id', 'nace', 'muere', ...CAMPOS_HUELLAS])
    expect(HITOS_CON_HUELLAS.flatMap((h) => Object.keys(h)).filter((c) => !CAMPOS_CON_HUELLAS.includes(c))).toEqual([])
    expect(HITOS_CON_HUELLAS).toEqual(HITOS.map((h) => livianoDe(h, CAMPOS_CON_HUELLAS)))
  })
})

describe('el JSON de los livianos (lo que el build mete en el JS de entrada)', () => {
  test('ida y vuelta por JSON da los mismos hitos livianos', () => {
    // Arrange
    const texto = JSON.stringify(HITOS.filter(seLeeAlAbrir).map((h) => livianoDe(h, CAMPOS_AL_ABRIR)))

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

  test('el módulo generado de las huellas exporta HITOS_CON_HUELLAS igual al de los datos', async () => {
    // Arrange
    const codigo = codigoDeHitosLivianos(HITOS, LIVIANOS_CON_HUELLAS)
    const url = new URL('../../src/hitos/livianos-lib.js', import.meta.url).href

    // Act
    const modulo = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(codigo.replace('./livianos-lib.js', url))}`)

    // Assert
    expect(modulo.HITOS_CON_HUELLAS).toEqual(HITOS_CON_HUELLAS)
    expect(modulo.HITOS_LIVIANOS).toBeUndefined()
  })

  test('sin opciones, el módulo es el de abrir', () => {
    expect(codigoDeHitosLivianos([{ id: 'a', suprime: [] }])).toBe(codigoDeHitosLivianos([{ id: 'a', suprime: [] }], LIVIANOS_AL_ABRIR))
    expect(codigoDeHitosLivianos([{ id: 'a', suprime: [] }])).not.toContain('suprime')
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

  test('en el build reemplaza también el módulo de las huellas, con ellas', async () => {
    // Arrange
    const plugin = hitosLivianosVite()

    // Act
    const codigo = await plugin.load(ruta.replace('livianos.js', 'huellas.js'))

    // Assert
    expect(codigo).toContain('export const HITOS_CON_HUELLAS = hitosLivianosDeJSON(')
    expect(codigo).toContain('sinArboles')
    expect(codigo).not.toContain('datos/index.js')
    expect(codigo).not.toContain('partes')
  })

  test('el de abrir no lleva las huellas, y el de las huellas sí', async () => {
    // Arrange: así aparece una clave dentro del JSON escrito como texto en el módulo
    const clave = (c) => `\\"${c}\\":`

    // Act
    const alAbrir = await hitosLivianosVite().load(ruta)
    const huellas = await hitosLivianosVite().load(ruta.replace('livianos.js', 'huellas.js'))

    // Assert
    for (const c of CAMPOS_HUELLAS) expect(alAbrir).not.toContain(clave(c))
    for (const c of ['suprime', 'sinArboles', 'suprimePorEpoca', 'sinArbolesPorEpoca']) expect(huellas).toContain(clave(c))
  })

  test('no toca los demás módulos', async () => {
    const plugin = hitosLivianosVite()
    expect(await plugin.load(ruta.replace('livianos.js', 'malla.js'))).toBeNull()
  })

  test('en el servidor de desarrollo deja el módulo tal cual', () => {
    expect(hitosLivianosVite().apply).toBe('build')
  })
})

test('las columnas incompletas distinguen una propiedad ausente, null y cero', async () => {
  const hitos = [{id: 'a', muere: 0}, {id: 'b'}, {id: 'c', muere: null}]
  const codigo = codigoDeHitosLivianos(hitos)
  const url = new URL('../../src/hitos/livianos-lib.js', import.meta.url).href
  const modulo = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(codigo.replace('./livianos-lib.js', url))}`)
  expect(modulo.HITOS_LIVIANOS).toStrictEqual(hitos)
})
