// La vida de las guacamayas (src/guacamayas/cielo.js): bandadas que cruzan, parejas posadas, despegues y llegadas.
import { describe, test, expect } from 'vitest'
import { crearCielo } from '../../../src/guacamayas/cielo.js'
import { vistaDe, enCampo } from '../../../src/guacamayas/trazado.js'
import { crearPerchero, perchaDeCasa, posadasEn } from '../../../src/guacamayas/perchas.js'
import { empacarHistoria } from '../../../src/historia-casa.js'

const sorteador = (semilla = 1) => { let a = semilla; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const DT = 1 / 60
/** La época `e` de un lugar; con decimales, a mitad de la ola que va a la siguiente. */
const en = (e) => ({ de: Math.floor(e), a: Math.ceil(e), frente: e - Math.floor(e) })

/** Una cámara en `ojo` que mira hacia `a`. */
const mirando = (ojo, a) => vistaDe({ ojo, hacia: a, tan: Math.tan((35 * Math.PI) / 360), aspecto: 16 / 9 })
const DE_LEJOS = mirando([0, 745, 1300], [0, 0, 0]) // la vista con que abre el sitio
const DE_CERCA = mirando([0, 45, 80], [0, 5, 0])

const percha = (id, x, z, extra = {}) => ({ id, tipo: 'cumbrera', x, z, a: [x - 4, 6, z], b: [x + 4, 6, z], ancla: [x, z], rumbo: 0, inclina: 0.47, semilla: 7, conAves: true, nace: 1, muere: 0, escalaPisos: () => 1, deVuelta: () => 0.14, ...extra })

function cielo({ perchas = [], semilla = 1, suelo = () => 0, ...opciones } = {}) {
  const perchero = crearPerchero()
  perchero.agregar(perchas)
  const c = crearCielo({ perchero, suelo, azar: sorteador(semilla), ...opciones })
  const correr = (segundos, vista, cada = () => {}, estado = {}) => {
    for (let k = 0; k < segundos / DT; k++) { c.avanzar(DT, vista, { epocaEn: () => en(1), enPie: () => true, vuelan: true, ...estado }); cada(c.aves(), k * DT) }
  }
  return { c, correr }
}
const volando = (aves) => aves.filter((a) => a.malla === 'vuelo')
const posadas = (aves) => aves.filter((a) => a.malla === 'posada')

describe('las bandadas que cruzan', () => {
  test('al rato de abrir, una entra por un borde, se ve y sale por el otro', () => {
    const { correr } = cielo()
    let primera = null, vistas = 0, sinNadie = 0
    correr(20, DE_LEJOS, (aves) => {
      const v = volando(aves)
      if (v.length && primera === null) primera = v.map((a) => enCampo(DE_LEJOS, a.p, 0))
      if (v.some((a) => enCampo(DE_LEJOS, a.p, 0))) vistas++
      if (primera && !v.length) sinNadie++
    })
    expect(primera).not.toBeNull()
    expect(primera.some(Boolean)).toBe(false) // nadie aparece de la nada en medio del cielo
    expect(vistas * DT).toBeGreaterThan(3)
  })

  test('pasan cerca de la cámara: se distingue qué son', () => {
    const { correr } = cielo({ semilla: 4 })
    let cerca = Infinity
    correr(25, DE_LEJOS, (aves) => { for (const a of volando(aves)) if (enCampo(DE_LEJOS, a.p, 0)) cerca = Math.min(cerca, Math.hypot(...a.p.map((v, e) => v - DE_LEJOS.ojo[e]))) })
    expect(cerca).toBeLessThan(140); expect(cerca).toBeGreaterThan(8)
  })

  test('nunca hay más de las que se pueden dibujar', () => {
    const { correr } = cielo({ tope: { vuelo: 6, posadas: 4 } })
    correr(90, DE_LEJOS, (aves) => expect(volando(aves).length).toBeLessThanOrEqual(6), { movida: true })
  })

  test('ni cuando se va una percha de cuatro con otra bandada en el aire', () => {
    const semillas = Array.from({ length: 200 }, (_, n) => n).filter((n) => posadasEn(percha('x', 0, 0, { semilla: n })).length === 4).slice(0, 8)
    const perchero = crearPerchero()
    perchero.agregar(semillas.map((semilla, k) => percha(`p${k}`, (k % 4) * 12 - 18, k < 4 ? 0 : -14, { semilla })))
    const c = crearCielo({ perchero, suelo: () => 0, azar: () => 0.1, tope: { vuelo: 6, posadas: 40 } }) // con 0,1, siempre toca que despegue una percha
    let mas = 0
    for (let k = 0; k < 30; k++) {
      c.apurar() // una detrás de otra, sin esperar a que la primera se pierda de vista
      c.avanzar(DT, DE_CERCA, { epocaEn: () => en(1), enPie: () => true, vuelan: true, movida: true })
      mas = Math.max(mas, volando(c.aves()).length)
    }
    expect(mas).toBeGreaterThan(4); expect(mas).toBeLessThanOrEqual(6)
  })

  test('con la vista quieta el cielo se calma; al moverla vuelven', () => {
    const { correr } = cielo()
    correr(100, DE_LEJOS)
    let hubo = 0
    correr(40, DE_LEJOS, (aves) => { hubo += volando(aves).length })
    expect(hubo).toBe(0)
    correr(15, DE_LEJOS, (aves) => { hubo += volando(aves).length }, { movida: true })
    expect(hubo).toBeGreaterThan(0)
  })

  test('en un equipo que no llega, el cielo se calma mucho antes: con la vista quieta el mapa se ve nítido', () => {
    const { correr } = cielo()
    correr(35, DE_LEJOS, undefined, { holgado: false })
    let hubo = 0
    correr(20, DE_LEJOS, (aves) => { hubo += volando(aves).length }, { holgado: false })
    expect(hubo).toBe(0)
  })

  test('después de un salto de la vista, la primera no se hace esperar', () => {
    const { correr } = cielo()
    correr(1, mirando([4000, 745, 1300], [4000, 0, 0]))
    let desde = null
    correr(6, DE_LEJOS, (aves, s) => { if (desde === null && volando(aves).some((a) => enCampo(DE_LEJOS, a.p, 0))) desde = s })
    expect(desde).not.toBeNull()
    expect(desde).toBeLessThan(4.5)
  })

  test('la mayoría son azul y amarillo, y de vez en cuando pasa otra', () => {
    const cuenta = [0, 0, 0, 0]
    for (let semilla = 1; semilla <= 60; semilla++) {
      const vistas = new Set()
      cielo({ semilla }).correr(3, DE_LEJOS, (aves) => { for (const a of volando(aves)) if (!vistas.has(a.id)) { vistas.add(a.id); cuenta[a.especie]++ } })
    }
    const total = cuenta.reduce((a, b) => a + b)
    expect(total).toBeGreaterThan(80)
    expect(cuenta[0] / total).toBeGreaterThan(0.6)
    expect(cuenta[1] + cuenta[2] + cuenta[3]).toBeGreaterThan(0)
  })

  test('sobre los techos dejan aire: nunca vuelan enterradas en una loma', () => {
    const suelo = (x, z) => 25 * Math.exp(-((x - 30) ** 2 + z ** 2) / 1800)
    const { correr } = cielo({ suelo, semilla: 9 })
    correr(40, DE_CERCA, (aves) => { for (const a of volando(aves)) expect(a.p[1] - suelo(a.p[0], a.p[2])).toBeGreaterThan(9) }, { movida: true })
  })

  test('sin vuelos (reducir movimiento, capturas) no vuela ninguna', () => {
    const { correr } = cielo({ perchas: [percha('a', 0, 0)] })
    correr(20, DE_CERCA, (aves) => expect(volando(aves)).toHaveLength(0), { vuelan: false })
  })
})

describe('las posadas', () => {
  const PERCHAS = [percha('a', 0, 0), percha('b', 14, -20), percha('sola', -18, -10, { conAves: false })]

  test('están desde el primer cuadro sobre su cumbrera, y no en la que no tiene', () => {
    const { c, correr } = cielo({ perchas: PERCHAS })
    correr(DT, DE_CERCA)
    const p = posadas(c.aves())
    expect(p.length).toBeGreaterThanOrEqual(2)
    for (const a of p) { expect(a.p[1]).toBeCloseTo(6, 1); expect([0, -20]).toContain(Math.round(a.p[2])) }
  })

  test('de muy lejos no se dibujan', () => {
    const { c, correr } = cielo({ perchas: PERCHAS })
    correr(DT, DE_LEJOS)
    expect(posadas(c.aves())).toHaveLength(0)
  })

  test('solo donde la casa está en pie en esa época', () => {
    const { c, correr } = cielo({ perchas: [percha('a', 0, 0, { nace: 3 })] })
    correr(DT, DE_CERCA)
    expect(posadas(c.aves())).toHaveLength(0)
    correr(0.4, DE_CERCA, undefined, { epocaEn: () => en(3) })
    expect(posadas(c.aves()).length).toBeGreaterThan(0)
  })

  test('si su casa empieza a hundirse con la época, echan a volar; sin animación, se van con ella', () => {
    for (const vuelan of [true, false]) {
      const { c, correr } = cielo({ perchas: [percha('a', 0, 0, { muere: 4 })] })
      correr(DT, DE_CERCA, undefined, { vuelan })
      const eran = posadas(c.aves()).length
      correr(0.4, DE_CERCA, undefined, { vuelan, epocaEn: () => en(3.7) })
      expect(posadas(c.aves())).toHaveLength(0)
      expect(volando(c.aves())).toHaveLength(vuelan ? eran : 0)
    }
  })

  test('echan a volar aunque la época cambie justo en el cuadro en que se revisa qué hay alrededor, o la vista se mueva', () => {
    const alLado = mirando([6, 45, 80], [0, 5, 0])
    for (const otraVista of [DE_CERCA, alLado]) {
      for (let k = 1; k <= 24; k++) {
        const { c, correr } = cielo({ perchas: [percha('a', 0, 0, { muere: 4 })] })
        correr(k * DT, DE_CERCA)
        const eran = posadas(c.aves()).length
        correr(DT, otraVista, undefined, { epocaEn: () => en(3.7) })
        expect([k, volando(c.aves()).length, posadas(c.aves()).length]).toEqual([k, eran, 0])
      }
    }
  })

  describe('si se hunden muchas casas a la vez', () => {
    const DE_CUATRO = Array.from({ length: 300 }, (_, n) => n).filter((n) => posadasEn(percha('x', 0, 0, { semilla: n })).length === 4).slice(0, 4)
    /** Cuatro casas de cuatro aves cada una, con el centro en `z`, y las que vuelan apenas pasa la ola. */
    const hundir = (z) => {
      const perchas = DE_CUATRO.map((semilla, k) => percha(`p${k}`, (k % 2) * 14 - 7, z - (k < 2 ? 0 : 12), { semilla, muere: 2 }))
      const { c, correr } = cielo({ perchas, tope: { vuelo: 6, posadas: 40 } })
      correr(DT, DE_CERCA)
      const estaban = posadas(c.aves()).map((a) => a.id)
      correr(DT, DE_CERCA, undefined, { epocaEn: () => en(2) })
      return { c, correr, estaban, vuelan: volando(c.aves()).map((a) => a.id) }
    }

    test('echan a volar todas las que se ven, aunque pasen del tope: ninguna desaparece', () => {
      const { c, correr, estaban, vuelan } = hundir(0)
      expect(estaban).toHaveLength(16)
      expect([...vuelan].sort()).toEqual([...estaban].sort())
      // y no sale ninguna otra bandada hasta que el cielo se despeja
      let nuevas = 0
      correr(3, DE_CERCA, (aves) => { nuevas += volando(aves).filter((a) => !estaban.includes(a.id)).length }, { epocaEn: () => en(2), movida: true })
      expect(nuevas).toBe(0)
      correr(25, DE_CERCA, undefined, { epocaEn: () => en(2), movida: true })
      expect(volando(c.aves()).length).toBeLessThanOrEqual(6)
    })

    test('las que nadie ve, a la espalda, no pasan del tope', () => {
      const { estaban, vuelan } = hundir(170)
      expect(estaban).toHaveLength(0)
      expect(vuelan.length).toBeLessThanOrEqual(6)
    })

    test('si a la vez aparecen otras posadas, no le quitan el lugar a ninguna de las que vuelan', () => {
      const tope = { vuelo: 2, posadas: 8 }, [s1, s2, s3, s4] = DE_CUATRO
      const { c, correr } = cielo({ tope, perchas: [
        percha('nueva1', -7, 12, { semilla: s1, nace: 2 }), percha('nueva2', 7, 12, { semilla: s2, nace: 2 }), // más cerca que las otras
        percha('vieja1', -7, 0, { semilla: s3, muere: 2 }), percha('vieja2', 7, 0, { semilla: s4, muere: 2 }),
      ] })
      correr(DT, DE_CERCA)
      const estaban = c.aves().map((a) => a.id).sort()
      expect(estaban).toHaveLength(8)
      correr(3, DE_CERCA, (aves) => {
        expect(aves.length).toBeLessThanOrEqual(tope.vuelo + tope.posadas)
        expect(volando(aves).map((a) => a.id).sort()).toEqual(estaban)
      }, { epocaEn: () => en(2) })
      correr(30, DE_CERCA, undefined, { epocaEn: () => en(2) }) // cuando se van, se ven todas las nuevas
      expect(posadas(c.aves()).filter((a) => a.id.startsWith('nueva'))).toHaveLength(8)
    })

    test('ni se pasa de las que se dibujan si vuelven a hundirse mientras las primeras siguen en el aire', () => {
      const tope = { vuelo: 2, posadas: 8 }, OTRO_LADO = mirando([900, 45, 80], [900, 5, 0])
      const { c, correr } = cielo({ tope, perchas: DE_CUATRO.slice(0, 2).map((semilla, k) => percha(`p${k}`, 14 * k - 7, 0, { semilla, muere: 2 })) })
      const cuantas = []
      for (let vez = 0; vez < 3; vez++) {
        correr(DT, DE_CERCA)
        correr(DT, DE_CERCA, undefined, { epocaEn: () => en(2) })
        cuantas.push(c.aves().length)
        correr(DT, OTRO_LADO) // tan lejos, la percha olvida que las suyas se fueron: al volver las tiene otra vez
      }
      expect(Math.max(...cuantas)).toBeLessThanOrEqual(tope.vuelo + tope.posadas)
    })

    test('las que no se dibujaban, porque no cabían, no aparecen volando', () => {
      const { c, correr } = cielo({ tope: { vuelo: 2, posadas: 6 }, perchas: DE_CUATRO.map((semilla, k) => percha(`p${k}`, 0, 12 * -k, { semilla, muere: 2 })) })
      correr(DT, DE_CERCA)
      const estaban = c.aves().map((a) => a.id)
      expect(estaban).toHaveLength(6)
      correr(DT, DE_CERCA, undefined, { epocaEn: () => en(2) })
      expect(volando(c.aves()).map((a) => a.id).sort()).toEqual([...estaban].sort())
    })
  })

  test('de una percha salen una sola vez, aunque en ese mismo cuadro tocara que despegara una pareja', () => {
    for (let k = 60; k <= 70; k++) { // la primera bandada sale a los 1,1 s: hacia el cuadro 66
      const perchero = crearPerchero()
      perchero.agregar([percha('a', 0, 0, { muere: 4 })])
      const c = crearCielo({ perchero, suelo: () => 0, azar: () => 0.1 })
      for (let n = 0; n < 90; n++) {
        c.avanzar(DT, DE_CERCA, { epocaEn: () => en(n < k ? 1 : 3.7), enPie: () => true, vuelan: true })
        const ids = c.aves().map((a) => a.id)
        expect([k, n, new Set(ids).size]).toEqual([k, n, ids.length])
      }
    }
  })

  test('si la bandada que venía a posarse se pierde de vista y se suelta, la percha queda libre para otra', () => {
    const perchero = crearPerchero()
    perchero.agregar([percha('sola', 0, 0, { conAves: false })])
    const c = crearCielo({ perchero, suelo: () => 0, azar: () => 0.5 }) // con 0,5, toda bandada viene a posarse si hay dónde
    const paso = (vista) => c.avanzar(DT, vista, { epocaEn: () => en(1), enPie: () => true, vuelan: true, movida: true })
    let k = 0
    while (!volando(c.aves()).some((a) => enCampo(DE_CERCA, a.p, 0)) && k++ < 1200) paso(DE_CERCA)
    expect(k).toBeLessThan(1200)
    const deEspaldas = mirando([0, 45, 80], [0, 50, 200])
    while (c.bandadas && k++ < 2400) paso(deEspaldas) // la que venía no se vuelve a ver
    expect(k).toBeLessThan(2400)
    let llegaron = 0
    for (let n = 0; n < 40 / DT; n++) { paso(DE_CERCA); llegaron = Math.max(llegaron, posadas(c.aves()).length) }
    expect(llegaron).toBeGreaterThan(0)
  })

  test('están hechas a la gente: a pie se las ve de cerca, pero de lo que viene volando huyen antes', () => {
    const { c, correr } = cielo({ perchas: [percha('a', 0, 0)] })
    correr(3, mirando([0, 1.6, 4], [0, 6, 0]), undefined, { recorre: true })
    expect(posadas(c.aves()).length).toBeGreaterThan(0)
    const otras = cielo({ perchas: [percha('a', 0, 0)] })
    let aCuanto = null
    for (let k = 0; k < 85 && aCuanto === null; k++) { // la avioneta, a 96 m/s
      const ojo = [0, 22, 130 - k * 1.6]
      otras.c.avanzar(DT, mirando(ojo, [0, 6, 0]), { epocaEn: () => en(1), enPie: () => true, vuelan: true, recorre: true, movida: true })
      if (volando(otras.c.aves()).some((a) => a.id.startsWith('a'))) aCuanto = Math.hypot(...ojo)
    }
    expect(aCuanto).toBeGreaterThan(18)
  })

  test('en un frente largo cuenta la distancia a las aves, no al medio del muro', () => {
    const largo = percha('f', 0, 0, { tipo: 'frente', a: [-40, 5, 0], b: [40, 5, 0], rumbo: Math.PI, inclina: 0.06, deVuelta: () => 0, semilla: 3 })
    const { c, correr } = cielo({ perchas: [largo] })
    correr(0.2, mirando([0, 5, 60], [0, 5, 0]))
    const [ave] = posadas(c.aves())
    expect(Math.abs(ave.p[0])).toBeGreaterThan(8) // si no, esta prueba no prueba nada
    correr(0.6, mirando([ave.p[0], 2.2, 2.2], ave.p), undefined, { recorre: true })
    expect(volando(c.aves()).filter((a) => a.id.startsWith('f')).length).toBeGreaterThan(0)
  })

  test('al entrar a la calle de un salto no se espanta nadie', () => {
    const { c, correr } = cielo({ perchas: [percha('a', 0, 0)] })
    correr(1, DE_LEJOS)
    correr(1, mirando([0, 1.6, 12], [0, 5, 0]), undefined, { recorre: true })
    expect(posadas(c.aves()).length).toBeGreaterThan(0)
  })

  test('de un alero salen hacia la calle, dándose vuelta en el aire: no atraviesan el tejado', () => {
    // la calle queda hacia +z; miran a la casa
    const alero = percha('f', 0, 0, { tipo: 'frente', rumbo: Math.PI, inclina: 0.06, deVuelta: () => 0, borde: () => [0, 0.5, -0.2] })
    const { c, correr } = cielo({ perchas: [alero] })
    const desde = mirando([0, 5.5, 3], [0, 5.8, 0])
    let antes = null, girones = 0, adentro = 0, hubo = 0
    correr(2.5, desde, (aves) => {
      for (const a of volando(aves).filter((v) => v.id.startsWith('f'))) {
        hubo++
        if (a.p[2] < 0.2) adentro++
        if (antes?.id === a.id && Math.abs(Math.atan2(Math.sin(a.rumbo - antes.rumbo), Math.cos(a.rumbo - antes.rumbo))) > 9 * DT) girones++
        if (a.id.endsWith('#0')) antes = a
      }
    })
    expect(hubo).toBeGreaterThan(60); expect(adentro).toBe(0); expect(girones).toBe(0)
    expect(c.aves().filter((a) => a.id.startsWith('f')).every((a) => a.p[2] > 3)).toBe(true)
  })

  test('si alguien se acerca demasiado, se van volando y la percha queda vacía', () => {
    const encima = mirando([0, 7, 2.4], [0, 6, 0])
    const { c, correr } = cielo({ perchas: [percha('a', 0, 0)] })
    correr(DT, DE_CERCA)
    const eran = posadas(c.aves()).length
    correr(1.2, encima)
    expect(volando(c.aves()).length).toBeGreaterThanOrEqual(eran)
    expect(posadas(c.aves())).toHaveLength(0)
    correr(4, encima)
    expect(posadas(c.aves())).toHaveLength(0)
  })

  test('ninguna salta de un lugar a otro: despegue, vuelo y llegada son continuos', () => {
    let llegadas = 0
    for (const semilla of [2, 3, 5, 8]) {
      const antes = new Map()
      const { correr } = cielo({ perchas: PERCHAS, semilla })
      correr(70, DE_CERCA, (aves) => {
        for (const a of aves) {
          const previo = antes.get(a.id)
          if (previo) {
            expect(Math.hypot(...a.p.map((v, e) => v - previo.p[e]))).toBeLessThan(0.55) // 33 m/s: más del doble del crucero
            if (previo.malla === 'vuelo' && a.malla === 'posada') llegadas++
          }
          antes.set(a.id, { p: [...a.p], malla: a.malla })
        }
      }, { movida: true })
    }
    expect(llegadas).toBeGreaterThan(0)
  })

  test('se posan en un alero mirando a la casa', () => {
    const alero = percha('f', 0, 0, { tipo: 'frente', rumbo: Math.PI, inclina: 0.06, conAves: false, deVuelta: () => 0, borde: () => [0, 0.5, -0.2] })
    let paradas = null
    for (let semilla = 1; semilla < 12 && !paradas; semilla++) {
      const { c, correr } = cielo({ perchas: [alero], semilla })
      correr(22, DE_CERCA, undefined, { movida: true })
      if (posadas(c.aves()).length) paradas = posadas(c.aves())
    }
    expect(paradas).not.toBeNull()
    for (const a of paradas) { expect(a.p[2]).toBeCloseTo(0.5, 1); expect(Math.cos(a.rumbo)).toBeLessThan(-0.85) }
  })

  test('sin animación, la pose no depende del reloj', () => {
    const { c, correr } = cielo({ perchas: PERCHAS })
    correr(DT, DE_CERCA, undefined, { vuelan: false, gestos: false })
    const antes = c.aves().map((a) => a.pose)
    correr(3, DE_CERCA, undefined, { vuelan: false, gestos: false })
    expect(c.aves().map((a) => a.pose)).toEqual(antes)
  })
})

describe('cuando pasa la ola de otra época', () => {
  /** Una casa con estos pisos en cada época (de 1578 a 1936) y la cumbrera a 6 m por piso. */
  const casa = (pisos, extra = {}) => perchaDeCasa({ a: [-4, 6, 0], b: [4, 6, 0], ancla: [0, 0], nace: 1, muere: 0, semilla: 7, pisos: 1, historia: [...empacarHistoria(pisos.map((n) => n * 16)), 0], frente: null, ...extra })
  const frenteEn = (k) => Math.min(1, k / 6) // la ola pasa por una casa en una décima de segundo: seis cuadros

  test('las posadas suben y bajan con el tejado en cada cuadro, sin quedarse atrás', () => {
    for (const vuelan of [true, false]) {
      const { c, correr } = cielo({ perchas: [{ ...casa([1, 1, 2, 2, 1, 1]), conAves: true }] })
      correr(0.5, DE_CERCA, undefined, { vuelan })
      for (const [de, a, desde, hasta] of [[1, 2, 6, 12], [2, 5, 12, 6]]) {
        for (let k = 0; k <= 12; k++) {
          correr(DT, DE_CERCA, undefined, { vuelan, epocaEn: () => ({ de, a, frente: frenteEn(k) }) })
          const altos = posadas(c.aves()).map((ave) => ave.p[1]), alto = desde + (hasta - desde) * frenteEn(k)
          expect(altos.length).toBeGreaterThan(0)
          expect([k, ...altos]).toEqual([k, ...altos.map(() => expect.closeTo(alto, 5))])
        }
      }
    }
  })

  test('la bandada que venía a posarse sigue de largo si la casa se hunde o cambia de alto: nadie se para en el aire', () => {
    const casos = [['se hunde', { muere: 3 }, { de: 1, a: 4 }], ['crece', {}, { de: 1, a: 2 }]]
    for (const [caso, extra, epoca] of casos) {
      let probadas = 0
      for (let semilla = 1; semilla <= 12; semilla++) {
        const { c, correr } = cielo({ perchas: [{ ...casa([1, 1, 2, 2, 2, 2], extra), conAves: false }], semilla })
        let k = 0
        while (!volando(c.aves()).some((a) => a.pose.patas > 0.5) && k++ < 1500) correr(DT, DE_CERCA, undefined, { movida: true })
        if (k > 1500) continue // en esta semilla no vino ninguna
        probadas++
        const venian = volando(c.aves()).map((a) => a.id)
        for (let n = 0; n < 150; n++) {
          const antes = new Map(c.aves().map((a) => [a.id, a.p]))
          correr(DT, DE_CERCA, undefined, { movida: true, epocaEn: () => ({ ...epoca, frente: frenteEn(n) }) })
          const salto = Math.max(...c.aves().filter((a) => antes.has(a.id)).map((a) => Math.hypot(...a.p.map((v, e) => v - antes.get(a.id)[e]))))
          expect([caso, semilla, n, posadas(c.aves()).length, salto < 0.55]).toEqual([caso, semilla, n, 0, true])
        }
        expect([caso, semilla, volando(c.aves()).map((a) => a.id)]).toEqual([caso, semilla, expect.arrayContaining(venian)])
      }
      expect([caso, probadas > 3]).toEqual([caso, true])
    }
  })

  test('si la casa sigue igual, la que venía se posa aunque cambie la época', () => {
    let llegaron = 0
    for (let semilla = 1; semilla <= 12; semilla++) {
      const { c, correr } = cielo({ perchas: [{ ...casa([1, 1, 1, 1, 1, 1]), conAves: false }], semilla })
      let k = 0
      while (!volando(c.aves()).some((a) => a.pose.patas > 0.5) && k++ < 1500) correr(DT, DE_CERCA, undefined, { movida: true })
      if (k > 1500) continue
      for (let n = 0; n < 240; n++) correr(DT, DE_CERCA, undefined, { movida: true, epocaEn: () => ({ de: 1, a: 4, frente: frenteEn(n) }) })
      if (posadas(c.aves()).length) llegaron++
    }
    expect(llegaron).toBeGreaterThan(3)
  })
})
