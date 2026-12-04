// Plugin de Vite (#422, Fase A4): en el build, src/hitos/livianos.js se reemplaza por los hitos livianos ya
// calculados (src/hitos/livianos-lib.js), así el JS de entrada no importa src/hitos/datos/ y los datos de la
// geometría de los hitos solo van en los workers. En desarrollo y en los tests el módulo se usa tal cual.
import { fileURLToPath, pathToFileURL } from 'node:url'
import { codigoDeHitosLivianos } from '../../src/hitos/livianos-lib.js'

const MODULO = fileURLToPath(new URL('../../src/hitos/livianos.js', import.meta.url))
const DATOS = fileURLToPath(new URL('../../src/hitos/datos/index.js', import.meta.url))

export function hitosLivianosVite() {
  return {
    name: 'hitos-livianos',
    apply: 'build',
    async load(id) {
      if (id.split('?')[0] !== MODULO) return null
      const { HITOS } = await import(pathToFileURL(DATOS).href)
      return codigoDeHitosLivianos(HITOS)
    },
  }
}
