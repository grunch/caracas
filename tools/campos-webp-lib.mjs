import sharp from 'sharp'

export const CAMPOS = ['suelo-manzanas', 'suelo-manzanas-modernas', 'crece', '1946/crece', 'calles-1772']

/** Nearest conserva los códigos de época: nunca promedia canales que representan categorías. */
export async function convertirCampo(png, { lado = 2048 } = {}) {
  const completo = await sharp(png).webp({ lossless: true, effort: 6 }).toBuffer()
  const reducido = await sharp(png).resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true, kernel: 'nearest' })
    .webp({ lossless: true, effort: 6 }).toBuffer()
  return { completo, reducido }
}
