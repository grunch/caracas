/**
 * Las tres casas coloniales del casco que van sin hito: marca, ficha y límite R9 registrado.
 *
 * La Casa de los Jesuitas (#381), la casa de la familia Miranda de Padre Sierra (#379) y la Casa del Conde
 * de San Javier (#380) son casas particulares: ningún plano del catálogo dibuja su huella con una planta a
 * escala, así que el rótulo cae sobre las casas genéricas de su manzana. R9
 * (specs/13-reglas-de-construccion.md) solo se cumple con la excepción escrita como límite «hito pendiente»
 * en specs/reglas/limites-<año>.json, uno por cada época en que la marca vive (specs/13 § 2.7, punto 7).
 * Este test comprueba las dos mitades: la marca con su ficha y su límite.
 *
 * El caso del Conde es distinto de los otros dos y por eso se prueba aparte: los planos de 1889 y 1911 sí
 * dibujan la masa del edificio que alojaba el Ministerio de Fomento y la Imprenta Nacional en ese ángulo,
 * pero ninguna fuente da una altura en metros ni una planta acotada, así que tampoco se modela.
 */
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, test } from 'vitest'

import { FICHAS } from '../../src/fichas-datos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { normalizarMarcas, vivaEn } from '../../src/marcas.js'
import { crearCoords } from '../../src/coords.js'
import { marcasDelMapa, tieneGeometria } from './escena-sin-navegador.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const rutaLimites = (año) => path.join(RAIZ, `specs/reglas/limites-${año}.json`)
const limites = (año) => (existsSync(rutaLimites(año)) ? JSON.parse(readFileSync(rutaLimites(año), 'utf8')).marcas : null)
const AÑO_DE_EPOCA = { 1: 1772, 2: 1843, 3: 1889, 4: 1911, 5: 1936, 6: 1946 }
const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const NORMALIZADAS = normalizarMarcas(MARCAS, { hitos: HITOS, coords: crearCoords(PLANO) })

/** id de la marca → épocas en que vive (1 = 1772 · 2 = 1843 · 3 = 1889 · 4 = 1911 · 5 = 1936 · 6 = 1946). */
const CASAS = {
  'casa-jesuitas': [1, 2, 3, 4, 5, 6],
  'casa-miranda': [1, 2, 3, 4, 5, 6],
  'casa-conde-san-javier': [1, 2, 3, 4],
}

/** La esquina de 1936 sobre la que cada casa está documentada, y a cuántos metros como mucho puede caer. */
const ESQUINAS = {
  'casa-jesuitas': { px: [9133.1, 6490.0], nombre: 'Veroes', hasta: 150 },
  'casa-miranda': { px: [8581.6, 6865.4], nombre: 'Padre Sierra', hasta: 60 },
  'casa-conde-san-javier': { px: [8626.0, 6668.5], nombre: 'El Conde', hasta: 60 },
}

describe('las casas coloniales del centro sin hito', () => {
  for (const [id, epocas] of Object.entries(CASAS)) {
    describe(id, () => {
      const marca = MARCAS.find((m) => m.id === id)

      test('tiene marca con punto propio, sin hito que la sostenga', () => {
        expect(marca, `falta la marca ${id}`).toBeDefined()
        expect(marca.hito, 'va sin hito: si algún día lo tiene, hay que retirar su límite R9').toBeUndefined()
        expect(HITOS.some((h) => h.id === id), `no debe haber un hito ${id}`).toBe(false)
        expect(Number.isFinite(marca.x) && Number.isFinite(marca.y), 'sin hito, la marca necesita x e y').toBe(true)
      })

      test('es una marca de edificio: no declara clase, así R9 la alcanza', () => {
        expect(marca.clase, 'una casa es un edificio, no un accidente ni un espacio').toBeUndefined()
      })

      test('cae cerca de la esquina con la que las fuentes la ubican', () => {
        const { px, nombre, hasta } = ESQUINAS[id]
        const metros = Math.hypot(marca.x - px[0], marca.y - px[1]) * PLANO.metro
        expect(metros, `${id} queda a ${metros.toFixed(1)} m de la esquina de ${nombre}`).toBeLessThanOrEqual(hasta)
      })

      test('vive solo en las épocas con fuente, y dice su fuente y sus dudas', () => {
        const viva = NORMALIZADAS.find((m) => m.id === id)
        for (let e = 1; e <= 6; e++) expect(vivaEn(viva, e), `época ${e}`).toBe(epocas.includes(e))
        expect(marca.fuente).toBeTruthy()
        expect(marca.dudas, 'una marca sin hito declara por qué').toBeTruthy()
      })

      test('tiene ficha con un texto por cada época en que vive', () => {
        const ficha = FICHAS[id]
        expect(ficha, `falta la ficha ${id}`).toBeDefined()
        expect(ficha.textos.map(([desde]) => desde)).toEqual(epocas)
        expect(ficha.dudas).toBeTruthy()
      })

      test('el texto visible no trae jerga del repo ni Markdown', () => {
        const deLaMarca = marca.nombres ? marca.nombres.flatMap(([, n, nota]) => [n, nota]) : [marca.nombre, marca.nota]
        const ficha = FICHAS[id]
        const visible = [...deLaMarca, ...ficha.textos.map(([, t]) => t), ficha.hoy, ficha.dudas]
          .filter(Boolean).join('\n')
        expect(visible, 'el panel pinta con textContent: nada de ** ni de enlaces').not.toMatch(/\*\*|\[.+\]\(|`/)
        expect(visible, 'nada de jerga del repo').not.toMatch(/\bissue\b|\bPR\b|\bcommit\b|docs\/|specs\/|src\//i)
      })

      test('su excepción a R9 está registrada como límite en cada época en que vive', () => {
        for (const e of epocas) {
          const año = AÑO_DE_EPOCA[e]
          const marcas = limites(año)
          expect(marcas, `falta specs/reglas/limites-${año}.json`).not.toBeNull()
          const entrada = marcas.find((l) => l.regla === 'R9' && l.elemento === id)
          expect(entrada, `falta el límite de ${id} en limites-${año}.json`).toBeDefined()
          expect(entrada.tipo).toBe('hito pendiente')
          for (const campo of ['evidencia', 'motivo', 'cierre', 'fecha', 'pr', 'issue']) {
            expect(entrada[campo], `${id}/${año}: falta ${campo}`).toBeTruthy()
          }
        }
      })

      test('no hay límite en las épocas en que la marca no vive', () => {
        for (const [e, año] of Object.entries(AÑO_DE_EPOCA)) {
          if (epocas.includes(Number(e))) continue
          const marcas = limites(año) ?? []
          expect(marcas.find((l) => l.elemento === id), `sobra el límite de ${id} en ${año}`).toBeUndefined()
        }
      })
    })
  }

  test('la casa de la familia Miranda no afirma que Miranda naciera allí', () => {
    const marca = MARCAS.find((m) => m.id === 'casa-miranda')
    const ficha = FICHAS['casa-miranda']
    const visible = [marca.nombre, marca.nota, ...ficha.textos.map(([, t]) => t), ficha.hoy].filter(Boolean).join('\n')
    expect(visible, 'las fuentes lo discuten: Duarte dice que sí, Polanco Alcántara que fue en el Hoyo')
      .not.toMatch(/naci[óo]\s+(aquí|allí|en esta casa)|casa natal/i)
    expect(ficha.dudas, 'la discusión va en las dudas').toMatch(/Duarte|Polanco/)
  })

  test('la Casa del Conde de San Javier no llega a 1936: la obra nueva ocupó su solar', () => {
    const marca = MARCAS.find((m) => m.id === 'casa-conde-san-javier')
    expect(marca.muere, 'muere = primera época en que ya no está; 5 es 1936').toBe(5)
  })

  test('ninguna de las tres cae dentro de la planta ni de la reserva de un hito en pie mientras ella vive', () => {
    for (const id of Object.keys(CASAS)) {
      const marca = MARCAS.find((m) => m.id === id)
      const p = [marca.x, marca.y]
      // un hito que nace cuando la marca ya murió no la tapa: el Palacio de Educación (1946, #375) ocupa el solar de
      // la casa del Conde de San Javier, que muere en 1936
      const [nace, muere] = [marca.nace ?? 1, marca.muere || Infinity]
      const coinciden = (h) => (h.nace ?? 0) < muere && (!h.muere || h.muere > nace)
      for (const h of HITOS.filter(coinciden)) {
        for (const poligono of h.planta ?? []) {
          expect(puntoEnPoligono(p, poligono), `${id} cae en la planta de ${h.id}`).toBe(false)
        }
        for (const poligono of h.suprime ?? []) {
          expect(puntoEnPoligono(p, poligono), `${id} cae en la reserva de ${h.id}`).toBe(false)
        }
      }
    }
  })

  // El cartel de una marca es <b>nombre</b><i>nota</i> dentro de un .tag (src/marcas-capa.js): repetir el
  // nombre de otra marca mete texto ajeno en los locators de los E2E y rompe tandas enteras.
  test('ningún cartel nombra a otra marca que los E2E localicen por texto', () => {
    const BUSCADOS = ['Capitolio', 'Plaza Bolívar', 'Plaza Mayor', 'Casa de los Bolívar', 'Casa Amarilla',
      'Convento de San Jacinto', 'Convento de La Merced', 'Arco de la Federación', 'Cuartel Veterano',
      'Cementerio General del Sur', 'Hotel Majestic', 'Iglesia y plaza de San Pablo', 'Candelaria',
      'Teatro Ayacucho', 'Colegio La Salle', 'Palacio de la Gobernación', 'Santa Capilla']
    for (const id of Object.keys(CASAS)) {
      const marca = MARCAS.find((m) => m.id === id)
      const cartel = [...(marca.nombres ?? [[0, marca.nombre, marca.nota]]).flatMap(([, n, nota]) => [n, nota]),
        marca.nota].filter(Boolean).join(' ')
      for (const buscado of BUSCADOS) {
        expect(cartel, `el cartel de ${id} nombra «${buscado}»`).not.toContain(buscado)
      }
    }
  })
})

// Lo que comprobaba tests/e2e/casas-coloniales-centro.spec.js («las tres casas tienen marca sin hito y no suman
// geometría») leyendo window.lab, sin navegador (#672, fase 3; docs/inventario-e2e-672.md § Migraciones)
describe('las tres casas, como las ve el visor', () => {
  const VIDAS = [['casa-jesuitas', 1, 0], ['casa-miranda', 1, 0], ['casa-conde-san-javier', 1, 5]]

  test('cada una tiene una sola marca en window.lab.marcasDelMapa, sin hito, con su nacimiento y su muerte', () => {
    expect(VIDAS.map(([id]) => marcasDelMapa(id))).toEqual(VIDAS.map(([id, nace, muere]) => [[id, null, nace, muere]]))
  })

  test('ninguna de las tres suma geometría a una malla de hitos', () => {
    expect(VIDAS.map(([id]) => id).filter(tieneGeometria)).toEqual([])
  })
})
