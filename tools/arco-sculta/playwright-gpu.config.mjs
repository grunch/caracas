// Suite original con GPU real; mismas pruebas y aserciones, sin SwiftShader.
import {fileURLToPath} from 'node:url'
import base from '../../playwright.config.js'
export default {
 ...base,
 testDir:fileURLToPath(new URL('../../tests/e2e',import.meta.url)),
 outputDir:fileURLToPath(new URL('../../test-results',import.meta.url)),
 webServer:{...base.webServer,cwd:fileURLToPath(new URL('../../',import.meta.url))},
 use:{...base.use,launchOptions:{args:['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']}},
}
