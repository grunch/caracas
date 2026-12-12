/**
 * El medidor de la auditoría de manzanas contra lo que arma el visor (#490).
 *
 * `tools/auditar-manzanas-1772.mjs` decide qué casas se ven en cada época suprimiendo techos, igual que el
 * visor. Si sus zonas de supresión no son las del visor, la auditoría publica números de una ciudad que
 * nadie ve. Acá se fija de dónde salen esas zonas y por qué no pueden salir de `hitosConPlanta()`.
 */
import { describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { suprimirTechos, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { codificarPak } from '../../tools/pak.mjs'

const fuente = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const idsConZona = (hitos) => hitos.flatMap((h) => (zonasDeSupresion([h]).length ? [h.id] : []))

// Casas a la vista por época con la misma regla de vida que la auditoría y el visor.
const visiblesPorEpoca = (vida) => [0, 1, 2, 3, 4, 5].map((e) => [...vida].filter((v) => !(v % 8 > e || ((v >> 3) > 0 && e >= (v >> 3)))).length)
const cuadrado = ([x, y], lado) => [x - lado, y - lado, x + lado, y - lado, x + lado, y + lado, x - lado, y + lado]
const paquete = (huellas) => ({
  vertices: Float32Array.from(huellas.flat()),
  techos: Uint32Array.from(huellas.flatMap((_, i) => [i * 4, 4, 1, 0])),
})
// Una casa cuyo veredicto depende de la regla: la esconde el visor y no el medidor viejo. Se busca alrededor de
// los vértices de las zonas con `solarCompleto`, donde pisar poco basta para el visor y no para `pisaLaZona`.
const casaQueSoloEscondeElVisor = () => {
  const delVisor = zonasDeSupresion(HITOS), viejas = zonasDeSupresion(hitosConPlanta())
  for (const zona of delVisor.filter((z) => z.solarCompleto)) {
    for (const vertice of zona.poligono) {
      for (const lado of [2, 4, 8]) {
        const p = paquete([cuadrado(vertice, lado)])
        const escondida = (zonas) => visiblesPorEpoca(suprimirTechos(p, zonas)).some((n) => n === 0)
        if (escondida(delVisor) && !escondida(viejas)) return cuadrado(vertice, lado)
      }
    }
  }
  return null
}

describe('el medidor de la auditoría de manzanas (#490)', () => {
  it('la auditoría saca sus zonas de supresión de HITOS, como el visor', () => {
    // Arrange
    const visor = fuente('src/main.js')
    const auditoria = fuente('tools/auditar-manzanas-1772.mjs')

    // Act / Assert: el visor es la verdad y la auditoría la copia; `hitosConPlanta()` no la da (ver abajo). El visor
    // lee los hitos livianos con sus huellas (#422, src/hitos/huellas.js), que dan las mismas zonas que HITOS
    // (tests/unit/hitos-livianos.test.js).
    expect(visor.includes("import('./hitos/huellas.js')"), 'src/main.js ya no pide src/hitos/huellas.js').toBe(true)
    expect(visor.includes('zonasDeSupresion(conHuellas)'), 'src/main.js ya no suprime con zonasDeSupresion(conHuellas)').toBe(true)
    expect(auditoria.includes('zonasDeSupresion(HITOS)'), 'la auditoría no suprime con zonasDeSupresion(HITOS)').toBe(true)
    expect(auditoria.includes('plantas.js'), 'la auditoría vuelve a medir con hitosConPlanta()').toBe(false)
  })

  it('hitosConPlanta() pierde solarCompleto: medir la supresión con ella suprime de menos', () => {
    // Arrange: las zonas con `solarCompleto` (se miden por área compartida, no por un cuarto de la huella).
    const conSolar = (zonas) => zonas.filter((z) => z.solarCompleto).length

    // Act
    const delVisor = conSolar(zonasDeSupresion(HITOS))
    const rearmadas = conSolar(zonasDeSupresion(hitosConPlanta()))

    // Assert: por eso la auditoría no puede medir con hitosConPlanta(), que rearma cada hito campo por campo.
    expect(delVisor).toBeGreaterThan(0)
    expect(rearmadas).toBeLessThan(delVisor)
  })

  it('hitosConPlanta() deja fuera reservas que el visor sí tiene', () => {
    // Arrange / Act: los hitos cuya reserva desaparece al rearmarlos (reservas por época, que hitosConPlanta()
    // no copia, hitos sin planta como los puentes y el hipódromo, y El Silencio, del que solo toma las crujías).
    const delVisor = new Set(idsConZona([...HITOS]))
    const delMedidor = new Set(idsConZona(hitosConPlanta()))

    // Assert: la lista queda fijada. Si crece o se arregla, hay que mirar qué más mide distinto.
    expect([...delVisor].filter((id) => !delMedidor.has(id)).sort()).toEqual([
      // mercado-ganados (#598): suelo sin planta a propósito, para que R13 no vacíe en 1911 la manzana que pisa en 1889
      'cementerio-sur', 'estadio-san-agustin', 'hipodromo', 'mercado-ganados', 'puente-dolores', 'puente-hierro', 'puente-restaurador',
      'puente-sucre', 'silencio-plaza-miranda', 'silencio-plaza-oleary', 'silencio-urbanizacion',
    ])
    expect([...delMedidor].filter((id) => !delVisor.has(id))).toEqual([])
  })

  it('la auditoría cuenta las casas que deja el visor, también donde decide solarCompleto', () => {
    // Arrange: un paquete con una casa que el visor esconde por solarCompleto y el medidor viejo no.
    const huella = casaQueSoloEscondeElVisor()
    expect(huella, 'no hay casa de prueba: ninguna zona con solarCompleto distingue las dos reglas').not.toBeNull()
    const dir = mkdtempSync(path.join(tmpdir(), 'medidor-'))
    for (const lado of ['antes', 'despues']) {
      mkdirSync(path.join(dir, lado))
      const { vertices, techos } = paquete([huella])
      writeFileSync(path.join(dir, lado, 'ciudad.pak'), codificarPak({ vertices: { datos: vertices, registro: 8 }, techos: { datos: techos, registro: 16 } }))
      writeFileSync(path.join(dir, lado, 'arboles.bin'), Buffer.alloc(0))
    }
    const informe = path.join(dir, 'informe.json')

    // Act
    execFileSync('node', ['tools/auditar-manzanas-1772.mjs', path.join(dir, 'antes'), path.join(dir, 'despues'), informe], { stdio: 'pipe' })
    const contadas = JSON.parse(readFileSync(informe, 'utf8')).epocas.map((e) => e.despues.cantidad)

    // Assert: lo que cuenta la auditoría es lo que deja el visor (src/main.js).
    expect(contadas).toEqual(visiblesPorEpoca(suprimirTechos(paquete([huella]), zonasDeSupresion(HITOS))))
  })
})
