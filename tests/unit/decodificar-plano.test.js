import { expect, test, vi } from 'vitest'
import { decodificarPlano } from '../../src/decodificar-plano.js'

const url = 'plano/1946/grande.webp'
const blob = new Blob(['webp'])
const pedir = vi.fn(async () => ({ ok: true, blob: () => blob }))

test('decodifica el archivo con el giro del plano y suelta el bitmap al expulsarlo', async () => {
  const cerrar = vi.fn()
  const leer = vi.fn(async () => ({ close: cerrar }))
  const t = await decodificarPlano(url, undefined, { pedir, leer })
  expect(leer).toHaveBeenCalledWith(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none' })
  expect(t.flipY).toBe(false)
  expect(t.image.src).toBe(url)
  expect(cerrar).not.toHaveBeenCalled()
  t.dispose()
  t.dispose()
  expect(cerrar).toHaveBeenCalledOnce()
})

test('sin soporte o con opciones rechazadas usa la ruta de respaldo', async () => {
  const respaldo = vi.fn(async () => ({ flipY: true }))
  for (const leer of [null, async () => { throw Error('opción no admitida') }]) {
    const t = await decodificarPlano(url, undefined, { pedir, leer, respaldo })
    expect(t.flipY).toBe(true)
  }
  expect(respaldo).toHaveBeenCalledTimes(2)
})

test('un corte durante la decodificación descarta la imagen sin instalarla', async () => {
  const c = new AbortController()
  const close = vi.fn()
  const leer = async () => { c.abort(); return { close } }
  await expect(decodificarPlano(url, c.signal, { pedir, leer })).rejects.toMatchObject({ name: 'AbortError' })
  expect(close).toHaveBeenCalledOnce()
  expect(pedir).toHaveBeenCalledWith(url, { signal: c.signal })
})

test('un 404 no provoca una segunda descarga', async () => {
  const respaldo = vi.fn()
  const fallo = async () => ({ ok: false, status: 404 })
  await expect(decodificarPlano(url, undefined, { pedir: fallo, leer: vi.fn(), respaldo })).rejects.toThrow('404')
  expect(respaldo).not.toHaveBeenCalled()
})

test('el respaldo del plano de época conserva la ruta que esperan las capturas', async () => {
  const respaldo = async ruta => ({ image: { src: ruta } })
  for (const leer of [null, async () => { throw Error('opciones no disponibles') }]) {
    const t = await decodificarPlano(url, undefined, { pedir, leer, respaldo })
    expect(t.image.src).toBe(url)
  }
})
