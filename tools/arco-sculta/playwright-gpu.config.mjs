// Suite original: GPU para las escenas; recuperación de contexto con el
// backend habitual, aislado de la GPU real usada para las otras pruebas.
import {fileURLToPath} from 'node:url'
import base from '../../playwright.config.js'
export default {
 ...base,
 testDir:fileURLToPath(new URL('../../tests/e2e',import.meta.url)),
 outputDir:fileURLToPath(new URL('../../test-results',import.meta.url)),
 webServer:{...base.webServer,cwd:fileURLToPath(new URL('../../',import.meta.url))},
 projects:[
  {name:'gpu',testIgnore:'**/contexto-perdido.spec.js',use:{...base.use,launchOptions:{args:['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']}}},
  {name:'contexto-software',testMatch:'**/contexto-perdido.spec.js',use:base.use},
 ],
}
