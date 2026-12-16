import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { ANCHO_FRANJA_M, rielesElectricos, MARCO_TRANVIAS, franjaDeEje, tranvias1911 } from '../../src/hitos/datos/tranvias.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'

const METRO = 0.5
const dossier = JSON.parse(readFileSync(new URL('../../docs/tranvias-georreferencia.json', import.meta.url), 'utf8'))
const largoM = (eje) => eje.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - eje[i][0], p[1] - eje[i][1]), 0) * METRO
const area = ([[a0, b0], [a1, b1], [a2, b2]]) => Math.abs((a1 - a0) * (b2 - b0) - (a2 - a0) * (b1 - b0)) / 2
const dentro = ([x, y], [[a0, b0], [a1, b1], [a2, b2]]) => {
  const lado = (ax, ay, bx, by) => (bx - ax) * (y - ay) - (by - ay) * (x - ax)
  const [s0, s1, s2] = [lado(a0, b0, a1, b1), lado(a1, b1, a2, b2), lado(a2, b2, a0, b0)]
  return (s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0)
}
const distanciaM = ([x, y]) => Math.min(...EJES['1911'].flat().map(([a, b]) => Math.hypot(a - x, b - y))) * METRO

describe('las líneas de tranvía de 1911 (#274)', () => {
  it('es un hito de suelo que vive solo en la época de 1911, sin planta y transitable', () => {
    expect(HITOS.filter((h) => h.id === 'tranvias-1911')).toEqual([tranvias1911])
    expect([tranvias1911.nace, tranvias1911.muere]).toEqual([4, 5])
    expect(tranvias1911.planta).toEqual([])
    expect(tranvias1911.transitable).toBe(true)
    expect(tranvias1911.partes.map((p) => p.tipo)).toEqual(['suelo'])
  })

  it('solo hay ejes de 1911, y caen dentro del plano calzado de 1911', () => {
    expect(Object.keys(EJES)).toEqual(['1911'])
    const [x0, y0, x1, y1] = [1900, 2353, 16387, 13458] // el recorte de fuentes/derivados/1911/calzado.json
    for (const eje of EJES['1911']) {
      expect(eje.length).toBeGreaterThanOrEqual(2)
      for (const [x, y] of eje) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${x},${y}`).toBe(true)
    }
  })

  it('la red mide lo que dice el dossier y llega a los extremos que rotula el plano', () => {
    const total = EJES['1911'].reduce((s, e) => s + largoM(e), 0)
    expect(Math.abs(total - dossier.generado.largoM)).toBeLessThan(150) // el dossier mide la unión de los ejes
    expect([EJES['1911'].length, EJES['1911'].flat().length]).toEqual([dossier.generado.lineas, dossier.generado.vertices])
    // un vértice a menos de 30 m de cada extremo, en píxeles del mosaico leídos sobre el plano calzado
    const extremos = {
      'Estación Caracas': [7081, 6575], 'Est. Palo Grande': [5469, 8536], 'Matadero': [4042, 9024],
      'Estación del F.C. (Central)': [13331, 7754], 'S. Simón (Hospital Vargas)': [9539, 4505], 'La Pastora': [7521, 4528],
      'S. Luis (San José)': [10531, 4955], 'El Portachuelo': [9590, 10558], 'El Paraíso': [8264, 10209],
    }
    for (const [nombre, punto] of Object.entries(extremos)) expect(distanciaM(punto), nombre).toBeLessThan(30)
  })

  it('cada corte del despeje está escrito con sus extremos y su largo', () => {
    expect(dossier.cortes.length).toBe(dossier.generado.cortes)
    expect(dossier.cortes.reduce((s, c) => s + c[2], 0)).toBe(dossier.generado.cortadoM)
    for (const [desde, hasta, metros] of dossier.cortes) {
      expect([desde.length, hasta.length]).toEqual([2, 2])
      expect(metros).toBeGreaterThanOrEqual(15)
    }
  })

  it('la franja de un eje recto: dos triángulos por trozo de 16 m como máximo, del ancho de la franja', () => {
    const eje = [[MARCO_TRANVIAS.x, MARCO_TRANVIAS.y], [MARCO_TRANVIAS.x + 80, MARCO_TRANVIAS.y]] // 40 m al este
    const tris = franjaDeEje(MARCO_TRANVIAS, eje)
    expect(tris).toHaveLength(6)
    expect(tris.reduce((s, t) => s + area(t), 0)).toBeCloseTo(40 * ANCHO_FRANJA_M, 6)
    const bs = tris.flat().map(([, b]) => b)
    expect([Math.min(...bs), Math.max(...bs)]).toEqual([-ANCHO_FRANJA_M / 2, ANCHO_FRANJA_M / 2])
  })

  it('ningún lado de ningún triángulo pasa de 16 m, tampoco las diagonales del trozo (LADO_MAXIMO_M)', () => {
    const ladoMayor = (t) => Math.max(...t.map((v, i) => Math.hypot(t[(i + 1) % 3][0] - v[0], t[(i + 1) % 3][1] - v[1])))
    // un eje recto de 32 m: dos trozos de 16 m darían diagonales de √(16² + 1,5²) ≈ 16,07 m
    const recto = franjaDeEje(MARCO_TRANVIAS, [[MARCO_TRANVIAS.x, MARCO_TRANVIAS.y], [MARCO_TRANVIAS.x + 64, MARCO_TRANVIAS.y]])
    expect(Math.max(...recto.map(ladoMayor))).toBeLessThanOrEqual(LADO_MAXIMO_M)
    const mayor = Math.max(...EJES['1911'].flatMap((eje) => franjaDeEje(MARCO_TRANVIAS, eje).map(ladoMayor)))
    expect(mayor).toBeLessThanOrEqual(LADO_MAXIMO_M)
  })

  it('una franja más ancha que el lado máximo es un error (no hay trozos que la dejen dentro)', () => {
    const { x, y } = MARCO_TRANVIAS
    expect(() => franjaDeEje(MARCO_TRANVIAS, [[x, y], [x + 64, y]], 20)).toThrow(/más ancha/)
  })

  it('en un quiebre los dos tramos comparten la junta, y un eje de un punto es un error', () => {
    const { x, y } = MARCO_TRANVIAS
    const tris = franjaDeEje(MARCO_TRANVIAS, [[x, y], [x + 20, y], [x + 20, y + 20]])
    const clave = (v) => v.map((c) => c.toFixed(6)).join(',')
    const aristas = new Map()
    for (const t of tris) for (let i = 0; i < 3; i++) {
      const k = [clave(t[i]), clave(t[(i + 1) % 3])].sort().join('|')
      aristas.set(k, (aristas.get(k) ?? 0) + 1)
    }
    // la junta del quiebre es una arista interior: la comparten un triángulo de cada tramo
    const junta = [clave([10 + ANCHO_FRANJA_M / 2, -ANCHO_FRANJA_M / 2].map((c) => c)), clave([10 - ANCHO_FRANJA_M / 2, ANCHO_FRANJA_M / 2])].sort().join('|')
    expect(aristas.get(junta)).toBe(2)
    expect(() => franjaDeEje(MARCO_TRANVIAS, [[x, y]])).toThrow(/al menos dos puntos/)
  })

  it('la vía eléctrica deja 1,067 m libres entre las caras interiores de los dos rieles', () => {
    const { x, y } = MARCO_TRANVIAS
    const tris = rielesElectricos(MARCO_TRANVIAS, [[x, y], [x + 64, y]])
    const bordes = [...new Set(tris.flat().map(([, b]) => +b.toFixed(5)))].sort((a,b) => a-b)
    expect(bordes).toHaveLength(4)
    expect(bordes[2] - bordes[1]).toBeCloseTo(1.067, 4)
    for (const t of tris) expect(t.every(([, b]) => b < 0) || t.every(([, b]) => b > 0)).toBe(true)
  })

  it('en un giro cerrado los rieles conservan la trocha: el inglete limitado no los acerca al eje (#764)', () => {
    // El eje real que empieza en [6947, 6438] gira 149,9° en [6934, 6442]: el inglete de franjaDeEje se limita y, con
    // los rieles sacados de esa franja, la cara interior quedaba a 0,277 m del eje en la junta en vez de 0,5335 m.
    const eje = EJES['1911'].find((e) => String(e[0]) === '6947,6438').slice(0, 3)
    expect(eje).toEqual([[6947, 6438], [6934, 6442], [6947, 6445]])
    const aM = ([px, py]) => [(px - MARCO_TRANVIAS.x) * METRO, (py - MARCO_TRANVIAS.y) * METRO]
    const [p0, p1, p2] = eje.map(aM)
    const distanciaARecta = ([a, b], [x0, y0], [x1, y1]) => Math.abs((x1 - x0) * (b - y0) - (y1 - y0) * (a - x0)) / Math.hypot(x1 - x0, y1 - y0)
    const caras = [1.067 / 2, 1.067 / 2 + 0.07] // cara interior y exterior de cada riel
    const tris = rielesElectricos(MARCO_TRANVIAS, eje)
    // cada vértice de los rieles cae en una cara de riel: a esa distancia normal de uno de los dos tramos o, en el codo
    // de la junta, a esa distancia del vértice del eje
    const fuera = tris.flat().map((v) => Math.min(...caras.flatMap((c) => [
      Math.abs(distanciaARecta(v, p0, p1) - c), Math.abs(distanciaARecta(v, p1, p2) - c), Math.abs(Math.hypot(v[0] - p1[0], v[1] - p1[1]) - c),
    ])))
    expect(Math.max(...fuera)).toBeLessThan(1e-6)
    // por fuera del giro el riel no se abre: la bisectriz exterior pasa por riel a media cabeza
    const [ux, uy] = [(p1[0] - p0[0]) / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) - (p2[0] - p1[0]) / Math.hypot(p2[0] - p1[0], p2[1] - p1[1]),
      (p1[1] - p0[1]) / Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) - (p2[1] - p1[1]) / Math.hypot(p2[0] - p1[0], p2[1] - p1[1])]
    const medio = (caras[0] + caras[1]) / 2 / Math.hypot(ux, uy)
    expect(tris.some((t) => dentro([p1[0] + ux * medio, p1[1] + uy * medio], t))).toBe(true)
    const ladoMayor = (t) => Math.max(...t.map((v, i) => Math.hypot(t[(i + 1) % 3][0] - v[0], t[(i + 1) % 3][1] - v[1])))
    expect(Math.max(...EJES['1911'].flatMap((e) => rielesElectricos(MARCO_TRANVIAS, e).map(ladoMayor)))).toBeLessThanOrEqual(LADO_MAXIMO_M)
  })

  it('donde dos ejes de 1911 comparten un extremo y nadie más llega, el riel exterior no se corta (#764)', () => {
    // Dibujados eje por eje, cada extremo cortaba los rieles en su propia normal: en [8721, 7716] (ejes 30 y 90, giro
    // de 55,1°) quedaban casi 0,5 m sin riel por fuera del giro. Se miden todas las juntas de dos extremos (37); las de
    // tres ramales (4) quedan como desvíos, igual que El Coliseo en el DCN.
    const ejes = EJES['1911']
    const extremos = new Map()
    ejes.forEach((e, i) => [[e[0], e[1]], [e.at(-1), e.at(-2)]].forEach(([p, vecino]) => {
      extremos.set(String(p), [...(extremos.get(String(p)) ?? []), { p, vecino, i }])
    }))
    const juntas = [...extremos.values()].filter((v) => v.length === 2)
    // 33 juntas y los 2 nodos de Monjas: los de la «R» de CATEDRAL y la estación eran lecturas falsas (#274)
    expect([juntas.length, [...extremos.values()].filter((v) => v.length > 2).length]).toEqual([33, 2])
    const aM = ([px, py]) => [(px - MARCO_TRANVIAS.x) * METRO, (py - MARCO_TRANVIAS.y) * METRO]
    const unidad = ([x0, y0], [x1, y1]) => [(x1 - x0) / Math.hypot(x1 - x0, y1 - y0), (y1 - y0) / Math.hypot(x1 - x0, y1 - y0)]
    const tris = tranvias1911.partes[0].triangulos
    const huecos = []
    for (const [{ p, vecino: a }, { vecino: b }] of juntas) {
      const [pa, pp, pb] = [a, p, b].map(aM)
      const [da, db] = [unidad(pa, pp), unidad(pp, pb)]
      const [ex, ey] = [da[0] - db[0], da[1] - db[1]]
      if (Math.hypot(ex, ey) < 1e-9) continue // sin giro no hay lado de fuera
      const [ux, uy] = unidad([0, 0], [ex, ey])
      // el medio de la cabeza del riel por la bisectriz: en un inglete, a 0,5685 m / cos(giro / 2) del vértice; en el
      // codo de un giro de más de 120°, a 0,5685 m
      const giro = Math.acos(Math.max(-1, Math.min(1, da[0] * db[0] + da[1] * db[1])))
      const r = (1.067 / 2 + 0.07 / 2) / (giro > (2 * Math.PI) / 3 ? 1 : Math.cos(giro / 2))
      const cerca = tris.filter((t) => t.some(([x, y]) => Math.hypot(x - pp[0], y - pp[1]) < 20))
      if (!cerca.some((t) => dentro([pp[0] + ux * r, pp[1] + uy * r], t))) huecos.push([String(p), +(giro * 180 / Math.PI).toFixed(1)])
    }
    expect(huecos).toEqual([])
  })

  describe('los nodos de tres ramales (#274)', () => {
    const ejes = EJES['1911']
    const nodos = () => {
      const extremos = new Map()
      ejes.forEach((e) => [e[0], e.at(-1)].forEach((p) => extremos.set(String(p), (extremos.get(String(p)) ?? 0) + 1)))
      return [...extremos].filter(([, n]) => n > 2).map(([k]) => k).sort()
    }

    it('solo quedan en Monjas, donde el plano de 1911 dibuja la bifurcación de la calle Sur 2', () => {
      // [8860, 6900] y [8893, 6900]: las líneas del este, del oeste y del sur se juntan en la esquina de Monjas
      expect(nodos()).toEqual(['8860,6900', '8893,6900'])
    })

    it('ningún eje cae en el relleno rojo del edificio de la Estación del F.C. (Central)', () => {
      // el componente rojo del edificio en el plano calzado: x 13279–13385, y 7693–7742 (px del mosaico). La línea pasa
      // junto a su esquina de abajo (y ≥ 7733 desde x 13277) y su extremo sigue a menos de 30 m de la estación (test de
      // los extremos); se mira la parte del edificio que queda por encima de ella
      const dentro = ejes.flatMap((e, i) => e.filter(([x, y]) => x >= 13277 && x <= 13387 && y >= 7691 && y <= 7725).map((p) => [i, p]))
      expect(dentro).toEqual([])
    })

    it('bajo la «R» de CATEDRAL hay una sola vía: el puente leído a mano, sin la rama que rodea la letra', () => {
      const [a, b] = [[9311, 7011], [9365, 7024]]
      const aRecta = ([x, y]) => Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
      const enElTramo = ([x, y]) => (x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) >= 0 && x <= b[0]
      const paralelas = ejes.filter((e) => e.every((p) => enElTramo(p) && aRecta(p) <= 5))
      expect(paralelas).toEqual([[a, b]])
    })

    it('en [9311, 7011] el riel exterior sigue de un eje al otro (la junta pasa a ser de dos extremos)', () => {
      const tris = tranvias1911.partes[0].triangulos
      const aM = ([px, py]) => [(px - MARCO_TRANVIAS.x) * METRO, (py - MARCO_TRANVIAS.y) * METRO]
      // 32 llega por [9304, 7014] y el puente sigue a [9365, 7024]: giro de 36,7°; por fuera, la mitad de la cabeza del
      // riel queda a 0,5685 m / cos(giro / 2) del vértice por la bisectriz exterior
      const [pa, pp, pb] = [[9304, 7014], [9311, 7011], [9365, 7024]].map(aM)
      const u = (p, q) => [(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1])]
      const [da, db] = [u(pa, pp), u(pp, pb)]
      const e = u([0, 0], [da[0] - db[0], da[1] - db[1]])
      const giro = Math.acos(da[0] * db[0] + da[1] * db[1])
      const r = (1.067 / 2 + 0.07 / 2) / Math.cos(giro / 2)
      expect(tris.some((t) => dentro([pp[0] + e[0] * r, pp[1] + e[1] * r], t))).toBe(true)
    })
  })

  it('el texto dice de dónde sale y lo que no dibuja', () => {
    expect(tranvias1911.fuente).toContain('«Tranvías Eléctricos»')
    expect(tranvias1911.fuente).toContain('https://maps.princeton.edu/catalog/princeton-05741v14j')
    expect(tranvias1911.verificar.join(' ')).toMatch(/linderos de las parroquias/)
    expect(tranvias1911.verificar.join(' ')).toMatch(/trocha de 1,067 m/)
  })
})
