import { hitosWorkerVite } from './tools/rendimiento/hitos-worker-vite.mjs'
import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vite'
import { hitosLivianosVite } from './tools/rendimiento/hitos-livianos-vite.mjs'
import { marcasAproximadasVite } from './tools/rendimiento/marcas-aproximadas-vite.mjs'
import { glslMinVite } from './tools/rendimiento/glsl-min.mjs'
import { threeEnWorkersVite } from './tools/rendimiento/three-workers-vite.mjs'
import { huellasDelBuildVite } from './tools/rendimiento/huellas-del-build.mjs'

/** El commit con que se construye, para la ayuda (src/acerca.js, `bloqueDeVersion`); null fuera de git. */
function commitActual() {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  try {
    return { hash: git('rev-parse', 'HEAD'), sucio: git('status', '--porcelain', '--untracked-files=no') !== '' }
  } catch {
    return null
  }
}

export default defineConfig({
  base: './',
  define: { __COMMIT__: JSON.stringify(commitActual()) },
  // el JS de entrada lleva los hitos livianos ya calculados, sin la geometría de src/hitos/datos/ (#422), y los
  // shaders sin sus comentarios (tools/rendimiento/glsl-min.mjs): al servir y al construir, no en los tests, que
  // leen los shaders tal como están escritos
  plugins: [hitosLivianosVite(), marcasAproximadasVite(), huellasDelBuildVite(), ...(process.env.VITEST ? [] : [glslMinVite()])],
  // los workers, con three.js podado módulo a módulo (tools/rendimiento/three-workers-vite.mjs)
  worker: { plugins: () => [threeEnWorkersVite(), hitosWorkerVite()] },
  // dos páginas: el visor y «la ciudad edificio por edificio» (T71), que lo embebe como vitrina; y el service
  // worker, que tiene que quedar en la raíz y con nombre fijo (su alcance es la carpeta donde vive)
  build: {
    target: 'es2022', assetsInlineLimit: 0,
    rollupOptions: {
      input: { main: 'index.html', edificios: 'edificios.html', sw: 'src/sw.js' },
      output: {
        // El visor ya precarga todos estos módulos. Un solo bloque comparte su diccionario gzip
        // y necesita una sola huella en el servicio de caché. El botón del plano
        // no incluye el panel diferido, ni los lugares la geometría del buscador.
        codeSplitting: { groups: [{
          name: 'comun',
          test: /\/src\/(epocas|vida|techos|alas|historia-casa|baldosas|coords|graficos|ancla|poligono|medidas|campos-textura|controles|acerca-dom|pak|contexto-perdido|visor-plano-boton|hitos\/livianos-lib|buscador\/lugares-base)\.js$/,
        }, {
          // El visor precarga estos módulos en la primera vista. Agruparlos ahorra seis peticiones.
          // Three.js conserva sus archivos en caché aunque cambie un shader de Caracas.
          name: 'escena',
          includeDependenciesRecursively: false,
          test: /\/src\/(alzado|ciudad|color-calle|relieve|calidad|luz|shader\/(epocas|sombra|suelo-manzanas|firmes|calles|hoy)|graficos\/detalle-medio|hitos\/(material|lienzo|suprimir|datos\/fases-geometricas))\.js$/,
        }, {
          // Los tres ya se precargan en la portada. Compartir gzip sin incluir
          // otros complementos de Three ni mezclar su caché con la ciudad.
          name: 'three',
          includeDependenciesRecursively: false,
          test: /\/three\/(build\/three\.(core|module)|examples\/jsm\/utils\/BufferGeometryUtils)\.js$/,
        }] },
        entryFileNames: (trozo) => (trozo.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
  test: { include: ['tests/unit/**/*.test.js'], coverage: { include: ['src/**', 'tools/**'] } },
})
