/**
 * El service worker tiene que saber qué assets son de su build, para borrar de la caché los de los anteriores (#663):
 * este plugin escribe en sw.js el hash de cada uno. Solo los hashes, no los nombres: el service worker es chico y con
 * ellos alcanza. De paso, sw.js cambia con cada build que cambie un asset, y el navegador instala el nuevo.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { huellaDeAsset } from '../../src/cache-datos.js'

/** Lo que lleva src/sw.js en el lugar de las huellas. */
export const MARCA_DE_HUELLAS = '@@huellas-del-build@@'

export function huellasDeLosAssets(rutas) {
  return rutas.filter((ruta) => ruta.startsWith('assets/')).map((ruta) => {
    const huella = huellaDeAsset(ruta)
    if (!huella) throw new Error(`huellas del build: ${ruta} no lleva hash en el nombre`)
    return huella
  })
}

/** Plugin de Vite: al terminar de escribir el build, cuando ya están todos los assets (también los de los workers). */
export function huellasDelBuildVite() {
  return {
    name: 'huellas-del-build',
    apply: 'build',
    writeBundle({ dir }, bundle) {
      const ruta = join(dir, 'sw.js')
      const codigo = readFileSync(ruta, 'utf8')
      if (!codigo.includes(MARCA_DE_HUELLAS)) throw new Error('huellas del build: sw.js no trae la marca')
      // src/sw.js los vuelve a separar por la longitud fija que valida huellaDeAsset.
      writeFileSync(ruta, codigo.replace(MARCA_DE_HUELLAS, huellasDeLosAssets(Object.keys(bundle)).join('')))
    },
  }
}
