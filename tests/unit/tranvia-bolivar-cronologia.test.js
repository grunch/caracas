import { expect, test } from 'vitest'
import { LINEAS_SERVICIO } from '../../src/tranvias-mov/servicio.js'
import { FUENTES_TRANVIAS } from '../../src/tranvias-mov/ficha.js'

test('la línea oriental de Mestre incluye la extensión de 1886 a Santa Rosa', () => {
  const este = LINEAS_SERVICIO.find(l => l.linea === 'caballos-este')
  expect(este.nace.año).toBe(1886)
  expect(este.nace.dice).toContain('1885')
  expect(FUENTES_TRANVIAS.cilento.url).toContain('tribunadelinvestigador')
})
