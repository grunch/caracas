// Plugin de Vite (#422, Fase A4): en el build, src/hitos/livianos.js (lo de abrir) y src/hitos/huellas.js (con las
// huellas, que la página pide con import()) se reemplazan por los hitos livianos ya calculados
// (src/hitos/livianos-lib.js), así el JS de la página no importa src/hitos/datos/ y los datos de la geometría de
// los hitos solo van en los workers. En desarrollo y en los tests los módulos se usan tal cual.
import { fileURLToPath, pathToFileURL } from 'node:url'
import { codigoDeHitosLivianos, LIVIANOS_AL_ABRIR, LIVIANOS_CON_HUELLAS } from '../../src/hitos/livianos-lib.js'

const ruta = (rel) => fileURLToPath(new URL(rel, import.meta.url))
const MODULOS = new Map([
  [ruta('../../src/hitos/livianos.js'), LIVIANOS_AL_ABRIR],
  [ruta('../../src/hitos/huellas.js'), LIVIANOS_CON_HUELLAS],
])
const DATOS = ruta('../../src/hitos/datos/index.js')

export function hitosLivianosVite() {
  return {
    name: 'hitos-livianos',
    apply: 'build',
    async load(id) {
      const modulo = MODULOS.get(id.split('?')[0])
      if (!modulo) return null
      const { HITOS } = await import(pathToFileURL(DATOS).href)
      return codigoDeHitosLivianos(HITOS, modulo)
    },
  }
}
