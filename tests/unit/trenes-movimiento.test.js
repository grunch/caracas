// El movimiento de los trenes (#554, T82.TREN.3): src/trenes/movimiento.js, lógica pura.
import { describe, test, expect } from 'vitest'
import {
  VELOCIDADES, TRENES, MARCHA, planDeViaje, estadoEn, estadoQuieto, puntoEn,
} from '../../src/trenes/movimiento.js'
import { RUTAS } from '../../src/trenes/rutas.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const PLANES = RUTAS.map((r) => planDeViaje(r))
const plan = (id) => PLANES.find((p) => p.ruta.id === id)
const distanciaM = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * METRO

/** Distancia en metros del punto p (píxeles) al lado a→b. */
const aLado = (p, a, b) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(p.x - (a[0] + t * dx), p.y - (a[1] + t * dy)) * METRO
}
const aLaRuta = (p, ruta) => Math.min(...ruta.puntos.slice(1).map((b, i) => aLado(p, ruta.puntos[i], b)))

/** Estados cada `paso` segundos a lo largo de un ciclo entero. */
const ciclo = (p, paso = 2) => Array.from({ length: Math.ceil(p.periodo / paso) + 1 }, (_, k) => estadoEn(p, k * paso))

/** Una ruta de juguete: una L de 400 m y 600 m, con una parada intermedia y el extremo dentro del plano. */
const JUGUETE = Object.freeze({
  id: 'juguete', linea: 'central', epoca: 5,
  puntos: [[0, 0], [800, 0], [800, 1200]],
  ocultos: [],
  paradas: [{ id: 'a', tipo: 'estacion', s: 0 }, { id: 'b', tipo: 'intermedia', s: 500 }],
  largoM: 1000,
  fin: { tipo: 'estacion', motivo: 'de juguete' },
})

describe('las constantes ilustrativas', () => {
  test('cada línea tiene velocidad de llano y de montaña, más baja en la montaña, y su nota', () => {
    for (const linea of ['la-guaira', 'central', 'gran-ferrocarril']) {
      const v = VELOCIDADES[linea]
      expect(v.montañaKmh, linea).toBeLessThan(v.llanoKmh)
      expect(v.llanoKmh, linea).toBeLessThanOrEqual(35)
      expect(v.montañaKmh, linea).toBeGreaterThan(5)
    }
    expect(VELOCIDADES.nota).toMatch(/ilustrativ/)
    expect(TRENES.nota).toMatch(/ilustrativ/)
    expect(MARCHA.nota).toMatch(/ilustrativ/)
  })

  test('cada tren es una locomotora delante y sus coches, como pide #554', () => {
    expect(TRENES['la-guaira'].vehiculos.map((v) => v.tipo)).toEqual(['locomotora', 'coche', 'coche', 'coche'])
    expect(TRENES.central.vehiculos.map((v) => v.tipo)).toEqual(['locomotora', 'coche', 'coche'])
    expect(TRENES['gran-ferrocarril'].vehiculos.map((v) => v.tipo)).toEqual(['locomotora', 'tender', 'coche', 'coche', 'coche', 'coche'])
  })
})

describe('puntoEn: la posición sobre la polilínea por su abscisa en metros', () => {
  test('en las puntas, en un vértice y en medio de un lado', () => {
    const p = planDeViaje(JUGUETE)
    expect(puntoEn(p, 0)).toMatchObject({ x: 0, y: 0 })
    expect(puntoEn(p, 400)).toMatchObject({ x: 800, y: 0 })
    expect(puntoEn(p, 700)).toMatchObject({ x: 800, y: 600 })
    expect(puntoEn(p, 1000)).toMatchObject({ x: 800, y: 1200 })
    expect(puntoEn(p, -5)).toMatchObject({ x: 0, y: 0 })
    expect(puntoEn(p, 5000)).toMatchObject({ x: 800, y: 1200 })
  })
})

describe('el tren nunca sale de la polilínea', () => {
  test.each(RUTAS.map((r) => r.id))('%s: cada vehículo, en todo el ciclo, a menos de 1 mm de la ruta', (id) => {
    const p = plan(id)
    let peor = 0
    for (const e of ciclo(p, 3)) {
      for (const v of e.vehiculos) {
        expect(v.s, `${id} t=${e.t}`).toBeGreaterThanOrEqual(0)
        expect(v.s, `${id} t=${e.t}`).toBeLessThanOrEqual(p.largoM + 1e-9)
        peor = Math.max(peor, aLaRuta(v, p.ruta))
      }
    }
    expect(peor).toBeLessThan(0.001)
  })
})

describe('el túnel de El Calvario', () => {
  const conTunel = RUTAS.filter((r) => r.ocultos.length > 0).map((r) => r.id)

  test('las rutas con túnel son las del Gran Ferrocarril', () => {
    expect(conTunel).toEqual(['gran-ferrocarril-1911', 'gran-ferrocarril-1936', 'gran-ferrocarril-1946'])
  })

  test.each(conTunel)('%s: entre las bocas ningún vehículo está visible, y fuera sí', (id) => {
    const p = plan(id)
    const [{ desde, hasta }] = p.ruta.ocultos
    const [a, b] = [p.ruta.puntos[desde], p.ruta.puntos[hasta]]
    let dentro = 0
    let fuera = 0
    for (const e of ciclo(p, 1)) {
      for (const v of e.vehiculos) {
        const enTunel = v.s > p.abscisas[desde] && v.s < p.abscisas[hasta]
        if (enTunel) {
          dentro += 1
          expect(v.visible, `${id} t=${e.t} s=${v.s}`).toBe(false)
          expect(aLado(v, a, b)).toBeLessThan(0.001)
        } else if (v.opacidad > 0) {
          fuera += 1
          expect(v.visible, `${id} t=${e.t} s=${v.s}`).toBe(true)
        }
      }
    }
    expect(dentro).toBeGreaterThan(50)
    expect(fuera).toBeGreaterThan(500)
  })

  test('el tiempo dentro del túnel corresponde a su largo', () => {
    const p = plan('gran-ferrocarril-1911')
    const loco = (e) => e.vehiculos[0]
    const ida = ciclo(p, 0.5).filter((e) => e.fase === 'ida' && !loco(e).visible && loco(e).opacidad > 0)
    const segundos = ida.length * 0.5
    const largo = p.ruta.ocultos[0].largoM
    const vMax = VELOCIDADES['gran-ferrocarril'].llanoKmh / 3.6
    expect(segundos).toBeGreaterThanOrEqual(largo / vMax - 1)
  })
})

describe('las paradas', () => {
  test.each(RUTAS.map((r) => r.id))('%s: parado, la velocidad es 0 y el tren no se mueve', (id) => {
    const p = plan(id)
    const paradas = p.fases.filter((f) => f.velocidad === 0)
    expect(paradas.map((f) => f.fase)).toEqual(expect.arrayContaining(['estacion', 'extremo']))
    for (const f of paradas) {
      const [a, b, c] = [f.t0 + 0.01, (f.t0 + f.t1) / 2, f.t1 - 0.01].map((t) => estadoEn(p, t))
      for (const e of [a, b, c]) expect(e.velocidad, `${id} ${f.fase}`).toBe(0)
      // quieto: en una parada, todo el rato; en la estación y el extremo, a cada lado de la maniobra
      const cuarto = estadoEn(p, f.t0 + f.duracion / 4)
      expect(cuarto.vehiculos.map((v) => v.s)).toEqual(a.vehiculos.map((v) => v.s))
      if (f.fase === 'parada') expect(c.vehiculos.map((v) => v.s)).toEqual(a.vehiculos.map((v) => v.s))
      else expect(c.vehiculos.map((v) => v.s)).toEqual(estadoEn(p, f.t1 - f.duracion / 4).vehiculos.map((v) => v.s))
    }
  })

  test('el Gran Ferrocarril para en Palo Grande a la ida y a la vuelta, con el tren centrado en la marca', () => {
    for (const id of ['gran-ferrocarril-1911', 'gran-ferrocarril-1936']) {
      const p = plan(id)
      const pg = p.ruta.paradas.find((x) => x.id === 'palo-grande').s
      const enPG = p.fases.filter((f) => f.fase === 'parada')
      expect(enPG.map((f) => f.sentido), id).toEqual([1, -1])
      for (const f of enPG) {
        const { vehiculos } = estadoEn(p, (f.t0 + f.t1) / 2)
        const medio = (vehiculos[0].s + vehiculos.at(-1).s) / 2
        expect(Math.abs(medio - pg), id).toBeLessThan(3)
      }
    }
  })

  test('acelera al salir y frena al llegar, sin pasar la velocidad de la línea', () => {
    const p = plan('la-guaira-1936')
    const vMax = VELOCIDADES['la-guaira'].llanoKmh / 3.6
    const ida = p.fases.find((f) => f.fase === 'ida')
    const vs = Array.from({ length: 200 }, (_, k) => estadoEn(p, ida.t0 + ((ida.t1 - ida.t0) * k) / 199).velocidad)
    expect(Math.max(...vs)).toBeLessThanOrEqual(vMax + 1e-9)
    expect(Math.max(...vs)).toBeGreaterThan(vMax * 0.9)
    // a los 5 s de salir todavía va lento: no arranca de golpe
    expect(estadoEn(p, ida.t0 + 5).velocidad).toBeLessThanOrEqual(MARCHA.aceleracion * 5 + 0.05)
    expect(estadoEn(p, ida.t0 + 5).velocidad).toBeGreaterThan(0)
    expect(estadoEn(p, ida.t1 - 5).velocidad).toBeLessThanOrEqual(MARCHA.frenado * 5 + 0.05)
  })

  test('la posición sigue a la velocidad: lo recorrido es la integral de la velocidad, también al arrancar y al frenar', () => {
    const p = plan('central-1936')
    const ida = p.fases.find((f) => f.fase === 'ida')
    const s = (t) => estadoEn(p, t).vehiculos[0].s
    // a los 0,1 s de salir, con 0,2 m/s², lleva 1 mm (a t²/2) y no 3 cm
    expect(s(ida.t0 + 0.1) - s(ida.t0)).toBeCloseTo((MARCHA.aceleracion * 0.1 ** 2) / 2, 4)
    // y en todo el viaje la derivada de la posición es la velocidad que devuelve
    const h = 0.01
    let peor = 0
    for (let t = ida.t0 + 0.5; t < ida.t1 - 0.5; t += 0.37) {
      peor = Math.max(peor, Math.abs((s(t + h) - s(t - h)) / (2 * h) - estadoEn(p, t).velocidad))
    }
    expect(peor).toBeLessThan(0.02)
  })

  test('en la montaña va más lento: con una cuesta del 4 % el viaje tarda más', () => {
    const llano = planDeViaje(JUGUETE)
    const cuesta = planDeViaje(JUGUETE, { alturaEn: (x, y) => (x + y) * METRO * 0.04 })
    const dur = (p) => p.fases.find((f) => f.fase === 'ida').t1 - p.fases.find((f) => f.fase === 'ida').t0
    expect(dur(cuesta)).toBeGreaterThan(dur(llano) * 1.3)
    const ida = cuesta.fases.find((f) => f.fase === 'ida')
    const vs = Array.from({ length: 100 }, (_, k) => estadoEn(cuesta, ida.t0 + ((ida.t1 - ida.t0) * k) / 99).velocidad)
    expect(Math.max(...vs)).toBeLessThanOrEqual(VELOCIDADES.central.montañaKmh / 3.6 + 1e-9)
  })
})

describe('la vuelta', () => {
  test.each(RUTAS.map((r) => r.id))('%s: invierte el sentido y deja la locomotora delante', (id) => {
    const p = plan(id)
    const enMarcha = ciclo(p, 5).filter((e) => e.velocidad > 0)
    expect(new Set(enMarcha.map((e) => e.sentido))).toEqual(new Set([1, -1]))
    for (const e of enMarcha) {
      const [loco, ...resto] = e.vehiculos
      expect(loco.tipo).toBe('locomotora')
      // delante, en el sentido de la marcha
      for (const v of resto) expect(Math.sign(loco.s - v.s), `${id} t=${e.t}`).toBe(e.sentido)
      // y mirando hacia donde va
      const adelante = puntoEn(p, loco.s + e.sentido * 2)
      const rumbo = Math.atan2(adelante.y - loco.y, adelante.x - loco.x)
      const diferencia = Math.abs(Math.atan2(Math.sin(rumbo - loco.rumbo), Math.cos(rumbo - loco.rumbo)))
      expect(diferencia, `${id} t=${e.t}`).toBeLessThan(0.6)
    }
  })

  test('en el extremo de borde el tren da la vuelta fuera de cuadro', () => {
    for (const p of PLANES) {
      const f = p.fases.find((x) => x.fase === 'extremo')
      for (const t of [f.t0 + 0.01, (f.t0 + f.t1) / 2, f.t1 - 0.01]) {
        for (const v of estadoEn(p, t).vehiculos) expect(v.opacidad, p.ruta.id).toBe(0)
      }
    }
  })

  test('en la estación la locomotora cambia de punta durante la maniobra, sin verse el salto', () => {
    const p = plan('central-1936')
    const f = p.fases.find((x) => x.fase === 'estacion')
    const antes = estadoEn(p, f.t0 + 1)
    const despues = estadoEn(p, f.t1 - 1)
    expect(antes.sentido).toBe(-1)
    expect(despues.sentido).toBe(1)
    expect(antes.vehiculos[0].s).toBeLessThan(antes.vehiculos.at(-1).s)
    expect(despues.vehiculos[0].s).toBeGreaterThan(despues.vehiculos.at(-1).s)
    const medio = estadoEn(p, (f.t0 + f.t1) / 2)
    expect(medio.vehiculos.every((v) => v.opacidad === 0)).toBe(true)
    expect(antes.vehiculos.every((v) => v.opacidad === 1)).toBe(true)
  })

  test('el fundido junto al borde va de 1 a 0 a medida que el tren se acerca', () => {
    const p = plan('central-1936')
    const ida = p.fases.find((f) => f.fase === 'ida')
    const ops = Array.from({ length: 400 }, (_, k) => estadoEn(p, ida.t0 + ((ida.t1 - ida.t0) * k) / 399).vehiculos[0].opacidad)
    expect(ops[0]).toBe(1)
    expect(ops.at(-1)).toBe(0)
    expect(ops.some((o) => o > 0 && o < 1)).toBe(true)
    for (let k = 1; k < ops.length; k++) expect(ops[k]).toBeLessThanOrEqual(ops[k - 1] + 1e-12)
  })

  test('una ruta que no termina en un borde no se funde en su extremo', () => {
    const p = planDeViaje(JUGUETE)
    const ida = p.fases.find((f) => f.fase === 'ida')
    expect(estadoEn(p, ida.t1 - 0.5).vehiculos.every((v) => v.opacidad === 1)).toBe(true)
  })
})

describe('los coches siguen la curva a la distancia de enganche', () => {
  test.each(RUTAS.map((r) => r.id))('%s: la separación entre vehículos vecinos, medida en línea recta, es la del enganche', (id) => {
    const p = plan(id)
    const { vehiculos } = TRENES[p.ruta.linea]
    let peor = 0
    let enCurva = 0
    for (const e of ciclo(p, 2)) {
      for (let k = 1; k < e.vehiculos.length; k++) {
        const esperado = (vehiculos[k - 1].largoM + vehiculos[k].largoM) / 2 + TRENES.holguraM
        const medido = distanciaM(e.vehiculos[k - 1], e.vehiculos[k])
        peor = Math.max(peor, Math.abs(medido - esperado))
        // en curva: la abscisa entre los dos es más larga que la cuerda
        if (Math.abs(e.vehiculos[k - 1].s - e.vehiculos[k].s) - medido > 0.01) enCurva += 1
      }
    }
    expect(peor, id).toBeLessThan(0.01)
    expect(enCurva, id).toBeGreaterThan(0)
  })

  test('cada coche lleva su propio rumbo: en una curva no es el de la locomotora', () => {
    const p = planDeViaje(JUGUETE)
    const ida = p.fases.find((f) => f.fase === 'ida')
    // cuando la locomotora ya dobló la esquina de la L y el último coche no
    let visto = false
    for (let t = ida.t0; t < ida.t1; t += 0.5) {
      const { vehiculos } = estadoEn(p, t)
      if (vehiculos[0].s > 405 && vehiculos.at(-1).s < 395) {
        expect(Math.abs(vehiculos[0].rumbo - Math.PI / 2)).toBeLessThan(1e-6)
        expect(Math.abs(vehiculos.at(-1).rumbo)).toBeLessThan(1e-6)
        visto = true
      }
    }
    expect(visto).toBe(true)
  })
})

describe('el modo quieto (?quieto, ?capture)', () => {
  test.each(RUTAS.map((r) => r.id))('%s: siempre la misma posición, a la vista y fuera del túnel', (id) => {
    const p = plan(id)
    const a = estadoQuieto(p)
    const b = estadoQuieto(planDeViaje(RUTAS.find((r) => r.id === id)))
    expect(b).toEqual(a)
    expect(a.velocidad).toBeGreaterThan(0)
    expect(a.vehiculos.every((v) => v.visible && v.opacidad === 1)).toBe(true)
  })

  test('el estado depende solo del tiempo que se le pasa, y el ciclo se repite', () => {
    const p = plan('la-guaira-1911')
    expect(estadoEn(p, 123.4)).toEqual(estadoEn(p, 123.4))
    const a = estadoEn(p, 77)
    const b = estadoEn(p, 77 + p.periodo * 3)
    expect(b.vehiculos.map((v) => v.s)).toEqual(a.vehiculos.map((v) => v.s).map((s) => expect.closeTo(s, 6)))
    expect(estadoEn(p, -p.periodo + 77).vehiculos[0].s).toBeCloseTo(a.vehiculos[0].s, 6)
  })

  test('el plan y los estados están congelados', () => {
    const p = plan('central-1889')
    expect(Object.isFrozen(p)).toBe(true)
    const e = estadoEn(p, 10)
    expect(Object.isFrozen(e)).toBe(true)
    expect(Object.isFrozen(e.vehiculos[0])).toBe(true)
  })

  test('una ruta más corta que su tren no se puede recorrer', () => {
    const corta = { ...JUGUETE, puntos: [[0, 0], [40, 0]], largoM: 20, paradas: [{ id: 'a', tipo: 'estacion', s: 0 }] }
    expect(() => planDeViaje(corta)).toThrow(/corta/)
  })

  test('una ruta plegada, donde ningún par de puntos queda a un enganche, da error en vez de colgarse', () => {
    // un zigzag de 5 m de ancho y 300 m de largo: la cuerda más larga no llega a los 9 m del primer enganche
    const zigzag = Array.from({ length: 61 }, (_, k) => [k % 2 ? 10 : 0, k * 0.1])
    const plegada = { ...JUGUETE, puntos: zigzag, paradas: [{ id: 'a', tipo: 'estacion', s: 0 }] }
    expect(() => planDeViaje(plegada)).toThrow(/no cabe/)
  })

  test('un tramo de menos de un metro entre dos paradas también lleva velocidad', () => {
    // la parada en 990,25 m deja a la locomotora a 999,5 m: el último tramo de la ida mide medio metro
    const p = planDeViaje({ ...JUGUETE, paradas: [JUGUETE.paradas[0], { id: 'b', tipo: 'intermedia', s: 990.25 }] })
    const ultima = p.fases.filter((f) => f.fase === 'ida').at(-1)
    expect(Math.abs(ultima.ss.at(-1) - ultima.ss[0])).toBeLessThan(1)
    const medio = estadoEn(p, (ultima.t0 + ultima.t1) / 2)
    expect(medio.velocidad).toBeGreaterThan(0)
    expect(medio.vehiculos[0].s).toBeGreaterThan(ultima.ss[0])
  })

  test('una línea sin tren definido no se puede recorrer', () => {
    expect(() => planDeViaje({ ...JUGUETE, linea: 'tranvia' })).toThrow(/tranvia/)
  })
})

test('cada muestra acumula el tiempo de su tramo sin cambiar la marcha', () => {
  for (const { fases } of PLANES) for (const { ss, vs, ts } of fases) {
    if (!ts) continue
    expect(ts[0]).toBe(0)
    expect(ts.length).toBe(ss.length)
    const ds = Math.abs(ss.at(-1) - ss[0]) / (ss.length - 1)
    let error = 0
    for (let k = 1; k < ts.length; k++) {
      error = Math.max(error, Math.abs(ts[k] - ts[k - 1] - 2 * ds / (vs[k - 1] + vs[k])))
    }
    expect(error).toBeLessThan(1e-8)
  }
})
