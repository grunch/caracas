import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos } from '../../src/hitos.js'
import { zonasDeSupresion, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { parteDe } from '../../src/hitos/partes.js'
import {
  cocherasTranvia, tranviasBolivar, tranviasElectricosCochera, ESQUINAS_40_PX, BLOQUE_40, MANCHA_1911_PX, CUERPOS_1911,
} from '../../src/hitos/datos/cocheras-tranvia.js'
import { cerveceriaNacional } from '../../src/hitos/datos/industria.js'
import { EJES_1889 } from '../../src/hitos/datos/tranvias-vias-1889.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_COCHERAS_TRANVIA } from '../../src/cocheras-tranvia-datos.js'
import { validarMarcas, normalizarMarcas, vivaEn } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro

/** Los píxeles del plano de un punto (a, b) en metros del marco de un hito. */
const aPixeles = ({ x, y, eje }, a, b) => {
  const n = Math.hypot(eje[0], eje[1])
  const [ux, uy] = [eje[0] / n, eje[1] / n]
  return [x + (a * ux - b * uy) / PLANO.metro, y + (a * uy + b * ux) / PLANO.metro]
}

/** ¿Se cruzan dos polígonos convexos? (ejes separadores) */
function seCruzan(p, q) {
  for (const poli of [p, q]) {
    for (let i = 0; i < poli.length; i++) {
      const [x0, y0] = poli[i], [x1, y1] = poli[(i + 1) % poli.length]
      const n = [y0 - y1, x1 - x0]
      const proy = (r) => r.map(([x, y]) => x * n[0] + y * n[1])
      const [a, b] = [proy(p), proy(q)]
      if (Math.max(...a) <= Math.min(...b) + 1e-6 || Math.max(...b) <= Math.min(...a) + 1e-6) return false
    }
  }
  return true
}

/** La distancia en metros de un punto a una polilínea, en píxeles del plano. */
function distanciaALinea(p, linea) {
  let mejor = Infinity
  for (let i = 0; i < linea.length - 1; i++) {
    const [[x0, y0], [x1, y1]] = [linea[i], linea[i + 1]]
    const [dx, dy] = [x1 - x0, y1 - y0]
    const t = Math.max(0, Math.min(1, ((p[0] - x0) * dx + (p[1] - y0) * dy) / (dx * dx + dy * dy || 1)))
    mejor = Math.min(mejor, metros(p, [x0 + t * dx, y0 + t * dy]))
  }
  return mejor
}
const lineasDe = (ejes) => (Array.isArray(ejes) ? ejes : Object.values(ejes).flat())

function epocasConGeometria(id) {
  const datos = construirHitos(cocherasTranvia, coords)
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  return [1, 2, 3, 4, 5, 6].filter((e) => {
    for (let i = desde; i < hasta; i++) {
      const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
      if (nace <= e && !(muere && muere <= e)) return true
    }
    return false
  })
}

describe('las cocheras de tranvía entran al mapa (#570)', () => {
  test('cada una está en HITOS una sola vez y pasa la validación', () => {
    for (const h of cocherasTranvia) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(cocherasTranvia, PLANO)).toEqual([])
    for (const { tipo } of cocherasTranvia.flatMap((h) => h.partes)) expect(parteDe(tipo), tipo).toBeTypeOf('function')
  })

  test('Tranvías Bolívar solo en 1889 y la cochera eléctrica solo en 1911', () => {
    expect(epocasConGeometria('tranvias-bolivar')).toEqual([3])
    expect(epocasConGeometria('tranvias-electricos-cochera')).toEqual([4])
    expect(zonasDeSupresion([tranviasBolivar]).map((z) => [z.desde, z.hasta])).toEqual([[3, 4]])
    expect(zonasDeSupresion([tranviasElectricosCochera]).map((z) => [z.desde, z.hasta])).toEqual([[4, 5]])
  })
})

describe('1889: el n.º 40 «Tranvías Bolívar» del plano de Mestre', () => {
  const [planta] = tranviasBolivar.planta

  test('las cuatro esquinas del bloque caen a menos de 2 m de las leídas en el plano calzado', () => {
    const { frente, fondo } = BLOQUE_40
    const [la, lb] = [frente / 2, fondo / 2]
    const modelo = {
      noroeste: aPixeles(tranviasBolivar, -la, -lb), noreste: aPixeles(tranviasBolivar, la, -lb),
      sureste: aPixeles(tranviasBolivar, la, lb), suroeste: aPixeles(tranviasBolivar, -la, lb),
    }
    for (const [nombre, leida] of Object.entries(ESQUINAS_40_PX)) expect(metros(modelo[nombre], leida), nombre).toBeLessThan(2)
  })

  test('el frente da a la calle de la línea de 1889 sin pisar el lecho del tranvía', () => {
    const lineas = lineasDe(EJES_1889)
    const cercana = Math.min(...planta.map((v) => Math.min(...lineas.map((l) => distanciaALinea(v, l)))))
    expect(cercana).toBeGreaterThan(4) // el lecho mide 1,5 m: el bloque queda en la acera de la calle
    expect(cercana).toBeLessThan(15) // y la línea le pasa por delante, como en el plano
    // los portones miran a la calle: el lado b > 0 del marco es el más cercano a la línea
    const frente = aPixeles(tranviasBolivar, 0, BLOQUE_40.fondo / 2)
    const fondo = aPixeles(tranviasBolivar, 0, -BLOQUE_40.fondo / 2)
    const d = (p) => Math.min(...lineas.map((l) => distanciaALinea(p, l)))
    expect(d(frente)).toBeLessThan(d(fondo))
  })

  test('no se cruza con la Cervecería Nacional, que nace en 1911, ni con ningún hito de 1889', () => {
    expect(tranviasBolivar.muere).toBeLessThanOrEqual(cerveceriaNacional.nace)
    const de1889 = HITOS.filter((h) => h.id !== 'tranvias-bolivar' && h.planta?.length && (h.nace ?? 0) <= 3 && !(h.muere && h.muere <= 3))
    for (const h of de1889) for (const p of h.planta) expect(seCruzan(planta, p), h.id).toBe(false)
  })
})

describe('1911: oficinas y cochera de los Tranvías Eléctricos de Caracas', () => {
  const [mancha] = tranviasElectricosCochera.planta

  test('la planta es la mancha roja de Razetti, de unos 2.000 m²', () => {
    expect(mancha).toEqual(MANCHA_1911_PX)
    const doble = mancha.reduce((s, [x, y], i) => { const [xs, ys] = mancha[(i + 1) % mancha.length]; return s + x * ys - xs * y }, 0)
    expect(Math.abs(doble / 2) * 0.25).toBeGreaterThan(1900)
    expect(Math.abs(doble / 2) * 0.25).toBeLessThan(2200)
    expect(puntoEnPoligono([tranviasElectricosCochera.x, tranviasElectricosCochera.y], mancha)).toBe(true)
  })

  test('las oficinas, el portón y la cochera caben dentro de la mancha', () => {
    for (const [nombre, [a, b, largo, fondo]] of Object.entries(CUERPOS_1911)) {
      for (const [sa, sb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const v = aPixeles(tranviasElectricosCochera, a + (sa * largo) / 2, b + (sb * fondo) / 2)
        expect(puntoEnPoligono(v, mancha), `${nombre} (${sa}, ${sb})`).toBe(true)
      }
    }
  })

  test('las oficinas dan a la avenida Este: la línea de 1911 pasa por delante, fuera de la mancha', () => {
    const lineas = lineasDe(EJES)
    const d = (p) => Math.min(...lineas.map((l) => distanciaALinea(p, l)))
    const [a, b, , fondo] = CUERPOS_1911.oficinas
    const frente = aPixeles(tranviasElectricosCochera, a, b + fondo / 2)
    expect(d(frente)).toBeLessThan(15)
    expect(Math.min(...mancha.map(d))).toBeGreaterThan(4)
  })

  test('no se cruza con la Cervecería Nacional ni con ningún otro hito de 1911', () => {
    expect(seCruzan(mancha, cerveceriaNacional.planta[0])).toBe(false)
    const de1911 = HITOS.filter((h) => h.id !== 'tranvias-electricos-cochera' && h.planta?.length && (h.nace ?? 0) <= 4 && !(h.muere && h.muere <= 4))
    for (const h of de1911) for (const p of h.planta) expect(seCruzan(mancha, p), h.id).toBe(false)
  })
})

describe('las marcas y las fichas', () => {
  test('el depósito sigue hasta poco antes del cierre de 1947, como dice Morrison, no hasta el cierre mismo', () => {
    const textos = [FICHAS['tranvias-electricos-cochera'].dudas, tranviasElectricosCochera.verificar.join(' ')]
    for (const t of textos) {
      expect(t).toMatch(/poco antes del cierre/)
      expect(t).not.toMatch(/hasta el cierre (del servicio|de 1947)/)
    }
  })

  test('las marcas entran una vez, apuntan a su hito y pasan la validación', () => {
    for (const m of MARCAS_COCHERAS_TRANVIA) {
      expect(MARCAS.filter((x) => x.id === m.id)).toEqual([m])
      expect(m.hito).toBe(m.id)
    }
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
  })

  test('cada marca vive solo en la época de su hito y cae dentro de su planta', () => {
    const normales = normalizarMarcas(MARCAS_COCHERAS_TRANVIA, { hitos: HITOS, coords })
    const vivas = (id) => [1, 2, 3, 4, 5, 6].filter((e) => vivaEn(normales.find((m) => m.id === id), e))
    expect(vivas('tranvias-bolivar')).toEqual([3])
    expect(vivas('tranvias-electricos-cochera')).toEqual([4])
    for (const h of cocherasTranvia) expect(puntoEnPoligono([h.x, h.y], h.planta[0]), h.id).toBe(true)
  })

  test('las fichas citan el plano y las fuentes, y dejan lo estimado en dudas', () => {
    const bolivar = FICHAS['tranvias-bolivar']
    expect(bolivar.textos.map(([e]) => e)).toEqual([3])
    expect(bolivar.textos[0][1]).toMatch(/40 Tranvías Bolívar/)
    expect(bolivar.dudas).toMatch(/39/)
    const electricos = FICHAS['tranvias-electricos-cochera']
    expect(electricos.textos.map(([e]) => e)).toEqual([4])
    expect(electricos.textos[0][1]).toMatch(/Av\. Este esquina Av\. Vollmer/)
    expect(electricos.dudas).toMatch(/estimad/)
  })

  test('la Cervecería ya no dice que el cuerpo rojo del otro lado de la avenida queda sin modelar', () => {
    expect(cerveceriaNacional.verificar.join(' ')).toMatch(/tranvias-electricos-cochera/)
    expect(cerveceriaNacional.verificar.join(' ')).not.toMatch(/no se modela porque la leyenda no lo asigna/)
  })
})

describe('el dossier (docs/cocheras-tranvia-georreferencia.json)', () => {
  const dossier = leer('docs/cocheras-tranvia-georreferencia.json')

  test('las lecturas del dossier son las del código', () => {
    expect(dossier.cocheras['tranvias-bolivar'].esquinasPx).toEqual(ESQUINAS_40_PX)
    expect(dossier.cocheras['tranvias-electricos-cochera'].manchaPx).toEqual(MANCHA_1911_PX)
  })

  test('el n.º 39 queda como no encontrado, con lo que se buscó', () => {
    const n39 = dossier.noEncontrado.find((x) => x.que.includes('39'))
    expect(n39.buscado).toMatch(/73/)
  })
})
