// El corredor de la futura avenida Bolívar (#276) sigue edificado en 1946: el paquete no vacía la franja que
// abrió el 31-12-1949. Mide sobre los mismos datos que carga el visor (completos o la muestra del CI).
import { test, expect } from '@playwright/test'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { decodificarPak } from '../../src/pak.js'
import { puntoEnPoligono, zonasDeSupresion } from '../../src/hitos/suprimir.js'
import { HITOS } from '../../src/hitos/datos/index.js'

const BOLIVAR = JSON.parse(readFileSync(new URL('../../tools/geo/referencias/1946-avenida-bolivar.json', import.meta.url), 'utf8'))
const [EPOCA_1936, EPOCA_1946] = [5, 6]
const MINIMO_EN_LA_MUESTRA = 120
// El corredor empieza en el borde este de El Silencio, leído a ojo con ±5 px: lo que cae dentro de un hito en pie en
// 1946 (los bloques de El Silencio, 1942–1945) es de ese hito, no del corredor, y su manzana de 1936 cae con él.
const HITOS_1946 = zonasDeSupresion(HITOS).filter((z) => z.desde <= EPOCA_1946 && (!z.hasta || z.hasta > EPOCA_1946))
const viva = (vida, e) => vida % 8 <= e && (!(vida >> 3) || e < vida >> 3)

test('las casas del corredor Este 6–Este 8 de 1936 siguen en 1946', async ({ page }) => {
  const r = await page.request.get('/datos/ciudad.pak')
  test.skip(!r.ok() || (r.headers()['content-type'] ?? '').includes('html'), 'Sin datos generados (npm run datos:bajar)')
  const bytes = await r.body()
  const b = bytes[0] === 31 ? gunzipSync(bytes) : bytes
  const d = decodificarPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), { vertices: Float32Array, techos: Uint32Array, vida: Uint32Array }, () => {})
  const enElCorredor = []
  for (let i = 0; i < d.techos.length / 4; i++) {
    const [desde, n] = [d.techos[i * 4], d.techos[i * 4 + 1]]
    let [x, y] = [0, 0]
    for (let k = desde; k < desde + n; k++) { x += d.vertices[k * 2]; y += d.vertices[k * 2 + 1] }
    const c = [x / n, y / n]
    if (puntoEnPoligono(c, BOLIVAR.corredor.poligono_mosaico) && !HITOS_1946.some((z) => puntoEnPoligono(c, z.poligono))) enElCorredor.push(d.vida[i])
  }
  const de1936 = enElCorredor.filter((v) => viva(v, EPOCA_1936))

  // 219 techos con los datos completos; 147 en la muestra de 1 km² del CI
  expect(de1936.length).toBeGreaterThan(MINIMO_EN_LA_MUESTRA)
  expect(de1936.filter((v) => !viva(v, EPOCA_1946))).toEqual([])
})
