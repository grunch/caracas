import { describe, test, expect } from 'vitest'
import { temploMasonico, MARCO, CUERPO, JARDIN_M, ALTO_M, PISOS, ALTO_COLUMNAS_M, PLANTA, RESERVA } from '../../src/hitos/datos/templo-masonico.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)

// Lo leído en el plano DCN de 1936 (docs/templo-masonico-georreferencia.json): las cuatro esquinas del contorno
// del edificio, en píxeles del mosaico.
const ESQUINAS_PX = { noroeste: [9383.6, 6127.4], noreste: [9443.1, 6141.7], sureste: [9424.3, 6245.7], suroeste: [9361.4, 6235.7] }
// Las dos esquinas con nombre de la calle del frente (tools/geo/esquinas/1936-esquinas.json).
const JESUITAS_PX = [9189.5, 6229.0]
const MATURIN_PX = [9451.5, 6271.6]

const [ux, uy] = MARCO.eje
const aPixeles = (a, b) => [MARCO.x + (a * ux - b * uy) / PLANO.metro, MARCO.y + (a * uy + b * ux) / PLANO.metro]
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const altos = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) altos.push(datos.posiciones[i * 3 + 1])
  }
  return altos
}
const zonas = () => zonasDeSupresion([temploMasonico])
const reservadoEn = (punto, epoca) => zonas().some((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca) && puntoEnPoligono(punto, z.poligono))

describe('el Gran Templo Masónico está en el mapa desde 1889 (#336)', () => {
  test('está en HITOS una sola vez y pasa la validación', () => {
    expect(HITOS.filter((h) => h.id === 'templo-masonico')).toEqual([temploMasonico])
    expect(validarHitos([temploMasonico], PLANO)).toEqual([])
  })

  test('tiene planta para la regla R13 (specs/13)', () => {
    const conPlanta = hitosConPlanta().filter((h) => h.id === 'templo-masonico')
    expect(conPlanta).toHaveLength(1)
    expect(conPlanta[0].planta.length).toBeGreaterThan(0)
  })

  test('no hay geometría antes de 1889 y sí de 1889 en adelante', () => {
    expect([temploMasonico.nace, temploMasonico.muere]).toEqual([3, 0])
    for (const epoca of [1, 2]) expect(alturasEn('templo-masonico', epoca), `época ${epoca}`).toEqual([])
    for (const epoca of [3, 4, 5, 6]) expect(alturasEn('templo-masonico', epoca).length, `época ${epoca}`).toBeGreaterThan(0)
  })

  test('el cuerpo llega a los 13,5 m publicados y nada sube por encima: la cúpula no se dibuja', () => {
    const cima = Math.max(...alturasEn('templo-masonico', 5))
    expect(cima).toBeGreaterThanOrEqual(ALTO_COLUMNAS_M)
    // la cornisa de la azotea remata el bloque: nada se levanta un metro por encima de los 13,5 m
    expect(cima).toBeLessThanOrEqual(ALTO_M + 1)
  })

  test('son dos pisos: la descripción de época dice «Tiene dos pisos»', () => {
    expect(PISOS).toBe(2)
    const palacio = temploMasonico.partes.find((p) => p.tipo === 'palacio')
    expect(palacio.pisos).toBe(2)
    expect(palacio.pisos * palacio.altoPiso).toBeCloseTo(ALTO_M, 5)
  })

  test('la portada no lleva frontón: las columnas sostienen una cornisa clásica', () => {
    const portico = temploMasonico.partes.find((p) => p.tipo === 'portico')
    expect(portico.conFronton).toBe(false)
    expect(portico.columnas).toBe(4)
    expect(portico.alto).toBe(ALTO_COLUMNAS_M)
  })
})

describe('la huella sale del contorno del plano de 1936', () => {
  test('el frente mide los 32 m publicados y el fondo medio, los 54 m del modelo', () => {
    expect(metros(ESQUINAS_PX.suroeste, ESQUINAS_PX.sureste)).toBeCloseTo(CUERPO.ancho, 0)
    // los dos fondos no son iguales (55,3 m el oeste y 52,9 m el este): el modelo toma el medio
    const oeste = metros(ESQUINAS_PX.noroeste, ESQUINAS_PX.suroeste)
    const este = metros(ESQUINAS_PX.noreste, ESQUINAS_PX.sureste)
    expect(Math.abs(oeste - este)).toBeGreaterThan(1)
    expect((oeste + este) / 2).toBeCloseTo(CUERPO.largo, 0)
  })

  test('las cuatro esquinas leídas caen dentro de la huella del modelo, con menos de 2 m de holgura', () => {
    // el rectángulo medio no calca el contorno: el muro oeste se abre unos 2 m en sus 55 m
    const centro = aPixeles(CUERPO.largo / 2, 0)
    for (const [nombre, px] of Object.entries(ESQUINAS_PX)) {
      const alCentro = metros(centro, px)
      const diagonal = Math.hypot(CUERPO.largo, CUERPO.ancho) / 2
      expect(alCentro, nombre).toBeLessThan(diagonal + 2)
    }
  })

  test('el templo está en el frente norte de la calle que va de Jesuitas a Maturín, contra Maturín', () => {
    const frente = aPixeles(0, 0)
    // el pie de la fachada está más cerca de Maturín que de Jesuitas, y a menos de media cuadra de ella
    expect(metros(frente, MATURIN_PX)).toBeLessThan(metros(frente, JESUITAS_PX))
    expect(metros(frente, MATURIN_PX)).toBeLessThan(50)
  })

  test('la reserva suma el jardín delantero y nunca llega a la calle del frente', () => {
    const [{ poligono }] = RESERVA.map((poligono) => ({ poligono }))
    expect(poligono).toHaveLength(4)
    // un punto en el medio del jardín está reservado desde 1889 y no antes
    const enElJardin = aPixeles(-JARDIN_M / 2, 0)
    expect(reservadoEn(enElJardin, 3)).toBe(true)
    for (const epoca of [1, 2]) expect(reservadoEn(enElJardin, epoca), `época ${epoca}`).toBe(false)
    // el borde de la calle, 1 m más al sur que el jardín, queda fuera
    expect(reservadoEn(aPixeles(-JARDIN_M - 1, 0), 5)).toBe(false)
  })

  test('la planta y la reserva son polígonos de cuatro esquinas dentro de la hoja', () => {
    for (const poligono of [...PLANTA, ...RESERVA]) {
      expect(poligono).toHaveLength(4)
      for (const [x, y] of poligono) {
        expect(x).toBeGreaterThan(0)
        expect(y).toBeGreaterThan(0)
        expect(x).toBeLessThan(PLANO.ancho)
        expect(y).toBeLessThan(PLANO.alto)
      }
    }
  })
})

describe('la marca y la ficha del templo', () => {
  const marca = () => normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find((m) => m.id === 'templo-masonico')
  const fila = () => MARCAS.find((m) => m.id === 'templo-masonico')

  test('la marca cuelga del hito y nace con él, en 1889', () => {
    expect(marca()).toBeTruthy()
    expect(marca().hito).toBe('templo-masonico')
    expect(marca().nace).toBe(3)
  })

  test('la marca cita el plano de 1889 y el de 1936', () => {
    expect(fila().fuente).toContain('1889')
    expect(fila().fuente).toContain('1936')
  })

  test('la ficha no usa Markdown ni jerga del repo: el panel la pinta con textContent', () => {
    const ficha = FICHAS['templo-masonico']
    expect(ficha).toBeTruthy()
    const todo = [...ficha.textos.map(([, t]) => t), ficha.hoy ?? '', ficha.dudas ?? ''].join(' ')
    expect(todo).not.toMatch(/\*\*|\[.+\]\(.+\)/)
    for (const jerga of ['issue', 'hito', 'commit', 'PR ']) expect(todo).not.toContain(jerga)
  })

  test('la ficha dice que el largo publicado no cuadra con el plano', () => {
    expect(FICHAS['templo-masonico'].dudas).toContain('68')
  })
})
