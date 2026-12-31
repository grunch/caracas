import { defineConfig } from '@playwright/test'

// PUERTO_E2E: otro puerto cuando el 5199 ya lo usa otro checkout (con reuseExistingServer se probaría su código)
const puerto = Number(process.env.PUERTO_E2E) || 5199

export default defineConfig({
  testDir: 'tests/e2e',
  // con los datos reales la página arma 34 mil casas y el relieve en el render por software: 30 s no alcanzan.
  // En CI, más: las máquinas de GitHub tardan entre 0,7 y 2,1 veces lo normal, y un test que recorre las seis épocas se
  // agota en una lenta sin que falle ninguna comprobación. Un tope da para la más lenta si es 2,5 veces lo que el test
  // tarda en una normal: lo mismo vale para los `test.setTimeout` de los tests largos (docs/ci-playwright.md)
  timeout: process.env.CI ? 240_000 : 90_000,
  // cada `expect` espera 5 s si no se dice otra cosa. En los servidores más lentos de GitHub un cuadro ocupa el hilo varios
  // segundos, y lo que el sitio pinta en el cuadro siguiente (una ficha, un giro) llegaba tarde sin haber fallado (#672)
  expect: { timeout: process.env.CI ? 30_000 : 5_000 },
  // en CI el render es por software (SwiftShader): dos archivos de tests en paralelo se quitan la CPU y los
  // tests que esperan cuadros (la ola, el color) se pasan de tiempo; ahí van en serie
  workers: process.env.CI ? 1 : undefined,
  use: { baseURL: `http://localhost:${puerto}` },
  webServer: { command: `npx vite --port ${puerto} --strictPort`, port: puerto, reuseExistingServer: true },
})
