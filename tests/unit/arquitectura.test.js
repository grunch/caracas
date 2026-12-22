import { expect, test } from 'vitest'
import { alzarCasa } from '../../src/alzado.js'
import { planDeTecho } from '../../src/techos.js'
import { medidasFrente, carpinteria } from '../../src/graficos/carpinteria.js'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { RADIO_M } from '../../src/a-pie.js'

const frente = { desde: 0, hasta: 12, largo: 12, altoPiso: 4.6, pisos: 2, estilo: 0, vuelo: .42, semilla: 74 }
test('la calle y la medianera se distinguen sin añadir atributos', () => {
  const plan = planDeTecho({ ancho: 12, fondo: 9, pisos: 1, estilo: 0, semilla: 42 })
  const caras = []
  alzarCasa({ plan, anillo: [[0,0],[12,0],[12,9],[0,9]], libres: {frente:true} }, {
    vertice(u,v,y,n,p,t) { if (p[1]) caras.push([n[2],t[2]]) }, triangulo() {},
  })
  expect(caras.some(([n,t]) => n === -1 && t > 0)).toBe(true)
  expect(caras.some(([n,t]) => n === 1 && t < 0)).toBe(true)
})
test('la misma tabla de vanos del shader da escala y ritmo a la carpintería', () => {
  expect(medidasFrente(frente)).toMatchObject({ n:3, paso:4, medio:.48, dintel:3.25 })
  expect(medidasFrente({...frente, estilo:4})).toMatchObject({ medio:1.6 })
  expect(GLSL_FACHADA).toContain('tipoDeVano(')
})
test('todas las piezas quedan en su tramo y dentro de la holgura del caminante y del coche', () => {
  for(let estilo=0;estilo<10;estilo++) for(const altoPiso of [2.5,3.6,5]) {
    const f = {...frente,estilo,altoPiso,desde:.5,hasta:10.4}
    const piezas = carpinteria(f)
    expect(piezas.length).toBeGreaterThan(0)
    for(const c of piezas) {
      expect(Math.min(c.w,c.h,c.d)).toBeGreaterThan(0)
      expect(c.x-c.w/2).toBeGreaterThanOrEqual(f.desde-.001)
      expect(c.x+c.w/2).toBeLessThanOrEqual(f.hasta+.001)
      if(c.y-c.h/2<2.4) expect(c.z+c.d/2).toBeLessThanOrEqual(Math.min(RADIO_M,.2))
      if(['can','alero'].includes(c.tipo)) expect(c.z+c.d/2).toBeLessThanOrEqual(f.vuelo+.001)
    }
  }
})
test('los corredores no llevan portones y las medianeras no tienen piezas', () => {
  const tipos = f => carpinteria({...frente,...f}).map(p=>p.tipo)
  expect(tipos({patio:true})).toContain('columna')
  expect(tipos({patio:true})).not.toContain('jamba')
  expect(tipos({medianera:true})).toEqual([])
  expect(tipos({vuelo:0})).not.toContain('can')
  expect(tipos({pisos:1})).not.toContain('losa')
  for(const t of ['losa','soporte','pasamanos','barrote','postigo','panel','herraje','reja','can']) expect(tipos({})).toContain(t)
})
