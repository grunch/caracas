import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'

// Tres marcas de 1843 del atlas de #267 (#575) caían sobre suelo libre sin decirlo: tools/solares-vacios.mjs (#566)
// salía con 1. Sin los datos generados, que los tests unitarios no tienen, lo que se exige acá es la decisión tomada
// para cada una (la medición con las casas es tools/solares-vacios.mjs):
// - san-antonio-1843: la F de Jesurún rotula el edificio en L que tiene a su izquierda, y ese edificio está levantado
//   en 1843 como casa genérica: la marca va sobre él, no sobre la letra (que cae 6,6 m al este de su techo).
// - alcabala-del-valle y matanza: el plano no dibuja la caseta de la alcabala ni el sitio modela los seis cuerpos
//   de la matanza; el suelo libre es correcto y lo declara el límite R9 «solar vacío» con su motivo.
const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))
const limites1843 = leer('specs/reglas/limites-1843.json').marcas
const atlas = leer('docs/evidencias/equipamientos-1843.json')
const METROS_POR_PIXEL = 0.5
const P90_CALCE_1843_M = 18.3

describe('marcas de 1843 sobre suelo libre (#566, #575)', () => {
  test.each(['alcabala-del-valle', 'matanza'])('%s declara su solar vacío en 1843 con su motivo', (id) => {
    // Arrange
    const r9 = limites1843.filter((l) => l.regla === 'R9' && l.elemento === id)
    // Act
    const vacio = r9.find((l) => l.tipo === 'solar vacío')
    // Assert
    expect(r9).toHaveLength(1)
    expect(vacio?.motivo ?? '').toMatch(/^Solar vacío \(#566\): medido con tools\/solares-vacios\.mjs/)
  })

  test('san-antonio-1843 va sobre el edificio en L que rotula la F, dentro del error del calce', () => {
    // Arrange
    const marca = MARCAS.find((m) => m.id === 'san-antonio-1843')
    const f = atlas.elementos.find((e) => e.letra === 'F')
    // Act
    const [lx, ly] = f.ubicacion.px
    const metros = Math.hypot(marca.x - lx, marca.y - ly) * METROS_POR_PIXEL
    // Assert: el atlas guarda el punto de la marca aparte del de la letra, y la marca queda al oeste de la letra
    expect([marca.x, marca.y]).toEqual(f.marca_px)
    expect(marca.x).toBeLessThan(lx)
    expect(metros).toBeGreaterThan(0)
    expect(metros).toBeLessThanOrEqual(P90_CALCE_1843_M)
  })
})
