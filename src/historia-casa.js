export const EPOCAS_HISTORIA = 6 // un byte por época de la línea de tiempo: estilo + 16·pisos
/** Los 6 bytes de la historia de una casa → 2 números de 3 bytes (exactos en Float32): el atributo aHistoria. */
export function empacarHistoria(b) {
  const par = [b[0] + 256 * b[1] + 65536 * b[2], b[3] + 256 * b[4] + 65536 * b[5]]
  if (b.length > 6) par.push(b[6])
  return par
}
/** Espejo de enEpoca() del shader (src/shader/vertice.js): estilo y pisos en la época e (se redondea y se acota). */
export function historiaEnEpoca([h0, h1, ultimo], e) {
  const k = Math.min(EPOCAS_HISTORIA - 1, Math.max(0, Math.round(e)))
  const byte = ultimo && Math.round(e) >= 6 ? ultimo : Math.floor((k < 3 ? h0 : h1) / 256 ** (k % 3)) % 256
  return { estilo: byte % 16, pisos: Math.floor(byte / 16) }
}
