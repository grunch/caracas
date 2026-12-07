import { describe, test, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { pedirBytes, pedirCompacto, esRelieveCompacto, expandirRelieve } from '../../src/datos-compactos.js'
import { compactarRelieve, compactarArboles } from '../../tools/compactar-datos-lib.mjs'

const buffer = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
const respuesta = (bytes, { ok = true, tipo = 'application/octet-stream' } = {}) => ({ ok, status: ok ? 200 : 404, headers: { get: () => tipo }, arrayBuffer: async () => buffer(bytes) })
const relieve = new Uint8Array(new Uint16Array([2, 2, 9000, 9010, 9020, 9031]).buffer)
const arboles = new Uint8Array(new Uint16Array([300, 200, 25, 1, 100, 90, 31, 5]).buffer)

describe('pedirBytes: los bytes clásicos de un dato, vengan del archivo compacto o del de siempre (#614, fase 3.4)', () => {
  test('el relieve: pide el compacto y lo expande', async () => {
    // Arrange
    const pedir = vi.fn(async () => respuesta(compactarRelieve(relieve)))

    // Act
    const bytes = await pedirBytes('datos/relieve.bin', pedir)

    // Assert
    expect(new Uint8Array(bytes)).toEqual(relieve)
    expect(pedir.mock.calls).toEqual([['datos/relieve-compacto.bin']])
  })

  test('los árboles: pide el compacto y lo expande', async () => {
    const pedir = vi.fn(async () => respuesta(compactarArboles(arboles)))
    expect(new Uint8Array(await pedirBytes('datos/arboles.bin', pedir)).byteLength).toBe(16)
    expect(pedir.mock.calls).toEqual([['datos/arboles-compacto.bin']])
  })

  test('un release sin compactos: los clásicos, como antes', async () => {
    const pedir = vi.fn(async (url) => (url.includes('compacto') ? respuesta(new Uint8Array(0), { ok: false }) : respuesta(arboles)))
    expect(new Uint8Array(await pedirBytes('datos/arboles.bin', pedir))).toEqual(arboles)
  })

  test('un dato sin versión compacta (los árboles de 1946) se pide tal cual', async () => {
    const pedir = vi.fn(async () => respuesta(arboles))
    expect(new Uint8Array(await pedirBytes('datos/arboles-1946.bin', pedir))).toEqual(arboles)
    expect(pedir.mock.calls).toEqual([['datos/arboles-1946.bin']])
  })

  test('si el clásico tampoco está y el servidor contesta su index.html (Vite), falla en vez de leer HTML como datos', async () => {
    const html = respuesta(new TextEncoder().encode('<!doctype html>'), { tipo: 'text/html' })
    await expect(pedirBytes('datos/arboles.bin', async () => html)).rejects.toThrow('datos/arboles.bin: no está')
    await expect(pedirCompacto({ pedir: async () => html, compacta: 'c', clasica: 'datos/relieve.bin', es: esRelieveCompacto, expandir: expandirRelieve })).rejects.toThrow('no está')
  })

  test('sin ninguno de los dos, dice el estado del clásico', async () => {
    await expect(pedirBytes('datos/relieve.bin', async () => respuesta(new Uint8Array(0), { ok: false }))).rejects.toThrow('datos/relieve.bin: 404')
  })
})

describe('el pedido temprano de index.html', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')

  test('pide el relieve compacto, no el clásico a ciegas (serían 886 kB de más)', () => {
    expect(html).toContain("'datos/relieve-compacto.bin'")
    expect(html).not.toMatch(/for \(const url of \[[^\]]*'datos\/relieve\.bin'/)
  })

  test('si el release no trae el compacto, pide el clásico ahí mismo, sin esperar al JS del visor', () => {
    expect(html).toMatch(/__temprano\['datos\/relieve\.bin'\]\s*=/)
  })
})
