import { expect, test } from 'vitest'
import sharp from 'sharp'
import { convertirCampo } from '../../tools/campos-webp-lib.mjs'

test('WebP conserva byte por byte los tres canales de datos', async () => {
  const datos = Buffer.from(Array.from({ length: 12 * 7 * 3 }, (_, i) => i % 256))
  const png = await sharp(datos, { raw: { width: 12, height: 7, channels: 3 } }).png().toBuffer()
  const { completo } = await convertirCampo(png)
  expect(await sharp(completo).raw().toBuffer()).toEqual(datos)
})

test('el nivel reducido conserva proporción y no inventa valores de época', async () => {
  const datos = Buffer.from(Array.from({ length: 8 * 4 * 3 }, (_, i) => [0, 51, 255][(Math.floor(i / 3) + i % 3) % 3]))
  const png = await sharp(datos, { raw: { width: 8, height: 4, channels: 3 } }).png().toBuffer()
  const { reducido } = await convertirCampo(png, { lado: 4 })
  const { data, info } = await sharp(reducido).raw().toBuffer({ resolveWithObject: true })
  expect([info.width, info.height]).toEqual([4, 2])
  expect([...new Set(data)].sort((a, b) => a - b)).toEqual([0, 51, 255])
})
