// Las rutas continuas de los trenes (#554, T82.TREN.1): src/trenes/rutas.js, que escribe tools/trenes-rutas.mjs.
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { RUTAS, RUTAS_FUERA, TOLERANCIA_EMPALME_M } from '../../src/trenes/rutas.js'
import { textoDeRutas, viasDeEpoca, medir } from '../../tools/trenes-rutas.mjs'
import { distanciaAPolilinea, cruzaPoligono, largoPx } from '../../tools/trenes-rutas-lib.mjs'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { HITOS } from '../../src/hitos/datos/index.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'
import GEO from '../../docs/ferrocarriles-georreferencia.json'

const METRO = 0.5
const SRC = fileURLToPath(new URL('../../src/', import.meta.url))
const distanciaM = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * METRO
const aLaVia = (p, vias) => Math.min(...vias.map((v) => distanciaAPolilinea(p, v))) * METRO
/** Las vías cuya caja, con 4 m de margen, toca la del lado a→b: las únicas que pueden quedar a menos de 1 m. */
const cercanas = (a, b, vias) => vias.filter((v) => {
  const xs = v.map(([x]) => x)
  const ys = v.map(([, y]) => y)
  return Math.min(...xs) - 8 <= Math.max(a[0], b[0]) && Math.max(...xs) + 8 >= Math.min(a[0], b[0])
    && Math.min(...ys) - 8 <= Math.max(a[1], b[1]) && Math.max(...ys) + 8 >= Math.min(a[1], b[1])
})
const lados = (r) => r.puntos.slice(1).map((b, i) => ({ i, a: r.puntos[i], b }))
const oculto = (r, i) => r.ocultos.some((o) => o.desde === i)
const empalme = (r, i) => r.empalmes.find((e) => e.indice === i && e.separacionM > 0)
/** Puntos cada medio metro sobre el lado a→b, con las dos puntas. */
const muestras = (a, b) => {
  const n = Math.max(1, Math.ceil(distanciaM(a, b) / 0.5))
  return Array.from({ length: n + 1 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
}
const ruta = (id) => RUTAS.find((r) => r.id === id)

describe('qué rutas hay (la tabla «Qué tren corre en cada época» de #554)', () => {
  test('La Guaira y el Central en 1889, 1911, 1936 y 1946; el Gran Ferrocarril desde 1911', () => {
    expect(RUTAS.map((r) => r.id)).toEqual([
      'la-guaira-1889', 'la-guaira-1911', 'la-guaira-1936', 'la-guaira-1946',
      'central-1889', 'central-1911', 'central-1936', 'central-1946',
      'gran-ferrocarril-1911', 'gran-ferrocarril-1936', 'gran-ferrocarril-1946',
    ])
    for (const r of RUTAS) expect([3, 4, 5, 6][[1889, 1911, 1936, 1946].indexOf(r.año)]).toBe(r.epoca)
  })

  test('queda fuera, con su motivo, solo el Gran Ferrocarril en 1889 (en obra)', () => {
    expect(RUTAS_FUERA.map((f) => [f.linea, f.epoca])).toEqual([['gran-ferrocarril', 3]])
    expect(RUTAS_FUERA[0].motivo).toMatch(/1890/)
  })

  test('1946 recorre la vía de 1936, como el suelo', () => {
    expect(ruta('la-guaira-1946').puntos).toEqual(ruta('la-guaira-1936').puntos)
    expect(ruta('gran-ferrocarril-1946').puntos).toEqual(ruta('gran-ferrocarril-1936').puntos)
    expect(ruta('central-1946').puntos).toEqual(ruta('central-1936').puntos)
  })

  test('el Central de 1946 sale de su estación, sigue por Sabana Grande y dice dónde termina lo leído', () => {
    const r = ruta('central-1946')
    expect(r.paradas).toEqual([expect.objectContaining({ id: 'fc-central', tipo: 'estacion', s: 0 })])
    expect(r.tramos.map((t) => t.fuente)).toEqual(['ferrocarriles-vias.js · central · 1936 · vía 0', 'ferrocarriles-vias.js · sabana-grande · 1936 · vía 0'])
    expect(r.ocultos).toEqual([])
    expect(r.fin.tipo).toBe('borde')
    expect(r.fin.motivo).toMatch(/plano de 1946/)
  })
})

describe('cada ruta es continua y va sobre su vía', () => {
  test('una sola polilínea sin puntos repetidos', () => {
    for (const r of RUTAS) {
      expect(r.puntos.length, r.id).toBeGreaterThan(5)
      for (const { a, b } of lados(r)) expect(distanciaM(a, b), r.id).toBeGreaterThan(0)
    }
  })

  test('cada punto de la polilínea queda a menos de 1 m del eje de una vía de su época', () => {
    for (const r of RUTAS) {
      const vias = viasDeEpoca(r.epoca)
      for (const p of r.puntos) expect(aLaVia(p, vias), `${r.id} (${p})`).toBeLessThan(1)
    }
  })

  /** Los lados visibles que no van sobre una vía ni son un empalme declarado dentro de la tolerancia: huecos sin decir. */
  const huecosSinDecir = (r) => {
    const vias = viasDeEpoca(r.epoca)
    return lados(r).filter(({ i, a, b }) => {
      if (oculto(r, i)) return false
      const e = empalme(r, i)
      if (e) return !(e.separacionM <= TOLERANCIA_EMPALME_M && Math.abs(distanciaM(a, b) - e.separacionM) < 0.05)
      const cerca = cercanas(a, b, vias)
      return muestras(a, b).some((p) => aLaVia(p, cerca) >= 1)
    }).map(({ i }) => i)
  }

  test('los únicos huecos son el túnel y los bordes: todo lado visible va sobre la vía o es un empalme dentro de la tolerancia', () => {
    for (const r of RUTAS) {
      expect(huecosSinDecir(r), r.id).toEqual([])
      expect(r.fin.tipo, r.id).toBe('borde')
      expect(r.fin.motivo, r.id).toMatch(/plano|borde|leyó/)
    }
  }, 30000)

  test('la revisión pilla un salto: un punto corrido 3 m de la vía, o el túnel sin marcar como oculto', () => {
    const r = ruta('gran-ferrocarril-1911')
    const corrido = { ...r, puntos: r.puntos.map((p, k) => (k === 10 ? [p[0] + 6, p[1]] : p)) }
    expect(huecosSinDecir(corrido)).toEqual([9, 10])
    expect(huecosSinDecir({ ...r, ocultos: [] })).toEqual([r.ocultos[0].desde])
  }, 30000)

  test('los empalmes caben en la tolerancia medida y ninguna otra punta cae dentro: no son ambiguos', () => {
    for (const r of RUTAS) for (const e of r.empalmes) {
      expect(e.separacionM, r.id).toBeLessThanOrEqual(TOLERANCIA_EMPALME_M)
      if (e.otraPuntaM !== null) expect(e.otraPuntaM, r.id).toBeGreaterThan(TOLERANCIA_EMPALME_M)
    }
    // la medición que sostiene los 3 m: el empalme más separado y la punta ajena más cercana
    const { empalmeMasSeparado, puntaAjenaMasCercana } = medir()
    expect(empalmeMasSeparado.separacionM).toBeLessThan(TOLERANCIA_EMPALME_M)
    expect(puntaAjenaMasCercana.otraPuntaM).toBeGreaterThan(TOLERANCIA_EMPALME_M)
  })

  test('el largo es la suma de los tramos, más los empalmes y el túnel', () => {
    for (const r of RUTAS) {
      const tramos = r.tramos.reduce((s, t) => s + t.largoM, 0)
      const empalmes = r.empalmes.reduce((s, e) => s + e.separacionM, 0)
      const tunel = r.ocultos.reduce((s, o) => s + o.largoM, 0)
      expect(Math.abs(r.largoM - (tramos + empalmes + tunel)), r.id).toBeLessThan(0.05 * (r.tramos.length + 1))
      expect(Math.abs(r.largoM - largoPx(r.puntos) * METRO), r.id).toBeLessThan(0.01)
    }
  })
})

describe('el túnel de El Calvario', () => {
  test('solo el Gran Ferrocarril tiene un tramo oculto, uno, y es el túnel', () => {
    for (const r of RUTAS) {
      expect(r.ocultos.length, r.id).toBe(r.linea === 'gran-ferrocarril' ? 1 : 0)
      for (const o of r.ocultos) expect([o.tipo, o.hasta - o.desde]).toEqual(['tunel', 1])
    }
  })

  test('en 1911, en línea recta entre las bocas registradas, con el largo del calce', () => {
    const r = ruta('gran-ferrocarril-1911')
    const [o] = r.ocultos
    const { bocaNorte, bocaSur, largoEnElPlanoM } = GEO.lineas1911.tunel
    expect(r.puntos[o.desde]).toEqual(bocaNorte)
    expect(r.puntos[o.hasta]).toEqual(bocaSur)
    expect(Math.round(o.largoM)).toBe(largoEnElPlanoM)
  })

  test('en 1936 y 1946, del sur del patio de Caño Amarillo a donde el plano vuelve a dibujar la vía, al pie del cerro', () => {
    for (const id of ['gran-ferrocarril-1936', 'gran-ferrocarril-1946']) {
      const r = ruta(id)
      const [o] = r.ocultos
      expect(r.puntos[o.desde]).toEqual(VIAS['la-guaira']['1936'][3].at(-1))
      expect(distanciaM(r.puntos[o.hasta], [7042, 7410])).toBeLessThan(1) // «noSeLeyo» del dossier
      expect(o.largoM).toBeGreaterThan(285) // incluye el tramo sin dibujar al sur del patio
    }
  })
})

describe('las paradas', () => {
  const marca = (id) => MARCAS.find((m) => m.id === id)

  test('cada ruta arranca en su estación, en el patio de la estación o donde empieza a dibujarse la vía', () => {
    // el Central de 1889 sale de la marca del edificio de Mestre (#601), que toma el punto de su hito
    const estacion = { 'la-guaira': 'cano-amarillo', 'gran-ferrocarril': 'cano-amarillo', central: 'fc-central', 'central-1889': 'estacion-central-1889' }
    const punto = (id) => { const m = marca(id); const h = HITOS.find((x) => x.id === m.hito); return [m.x ?? h.x, m.y ?? h.y] }
    for (const r of RUTAS) {
      const id = estacion[r.id] ?? estacion[r.linea]
      expect(r.paradas[0], r.id).toMatchObject({ id, tipo: 'estacion', s: 0 })
      expect(marca(id).nace <= r.epoca && (!marca(id).muere || r.epoca < marca(id).muere), `${r.id}: la marca de su estación vive`).toBe(true)
      expect(distanciaM(r.puntos[0], punto(id)), r.id).toBeLessThan(200)
    }
  })

  test('Palo Grande es parada intermedia del Gran Ferrocarril desde 1911, sobre una vía de su patio', () => {
    for (const r of RUTAS.filter((x) => x.linea === 'gran-ferrocarril')) {
      const pg = r.paradas.find((p) => p.id === 'palo-grande')
      expect(pg?.tipo, r.id).toBe('intermedia')
      // En 1936 la línea continúa por Bella Vista más allá del punto medio de la ruta.
      const hastaPatio = r.epoca === 4 ? r.largoM : r.largoM - r.tramos.at(-1).largoM
      expect(pg.s).toBeGreaterThan(hastaPatio / 2)
      expect(pg.s).toBeLessThan(hastaPatio)
      expect(pg.s).toBeLessThan(r.largoM)
      expect(r.paradas.filter((p) => p.tipo === 'intermedia')).toHaveLength(1)
    }
    for (const r of RUTAS.filter((x) => x.linea !== 'gran-ferrocarril')) expect(r.paradas, r.id).toHaveLength(1)
  })
})

describe('ninguna ruta cruza la planta de un hito en pie en su época', () => {
  const plantas = hitosConPlanta()
  const enPie = (h, e) => (h.nace ?? 0) <= e && (!h.muere || e < h.muere)
  const cruces = (r, polis) => lados(r).filter(({ i }) => !oculto(r, i))
    .flatMap(({ a, b }) => polis.filter(({ poligono }) => cruzaPoligono(a, b, poligono)).map(({ id }) => id))

  test('ningún lado visible entra en una planta', () => {
    for (const r of RUTAS) {
      const polis = plantas.filter((h) => enPie(h, r.epoca)).flatMap((h) => h.planta.map((poligono) => ({ id: h.id, poligono })))
      expect(polis.length).toBeGreaterThan(20)
      expect(cruces(r, polis), r.id).toEqual([])
    }
  })

  test('la revisión pilla una planta puesta sobre la ruta', () => {
    const r = ruta('central-1936')
    const [x, y] = r.puntos[20]
    const cuadro = [[x - 10, y - 10], [x + 10, y - 10], [x + 10, y + 10], [x - 10, y + 10]]
    expect(cruces(r, [{ id: 'falsa', poligono: cuadro }])).not.toEqual([])
  })
})

describe('el archivo y la entrada', () => {
  test('src/trenes/rutas.js es el que escribe tools/trenes-rutas.mjs', () => {
    expect(readFileSync(`${SRC}trenes/rutas.js`, 'utf8')).toBe(textoDeRutas())
  })

  test('no entra en el JS de entrada: ningún import estático desde src/main.js llega a src/trenes', () => {
    const leer = (ruta) => readFileSync(ruta, 'utf8')
    const entrada = alcanzables(`${SRC}main.js`, leer, { hojas: [`${SRC}hitos/livianos.js`] })
    expect(entrada.size).toBeGreaterThan(50)
    expect([...entrada].filter((r) => r.startsWith(`${SRC}trenes/`))).toEqual([])
    const conImport = (ruta) => (ruta === `${SRC}main.js` ? `import { RUTAS } from './trenes/rutas.js'\n${leer(ruta)}` : leer(ruta))
    expect(alcanzables(`${SRC}main.js`, conImport, { hojas: [`${SRC}hitos/livianos.js`] }).has(`${SRC}trenes/rutas.js`)).toBe(true)
  })
})
