import sharp from 'sharp'

export const CAMPOS = ['suelo-manzanas', 'suelo-manzanas-modernas', 'crece', '1946/crece', 'calles-1772']

/** El índice que escribe el paso `campos-webp`: qué WebP hay para cada PNG (`src/campos-textura.js`). */
export const INDICE_DE_CAMPOS = 'public/datos/campos.json'

/**
 * Cuánto tiene que ahorrar la variante reducida, en tanto por uno, para que valga la pena generarla y
 * servirla (#477). Remuestrear un campo categórico no garantiza menos bytes: aparecen valores intermedios
 * donde había bloques planos y el WebP sin pérdida comprime peor. Y bajar la resolución cuesta precisión en
 * las consultas de CPU, así que un ahorro marginal no se paga.
 *
 * Medido en el release `datos-2026-12-01-1bc80d4`, en bytes de los archivos en disco: de los cinco campos
 * solo `suelo-manzanas-modernas` ahorra (2.265.896 → 743.182, −67,2 %); `suelo-manzanas` **engorda**
 * (371.392 → 396.442, +6,7 %) y `crece`, `1946/crece` y `calles-1772` salen idénticos byte a byte, porque
 * ya miden menos de 2048 px de lado y `withoutEnlargement` no los toca. Con el 10 % no hay caso dudoso: el
 * que gana lo hace por 67 puntos y los que pierden, por 0 o menos.
 */
export const AHORRO_MINIMO = 0.1

/** Si la variante reducida se queda: solo cuando ahorra `ahorroMinimo` o más de los bytes del completo. */
export const valeElReducido = (bytesCompleto, bytesReducido, ahorroMinimo = AHORRO_MINIMO) =>
  bytesReducido <= bytesCompleto * (1 - ahorroMinimo)

/**
 * Nearest conserva los códigos de época: nunca promedia canales que representan categorías. `reducido` es
 * `null` cuando no alcanza el umbral de ahorro: el nivel liviano no puede bajar más que el completo (#477).
 * `bytesDelReducido` es siempre lo que pesó, descartado o no, para que el pipeline pueda decir por qué.
 */
export async function convertirCampo(png, { lado = 2048, ahorroMinimo = AHORRO_MINIMO } = {}) {
  const completo = await sharp(png).webp({ lossless: true, effort: 6 }).toBuffer()
  const reducido = await sharp(png).resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true, kernel: 'nearest' })
    .webp({ lossless: true, effort: 6 }).toBuffer()
  const vale = valeElReducido(completo.length, reducido.length, ahorroMinimo)
  return { completo, reducido: vale ? reducido : null, bytesDelReducido: reducido.length }
}

/**
 * Las salidas reales del paso `campos-webp`, sacadas del índice que él mismo escribe: el índice y los WebP
 * que declara. Son variables porque la variante reducida solo existe donde ahorra (#477), así que el
 * pipeline las deriva de ahí en vez de suponerlas (`tools/datos.mjs`, como las teselas del plano). Sin
 * índice legible (falta, o quedó a medio escribir y no se parsea: `leerJsonSiHay` da null en los dos casos),
 * el índice y el WebP completo de cada campo, que existe siempre: así un WebP que falte todavía hace correr el
 * paso y falla al verificar, en vez de quedar fuera de las salidas declaradas.
 */
export const salidasDeCampos = (campos) => [
  INDICE_DE_CAMPOS,
  ...(campos == null
    ? CAMPOS.map((n) => `public/plano/${n}.webp`)
    : Object.values(campos).flatMap((c) => [c.completo, c.reducido].filter(Boolean)).map((r) => `public/${r}`)),
]
