import { describe, test, expect } from 'vitest'
import {
  ALCANCE_M, OJOS_SENTADO_M, aLocal, aMundo, distanciaAlCoche, ojosEn, puestoMasCercano, puestoOpuesto, puntoDeBajada,
} from '../../src/tranvias-mov/abordo.js'
import { PARADA, arrimar, avanzarReloj, parada, puntoDeLaRuta, tiempoEn } from '../../src/tranvias-mov/parada.js'
import { estadoEn, planDeViaje } from '../../src/tranvias-mov/movimiento.js'
import { rutasConTranvia } from '../../src/tranvias-mov/servicio.js'
import { ASIENTO_M, ESTRIBO_Z_M, LARGO_M, PUESTOS } from '../../src/tranvias-mov/modelo/datos.js'
import { crearSubirse } from '../../src/tranvias-mov/subirse.js'
import { ofrecerTranvias } from '../../src/tranvias-mov/puerta.js'

const marco = (rumbo = 0, x = 0, y = 0, z = 0) => ({
  x, y, z, rumbo, f: [Math.cos(rumbo), 0, Math.sin(rumbo)], u: [0, 1, 0], s: [-Math.sin(rumbo), 0, Math.cos(rumbo)],
})
const cerca = (p, q) => Object.entries(q).forEach(([k, v]) => expect(p[k], k).toBeCloseTo(v, 6))

describe('a bordo del tranvía: dónde se sube, se sienta y se baja', () => {
  test('del mundo al coche y de vuelta', () => {
    const m = marco(0.7, 10, 3, -5)
    cerca(aLocal(m, aMundo(m, { x: 2, y: 1, z: -0.5 })), { x: 2, y: 1, z: -0.5 })
  })

  test('la distancia se mide hasta el costado del coche, no hasta su centro', () => {
    expect(distanciaAlCoche(marco(), { x: 0, z: ESTRIBO_Z_M + 2 })).toBeCloseTo(2)
    expect(distanciaAlCoche(marco(), { x: LARGO_M / 2 + 3, z: 0 })).toBeCloseTo(3)
    expect(distanciaAlCoche(marco(), { x: 1, z: 0.2 })).toBe(0)
  })

  test('quien sube toma el puesto libre más cercano', () => {
    PUESTOS.forEach((p, k) => expect(puestoMasCercano(marco(1, 4, 0, 4), aMundo(marco(1, 4, 0, 4), { x: p.x, y: 0, z: p.z * 3 }))).toBe(k))
  })

  test('cuando el coche cambia de sentido, quien va sentado sigue en el mismo lugar del mundo (salvo lo que se corre al voltear el respaldo)', () => {
    PUESTOS.forEach((p, k) => {
      const q = PUESTOS[puestoOpuesto(k)]
      expect(Math.abs(q.x + p.x)).toBeLessThan(0.13)
      expect(q.z).toBeCloseTo(-p.z)
    })
  })

  test('los ojos van sobre el asiento', () => {
    expect(ojosEn(marco(0, 0, 100, 0), 0).y).toBeCloseTo(100 + ASIENTO_M + OJOS_SENTADO_M)
  })

  test('se baja por el lado del puesto; si ahí hay una casa, por el otro; si no hay lugar, no se baja', () => {
    const m = marco()
    const k = PUESTOS.findIndex((p) => p.z > 0)
    const porSuLado = puntoDeBajada(m, k, () => true)
    expect(porSuLado.z).toBeGreaterThan(ESTRIBO_Z_M)
    expect(distanciaAlCoche(m, porSuLado)).toBeLessThan(ALCANCE_M)
    expect(puntoDeBajada(m, k, (x, z) => z < 0).z).toBeLessThan(-ESTRIBO_Z_M)
    expect(puntoDeBajada(m, k, () => false)).toBe(null)
  })
})

describe('parar el tranvía', () => {
  const plan = planDeViaje(rutasConTranvia(4)[0])
  const s = 600

  test('tiempoEn encuentra el momento en que pasa por un punto, en los dos sentidos', () => {
    for (const sentido of [1, -1]) {
      const e = estadoEn(plan, tiempoEn(plan, s, sentido))
      expect(e.vehiculos[0].s).toBeCloseTo(s, 1)
      expect(e.sentido).toBe(sentido)
    }
  })

  test('puntoDeLaRuta da el lugar de la vía más cercano', () => {
    const v = estadoEn(plan, tiempoEn(plan, s, 1)).vehiculos[0]
    const p = puntoDeLaRuta(plan, v)
    expect(p.s).toBeCloseTo(s, 0)
    expect(p.dist).toBeLessThan(0.1)
  })

  test('llega, frena sin pasarse, espera y sigue', () => {
    let r = parada(plan, { tau: tiempoEn(plan, s - 60, 1), ritmo: 1 }, s)
    expect(r.parada.sentido).toBe(1)
    let t = 0
    let mayor = 0
    while (!r.parada?.detenido && t < 120) {
      r = avanzarReloj(plan, r, 1 / 30)
      mayor = Math.max(mayor, estadoEn(plan, r.tau).vehiculos[0].s)
      t += 1 / 30
    }
    expect(t).toBeGreaterThan(10)
    expect(t).toBeLessThan(40)
    expect(mayor).toBeLessThanOrEqual(s + 0.1)
    expect(mayor).toBeGreaterThan(s - 0.3)
    const quieto = avanzarReloj(plan, r, 5)
    expect(quieto.tau).toBe(r.tau)
    expect(avanzarReloj(plan, r, 300).parada).not.toBe(null) // la pestaña oculta no gasta la espera
    let sigue = r
    for (let k = 0; k < (PARADA.esperaS + 8) * 30; k++) sigue = avanzarReloj(plan, sigue, 1 / 30)
    expect(sigue.parada).toBe(null)
    expect(sigue.ritmo).toBe(1)
    expect(sigue.tau).toBeGreaterThan(r.tau)
  })

  test('si el coche está lejos o ya pasó, se arrima: queda a menos de un minuto y viniendo hacia el punto', () => {
    for (const desde of [s + 30, s + 900]) {
      const r = arrimar(plan, { tau: tiempoEn(plan, desde, 1), ritmo: 1 }, s)
      const e = estadoEn(plan, r.tau)
      expect(Math.sign(s - e.vehiculos[0].s)).toBe(e.sentido)
      expect(Math.abs(s - e.vehiculos[0].s)).toBeLessThanOrEqual(PARADA.desdeM + 0.5)
      expect(r.aparece).toBe(0)
    }
  })

  test('si ya viene cerca no se lo mueve', () => {
    const tau = tiempoEn(plan, s - 90, 1)
    expect(arrimar(plan, { tau, ritmo: 1 }, s).tau).toBe(tau)
  })
})

describe('subirse: lo que se le ofrece a quien camina', () => {
  const evento = (code) => ({ code, preventDefault() {}, stopImmediatePropagation() {} })
  function armar({ coches = [{ ruta: 'r', marco: marco(0, 0, 0, 3) }], via = { ruta: 'r', dist: 3, x: 0, z: 2, falta: null }, libre = () => true } = {}) {
    const hecho = []
    const capa = {
      coches: ({ x, z }) => (Number.isFinite(x + z) ? coches : []),
      marcoDe: (ruta) => coches.find((c) => c.ruta === ruta)?.marco ?? null,
      viaCerca: ({ x, z }) => (Number.isFinite(x + z) ? via : null),
      llamar: (p) => hecho.push(['llamar', p]),
      llevar: (ruta) => hecho.push(['llevar', ruta]),
    }
    ofrecerTranvias(capa)
    return { s: crearSubirse({ libre }), hecho, coches }
  }
  const aqui = { x: 0, z: 0, rumbo: 0 }

  test('al lado del coche, E sube; a bordo la vista va con el coche y E baja junto a él', () => {
    const { s, hecho, coches } = armar()
    s.update(aqui)
    expect(s.oferta).toBe('subir')
    expect(s.tecla(evento('KeyE'))).toBe(true)
    expect(s.abordo).toBe(true)
    expect(hecho).toContainEqual(['llevar', 'r'])
    const a = s.update(aqui)
    coches[0] = { ruta: 'r', marco: marco(0, 5, 0, 3) }
    const b = s.update(aqui)
    expect(b.ojos.x - a.ojos.x).toBeCloseTo(5)
    s.tecla(evento('KeyE'))
    expect(s.abordo).toBe(false)
    expect(hecho).toContainEqual(['llevar', null])
    expect(distanciaAlCoche(coches[0].marco, s.update(aqui).bajada)).toBeLessThan(ALCANCE_M)
  })

  test('la vista gira lo que gira el coche, y en el extremo de la línea no se da vuelta', () => {
    const { s, coches } = armar()
    s.update(aqui)
    s.tecla(evento('KeyE'))
    const antes = s.update(aqui)
    coches[0] = { ruta: 'r', marco: marco(0.2, 0, 0, 3) }
    expect(s.update(aqui).giro).toBeCloseTo(0.2)
    coches[0] = { ruta: 'r', marco: marco(0.2 + Math.PI, 0, 0, 3) }
    const vuelta = s.update(aqui)
    expect(vuelta.giro).toBeCloseTo(0)
    coches[0] = { ruta: 'r', marco: marco(Math.PI, 0, 0, 3) }
    const fin = s.update(aqui)
    // 0.2 + π → π: además de girar con la vía, aquí no hubo cambio de sentido
    expect(fin.mira).toBe(null)
    expect(Math.hypot(fin.ojos.x - antes.ojos.x, fin.ojos.z - antes.ojos.z)).toBeLessThan(0.13)
  })

  test('A y D cambian de puesto', () => {
    const { s } = armar()
    s.update(aqui)
    s.tecla(evento('KeyE'))
    const a = s.update(aqui).ojos
    expect(s.tecla(evento('KeyD'))).toBe(true)
    expect(s.update(aqui).ojos).not.toEqual(a)
  })

  test('sin coche al lado pero junto a la vía, E lo llama; lejos de la vía solo se dice a cuánto queda', () => {
    const junto = armar({ coches: [] })
    junto.s.update(aqui)
    expect(junto.s.oferta).toBe('llamar')
    junto.s.tecla(evento('KeyE'))
    expect(junto.hecho[0][0]).toBe('llamar')
    const lejos = armar({ coches: [], via: { ruta: 'r', dist: 90, x: 90, z: 0, falta: null } })
    lejos.s.update(aqui)
    expect(lejos.s.oferta).toBe('ir')
    expect(lejos.s.texto).toMatch(/90 m/)
    expect(lejos.s.tecla(evento('KeyE'))).toBe(false)
  })

  test('sin lugar donde pisar no se baja, y se avisa', () => {
    const { s } = armar({ libre: () => false })
    s.update(aqui)
    s.tecla(evento('KeyE'))
    s.tecla(evento('KeyE'))
    expect(s.abordo).toBe(true)
    expect(s.texto).toMatch(/no hay/i)
  })

  test('D apretada cambia un solo puesto', () => {
    const { s } = armar()
    s.update(aqui)
    s.tecla(evento('KeyE'))
    s.tecla(evento('KeyD'))
    const puesto = s.puesto
    expect(s.tecla({ ...evento('KeyD'), repeat: true })).toBe(true)
    expect(s.puesto).toBe(puesto)
  })

  test('bajar justo cuando el coche desapareció también deja en la calle', () => {
    const { s, coches } = armar()
    s.update(aqui)
    s.tecla(evento('KeyE'))
    s.update(aqui)
    coches.length = 0
    s.tecla(evento('KeyE'))
    expect(s.update(aqui)).toEqual({ perdido: true })
    expect(s.abordo).toBe(false)
  })

  test('si el coche deja de existir (cambió la época), se baja solo', () => {
    const { s, coches } = armar()
    s.update(aqui)
    s.tecla(evento('KeyE'))
    coches.length = 0
    expect(s.update(aqui).perdido).toBe(true)
    expect(s.abordo).toBe(false)
  })

  test('sin tranvías no se ofrece nada', () => {
    ofrecerTranvias(null)
    const s = crearSubirse({ libre: () => true })
    s.update(aqui)
    expect(s.oferta).toBe(null)
    expect(s.tecla(evento('KeyE'))).toBe(false)
  })
})
