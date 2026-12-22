// #977: en 1772 el agua del sitio es la del plano de 1772, continua, y no la máscara de 1936 a trozos.
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { PASOS } from '../../tools/datos-pasos.mjs'
import { MARGEN_ORILLA_M } from '../../src/hidrografia-epocas.js'

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))
const cauces = leer('tools/geo/referencias/1772-cauces.json')
const calles = leer('tools/geo/referencias/1772-calles-1936.json')

const dentroDe = ([x, y], anillo) => anillo.reduce((dentro, [ax, ay], i) => {
  const [bx, by] = anillo[(i + 1) % anillo.length]
  return (ay > y) !== (by > y) && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !dentro : dentro
}, false)
const enPoligono = (p, anillos) => anillos.filter((a) => dentroDe(p, a)).length % 2 === 1
const muestras = (eje, paso = 8) => eje.slice(1).flatMap(([bx, by], i) => {
  const [ax, ay] = eje[i]
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / paso))
  return Array.from({ length: n + 1 }, (_, k) => [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n])
})

describe('los cauces de 1772 (tools/geo/referencias/1772-cauces.json)', () => {
  test('son los del calce con que van las calles y las manzanas', () => {
    expect(cauces.huella_calce).toBe(calles.huella_calce)
  })

  test('Guaire, Caroata, Catuche y Anauco salen del plano de 1772', () => {
    for (const id of ['guaire', 'caroata', 'padrones', 'catuche', 'anauco']) {
      expect(cauces.cauces.find((c) => c.id === id)?.procedencia, id).toBe('plano de 1772')
    }
  })

  test('todos los cauces son un solo cuerpo de agua: ninguno se corta', () => {
    const mayor = [...cauces.lecho].sort((a, b) => b[0].length - a[0].length)[0]
    for (const { id, eje } of cauces.cauces) {
      const fuera = muestras(eje).slice(1, -1).filter((p) => !enPoligono(p, mayor))
      expect(fuera, id).toEqual([])
    }
  })

  test('la reserva deja la orilla libre a los dos lados del lecho', () => {
    expect(cauces.margen_orilla_m).toBe(MARGEN_ORILLA_M)
    for (const p of cauces.lecho.flatMap(([contorno]) => contorno.filter((_, i) => i % 15 === 0))) {
      expect(cauces.reserva.some((r) => enPoligono(p, r)), String(p)).toBe(true)
    }
  })

  test('cada cruce con una calle dice si el plano le dibuja puente; cada enlace, por qué está', () => {
    const puentes = new Set(cauces.puentes.map((p) => p.id))
    expect(puentes.size).toBe(3)
    for (const c of cauces.cruces) expect(c.puente === null || puentes.has(c.puente)).toBe(true)
    for (const c of cauces.cauces.filter((x) => x.procedencia === 'inferido')) expect(c.motivo.length).toBeGreaterThan(20)
  })
})

test('los pasos que leen los cauces los declaran: si cambian, npm run datos los vuelve a correr', () => {
  const declara = { 'calles-1772': 'tools/agua-epoca-lib.mjs', arboles: 'tools/arboles-agua-lib.mjs', 'arboles-1946': 'tools/arboles-agua-lib.mjs' }
  for (const [id, codigo] of Object.entries(declara)) {
    const paso = PASOS.find((p) => p.id === id)
    expect(paso.entradas, id).toContain('tools/geo/referencias/1772-cauces.json')
    expect(paso.codigo, id).toContain(codigo)
  }
})
