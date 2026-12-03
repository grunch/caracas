import { expect, test } from 'vitest'
import sharp from 'sharp'
import { AHORRO_MINIMO, CAMPOS, INDICE_DE_CAMPOS, convertirCampo, salidasDeCampos, valeElReducido } from '../../tools/campos-webp-lib.mjs'

test('la regla del ahorro mínimo: se queda el reducido que ahorra el umbral, no el que empata ni el que engorda', () => {
  // Arrange: los bytes medidos de los cinco campos en el release datos-2026-12-01-1bc80d4
  const medidos = [
    ['suelo-manzanas', 371392, 396442, false],
    ['suelo-manzanas-modernas', 2265896, 743182, true],
    ['crece', 464610, 464610, false],
    ['1946/crece', 489908, 489908, false],
    ['calles-1772', 110100, 110100, false],
  ]

  // Act y Assert
  for (const [nombre, completo, reducido, esperado] of medidos) {
    expect(valeElReducido(completo, reducido), nombre).toBe(esperado)
  }
  // el borde exacto del umbral entra, y un pelo por encima no
  expect(valeElReducido(1000, 900)).toBe(true)
  expect(valeElReducido(1000, 901)).toBe(false)
  expect(AHORRO_MINIMO).toBe(0.1)
})

test('las salidas del paso salen del índice: sin índice legible, el índice y el WebP completo de cada campo; con él, lo que declara', () => {
  // Arrange: un índice con un campo que tiene reducido y otro que no
  const campos = {
    'plano/suelo-manzanas-modernas.png': { completo: 'plano/suelo-manzanas-modernas.webp', reducido: 'plano/suelo-manzanas-modernas-2k.webp' },
    'plano/calles-1772.png': { completo: 'plano/calles-1772.webp' },
  }

  // Act y Assert: sin índice (o con uno que no se puede leer, que leerJsonSiHay también da como null) el paso
  // sigue declarando el WebP completo de cada campo: si falta uno, el paso se corre y verificar falla (CodeRabbit, #484)
  expect(salidasDeCampos(null)).toEqual([INDICE_DE_CAMPOS, ...CAMPOS.map((n) => `public/plano/${n}.webp`)])
  expect(salidasDeCampos({})).toEqual([INDICE_DE_CAMPOS])
  expect(salidasDeCampos(campos)).toEqual([
    INDICE_DE_CAMPOS,
    'public/plano/suelo-manzanas-modernas.webp',
    'public/plano/suelo-manzanas-modernas-2k.webp',
    'public/plano/calles-1772.webp',
  ])
})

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
  // Arrange: un campo que sí se reduce de verdad (medido: 330 → 50 bytes, un 84,8 % de ahorro), con dos
  // umbrales, uno que ese ahorro alcanza y otro que no
  const datos = Buffer.from(Array.from({ length: 256 * 128 * 3 }, (_, i) => (i * 37) % 256))
  const png = await sharp(datos, { raw: { width: 256, height: 128, channels: 3 } }).png().toBuffer()

  // Act
  const exigente = await convertirCampo(png, { lado: 64, ahorroMinimo: 0.9 })
  const laxa = await convertirCampo(png, { lado: 64, ahorroMinimo: 0.5 })

  // Assert: bajar la resolución cuesta precisión en las consultas de CPU, así que un ahorro marginal no se paga
  expect(exigente.reducido).toBe(null)
  expect(laxa.reducido.length).toBeLessThan(laxa.completo.length / 2)
  // lo que pesó se informa igual, descartado o no: el pipeline dice por qué descartó
  expect(exigente.bytesDelReducido).toBe(laxa.reducido.length)
})

test('el nivel reducido conserva proporción y no inventa valores de época', async () => {
  const datos = Buffer.from(Array.from({ length: 8 * 4 * 3 }, (_, i) => [0, 51, 255][(Math.floor(i / 3) + i % 3) % 3]))
  const png = await sharp(datos, { raw: { width: 8, height: 4, channels: 3 } }).png().toBuffer()
  // este test mira el remuestreo, no el ahorro de bytes: con el umbral en 0 basta que el reducido no engorde
  const { reducido } = await convertirCampo(png, { lado: 4, ahorroMinimo: 0 })
  const { data, info } = await sharp(reducido).raw().toBuffer({ resolveWithObject: true })
  expect([info.width, info.height]).toEqual([4, 2])
  expect([...new Set(data)].sort((a, b) => a - b)).toEqual([0, 51, 255])
})
