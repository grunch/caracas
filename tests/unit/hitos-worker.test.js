import { expect, test } from 'vitest'
import { parseAst } from 'vite'
import { hitosWorkerVite } from '../../tools/rendimiento/hitos-worker-vite.mjs'

const transformar = (codigo, id) => hitosWorkerVite().transform.call({ parse: parseAst }, codigo, id)
const datos = '/src/hitos/datos/club-paraiso.js'

test('el worker no necesita las notas de revisión para dibujar la casa-club', () => {
  const codigo = "const h = { id: 'ñ', partes: [1], verificar: ['alto', 'planta'] }"
  expect(transformar(codigo, datos)).toBe("const h = { id: 'ñ', partes: [1], verificar: [] }")
  expect(transformar(codigo, '/src/oeste-fichas.js')).toBeNull()
})

test('se conservan expresiones, textos sueltos y propiedades calculadas', () => {
  expect(transformar("const h = { verificar: [medir()], ['verificar']: ['dato'], nota: 'verificar: 3' }", datos)).toBeNull()
})
