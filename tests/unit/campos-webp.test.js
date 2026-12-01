import { expect, test } from 'vitest'
import sharp from 'sharp'
import { convertirCampo } from '../../tools/campos-webp-lib.mjs'

test('WebP conserva byte por byte los tres canales de datos', async () => {
  const datos = Buffer.from(Array.from({ length: 12 * 7 * 3 }, (_, i) => i % 256))
  const png = await sharp(datos, { raw: { width: 12, height: 7, channels: 3 } }).png().toBuffer()
  const { completo } = await convertirCampo(png)
  expect(await sharp(completo).raw().toBuffer()).toEqual(datos)
})

test('no ofrece variante reducida cuando no ahorra bytes', async () => {
  // Arrange: un campo más chico que el lado de la reducción, como calles-1772 y crece (1445 y 1163 px de
  // ancho contra 2048): `withoutEnlargement` lo deja igual y el -2k sale idéntico byte a byte
  const datos = Buffer.from(Array.from({ length: 6 * 5 * 3 }, (_, i) => [0, 51, 255][i % 3]))
  const png = await sharp(datos, { raw: { width: 6, height: 5, channels: 3 } }).png().toBuffer()

  // Act
  const { completo, reducido } = await convertirCampo(png)

  // Assert: el nivel liviano no puede servir un archivo que no es más chico que el completo
  expect(completo.length).toBeGreaterThan(0)
  expect(reducido).toBe(null)
})

test('descarta la variante reducida que ahorra menos que el umbral pedido', async () => {
  // Arrange: un campo que sí se reduce de verdad, con dos umbrales: uno que su ahorro no alcanza y otro sí
  const datos = Buffer.from(Array.from({ length: 64 * 64 * 3 }, (_, i) => (i * 37) % 256))
  const png = await sharp(datos, { raw: { width: 64, height: 64, channels: 3 } }).png().toBuffer()

  // Act
  const exigente = await convertirCampo(png, { lado: 8, ahorroMinimo: 0.999 })
  const laxa = await convertirCampo(png, { lado: 8, ahorroMinimo: 0.5 })

  // Assert: bajar la resolución cuesta precisión en las consultas de CPU, así que un ahorro marginal no se paga
  expect(exigente.reducido).toBe(null)
  expect(laxa.reducido.length).toBeLessThan(laxa.completo.length / 2)
})

test('el nivel reducido conserva proporción y no inventa valores de época', async () => {
  const datos = Buffer.from(Array.from({ length: 8 * 4 * 3 }, (_, i) => [0, 51, 255][(Math.floor(i / 3) + i % 3) % 3]))
  const png = await sharp(datos, { raw: { width: 8, height: 4, channels: 3 } }).png().toBuffer()
  const { reducido } = await convertirCampo(png, { lado: 4 })
  const { data, info } = await sharp(reducido).raw().toBuffer({ resolveWithObject: true })
  expect([info.width, info.height]).toEqual([4, 2])
  expect([...new Set(data)].sort((a, b) => a - b)).toEqual([0, 51, 255])
})
