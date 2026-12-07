import { describe, test, expect, vi } from 'vitest'
import { gzipSync } from 'node:zlib'
import { esRelieveCompacto, expandirRelieve, esArbolesCompacto, expandirArboles, pedirCompacto, RUTAS_COMPACTAS } from '../../src/datos-compactos.js'
import { compactarRelieve, compactarArboles, salidasDeCompactar } from '../../tools/compactar-datos-lib.mjs'
import { decodificarRelieve } from '../../src/relieve.js'
import { decodificarArboles } from '../../src/arboles.js'
import { codificarArboles } from '../../tools/arboles-lib.mjs'
import { planDeMuestra } from '../../tools/muestra-lib.mjs'
import { PASOS } from '../../tools/datos-pasos.mjs'

/** Un relieve clásico (Uint16 LE: w, h, alturas en dm) con una ladera suave y un escalón. */
function relieveClasico(w, h) {
  const u = new Uint16Array(2 + w * h)
  u[0] = w; u[1] = h
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) u[2 + y * w + x] = 9000 + 3 * x + 7 * y + (x > w / 2 ? 400 : 0) + ((x * 31 + y * 17) % 5)
  return new Uint8Array(u.buffer)
}
/** Árboles sembrados sin orden por toda la hoja, con todos los campos variados. */
function arbolesClasicos(n) {
  const arboles = Array.from({ length: n }, (_, k) => ({
    x: (k * 7919) % 18600, y: (k * 104729) % 14800, r: 2 + (k % 9), nace: 1 + (k % 5), muere: k % 3 === 0 ? 6 : 0, silvestre: k % 4 === 0,
  }))
  return codificarArboles(arboles, 0.5)
}
const registros = (bytes) => { const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); return Array.from({ length: bytes.byteLength / 8 }, (_, k) => [0, 2, 4, 6].map((o) => v.getUint16(k * 8 + o, true)).join(',')).sort() }
const buffer = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)

describe('el relieve compacto: lo que cada altura se aparta de lo que predicen sus vecinas (#614, fase 3.4)', () => {
  test('ida y vuelta sin pérdida: expandirlo da los mismos bytes que el clásico', () => {
    // Arrange
    const clasico = relieveClasico(93, 74)

    // Act
    const compacto = compactarRelieve(clasico)

    // Assert
    expect(esRelieveCompacto(buffer(compacto))).toBe(true)
    expect(new Uint8Array(expandirRelieve(buffer(compacto)))).toEqual(clasico)
    expect(decodificarRelieve(expandirRelieve(buffer(compacto)))).toEqual(decodificarRelieve(buffer(clasico)))
  })

  test('aguanta los extremos de Uint16 (un salto de 0 a 65535 y vuelta)', () => {
    const u = new Uint16Array([3, 2, 0, 65535, 0, 65535, 0, 65535])
    const clasico = new Uint8Array(u.buffer)
    expect(new Uint8Array(expandirRelieve(buffer(compactarRelieve(clasico))))).toEqual(clasico)
  })

  test('con gzip pesa menos de la mitad que el clásico', () => {
    const clasico = relieveClasico(300, 200)
    expect(gzipSync(compactarRelieve(clasico)).length).toBeLessThan(gzipSync(clasico).length / 2)
  })

  test('un relieve clásico, un HTML o un archivo cortado no pasan por compactos', () => {
    expect(esRelieveCompacto(buffer(relieveClasico(8, 8)))).toBe(false)
    expect(esRelieveCompacto(new TextEncoder().encode('<!doctype html>').buffer)).toBe(false)
    expect(esRelieveCompacto(buffer(compactarRelieve(relieveClasico(8, 8)).subarray(0, 40)))).toBe(false)
  })

  test('compactar un relieve mal formado falla con un mensaje claro', () => {
    expect(() => compactarRelieve(new Uint8Array(new Uint16Array([4, 4, 1, 2]).buffer))).toThrow(/relieve/)
  })
})

describe('los árboles compactos: ordenados por franjas y en deltas (#614, fase 3.4)', () => {
  test('ida y vuelta sin pérdida: los mismos árboles, en otro orden', () => {
    // Arrange
    const clasico = arbolesClasicos(500)

    // Act
    const compacto = compactarArboles(clasico)
    const expandido = new Uint8Array(expandirArboles(buffer(compacto)))

    // Assert
    expect(esArbolesCompacto(buffer(compacto))).toBe(true)
    expect(registros(expandido)).toEqual(registros(clasico))
    expect(decodificarArboles(expandido.buffer).n).toBe(500)
  })

  test('aguanta coordenadas en los extremos de Uint16 y ningún árbol', () => {
    const extremos = new Uint8Array(new Uint16Array([0, 65535, 10, 1, 65535, 0, 620, 113, 0, 0, 1, 1]).buffer)
    expect(registros(new Uint8Array(expandirArboles(buffer(compactarArboles(extremos)))))).toEqual(registros(extremos))
    expect(expandirArboles(buffer(compactarArboles(new Uint8Array(0)))).byteLength).toBe(0)
  })

  test('con gzip pesa menos que el clásico', () => {
    const clasico = arbolesClasicos(20000)
    expect(gzipSync(compactarArboles(clasico)).length).toBeLessThan(gzipSync(clasico).length * 0.75)
  })

  test('unos árboles clásicos, un HTML o un archivo cortado no pasan por compactos', () => {
    expect(esArbolesCompacto(buffer(arbolesClasicos(8)))).toBe(false)
    expect(esArbolesCompacto(new TextEncoder().encode('<!doctype html>').buffer)).toBe(false)
    expect(esArbolesCompacto(buffer(compactarArboles(arbolesClasicos(8)).subarray(0, 30)))).toBe(false)
  })

  test('compactar un archivo que no es de 8 bytes por árbol falla con un mensaje claro', () => {
    expect(() => compactarArboles(new Uint8Array(12))).toThrow(/árboles/)
  })
})

describe('pedirCompacto: el archivo compacto si está, y si no el de siempre', () => {
  const respuesta = (bytes, ok = true) => ({ ok, status: ok ? 200 : 404, arrayBuffer: async () => buffer(bytes) })
  const clasico = relieveClasico(8, 8)
  const pedido = { compacta: 'datos/relieve-compacto.bin', clasica: 'datos/relieve.bin', es: esRelieveCompacto, expandir: expandirRelieve }

  test('con el compacto, lo expande y no pide el clásico', async () => {
    // Arrange
    const pedir = vi.fn(async () => respuesta(compactarRelieve(clasico)))

    // Act
    const datos = await pedirCompacto({ ...pedido, pedir })

    // Assert
    expect(new Uint8Array(datos)).toEqual(clasico)
    expect(pedir.mock.calls).toEqual([['datos/relieve-compacto.bin']])
  })

  test('un release sin el compacto (404) usa el clásico', async () => {
    const pedir = vi.fn(async (url) => (url.includes('compacto') ? respuesta(new Uint8Array(0), false) : respuesta(clasico)))
    expect(new Uint8Array(await pedirCompacto({ ...pedido, pedir }))).toEqual(clasico)
    expect(pedir.mock.calls.map(([u]) => u)).toEqual(['datos/relieve-compacto.bin', 'datos/relieve.bin'])
  })

  test('el index.html que sirve Vite por lo que no existe tampoco pasa por compacto', async () => {
    const pedir = vi.fn(async (url) => (url.includes('compacto') ? respuesta(new TextEncoder().encode('<!doctype html><html>')) : respuesta(clasico)))
    expect(new Uint8Array(await pedirCompacto({ ...pedido, pedir }))).toEqual(clasico)
  })

  test('si el pedido del compacto se cae, usa el clásico', async () => {
    const pedir = vi.fn(async (url) => { if (url.includes('compacto')) throw new Error('sin red'); return respuesta(clasico) })
    expect(new Uint8Array(await pedirCompacto({ ...pedido, pedir }))).toEqual(clasico)
  })

  test('sin ninguno de los dos, falla diciendo cuál faltó', async () => {
    const pedir = vi.fn(async () => respuesta(new Uint8Array(0), false))
    await expect(pedirCompacto({ ...pedido, pedir })).rejects.toThrow('datos/relieve.bin: 404')
  })

  test('las rutas compactas viven junto a las clásicas', () => {
    expect(RUTAS_COMPACTAS).toEqual({ 'datos/relieve.bin': 'datos/relieve-compacto.bin', 'datos/arboles.bin': 'datos/arboles-compacto.bin' })
  })
})

describe('el pipeline y la muestra', () => {
  test('el paso `compactar-datos` corre después de los árboles y escribe los dos archivos', () => {
    const paso = PASOS.find((p) => p.id === 'compactar-datos')
    expect(paso.entradas).toEqual(['public/datos/arboles.bin'])
    expect(paso.opcionales).toEqual(['public/datos/relieve.bin'])
    expect(paso.salidas).toEqual(['public/datos/arboles-compacto.bin', 'public/datos/relieve-compacto.bin'])
    expect(PASOS.findIndex((p) => p.id === 'compactar-datos')).toBeGreaterThan(PASOS.findIndex((p) => p.id === 'arboles'))
  })

  test('sin relieve.bin (se genera fuera del pipeline), el paso no declara el relieve compacto: el manifiesto no puede exigir un archivo que no se escribe', () => {
    const paso = PASOS.find((p) => p.id === 'compactar-datos')
    expect(salidasDeCompactar(paso.salidas, () => false)).toEqual(['public/datos/arboles-compacto.bin'])
    expect(salidasDeCompactar(paso.salidas, (ruta) => ruta === 'public/datos/relieve.bin')).toEqual(paso.salidas)
  })

  test('en la muestra, los árboles compactos se recortan de los clásicos y el relieve compacto se copia', () => {
    expect(planDeMuestra(['public/datos/arboles-compacto.bin', 'public/datos/relieve-compacto.bin'], [])).toEqual([
      { destino: 'public/datos/arboles-compacto.bin', hacer: 'recortar-arboles-compactos', origen: 'public/datos/arboles.bin' },
      { destino: 'public/datos/relieve-compacto.bin', hacer: 'copiar', origen: 'public/datos/relieve-compacto.bin' },
    ])
  })
})
