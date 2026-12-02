/**
 * El medidor de la auditoría de manzanas contra lo que arma el visor (#490).
 *
 * `tools/auditar-manzanas-1772.mjs` decide qué casas se ven en cada época suprimiendo techos, igual que el
 * visor. Si sus zonas de supresión no son las del visor, la auditoría publica números de una ciudad que
 * nadie ve. Acá se fija de dónde salen esas zonas y por qué no pueden salir de `hitosConPlanta()`.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { HITOS } from '../../src/hitos/datos/index.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion } from '../../src/hitos/suprimir.js'

const fuente = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const idsConZona = (hitos) => hitos.flatMap((h) => (zonasDeSupresion([h]).length ? [h.id] : []))

describe('el medidor de la auditoría de manzanas (#490)', () => {
  it('la auditoría saca sus zonas de supresión de HITOS, como el visor', () => {
    // Arrange
    const visor = fuente('src/main.js')
    const auditoria = fuente('tools/auditar-manzanas-1772.mjs')

    // Act / Assert: el visor es la verdad y la auditoría la copia; `hitosConPlanta()` no la da (ver abajo).
    expect(visor.includes('zonasDeSupresion(HITOS)'), 'src/main.js ya no suprime con zonasDeSupresion(HITOS)').toBe(true)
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
      'cementerio-sur', 'hipodromo', 'puente-dolores', 'puente-hierro', 'puente-restaurador',
      'puente-sucre', 'silencio-plaza-miranda', 'silencio-plaza-oleary', 'silencio-urbanizacion',
    ])
    expect([...delMedidor].filter((id) => !delVisor.has(id))).toEqual([])
  })
})
