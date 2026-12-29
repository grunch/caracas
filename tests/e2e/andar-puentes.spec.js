import { test, expect } from '@playwright/test'
import { entrarAlModo } from './entrar-modo.js'

// #600: a pie, el Puente de Hierro de 1911 se cruza por su tablero, a la altura de la rasante, y el cauce de al lado
// no se cruza. Cabezas del puente en píxeles del mosaico (CALCE_HIERRO de src/hitos/datos/puentes-guaire.js).
const CABEZAS = [[9447.5, 9364.8], [9430.3, 9518.7]]
test.use({ viewport: { width: 900, height: 560 } })

test('a pie, en 1911, el Puente de Hierro se cruza por el tablero y no por el cauce de al lado', async ({ page }) => {
  test.setTimeout(240000)
  const errores = []
  page.on('pageerror', (e) => errores.push(e.message))
  await page.goto('/?sinintro&sinsw&sombras=0&contorno=0&grano=0')
  await page.waitForFunction(() => window.lab?.ready === true && window.lab?.lineaDeTiempo)
  await page.evaluate(() => {
    window.lab.levantar(true)
    window.lab.ciudad.U.uOla.value = 1e5
    window.lab.lineaDeTiempo.elegir(4)
  })
  await page.waitForFunction(() => window.lab.ciudad.U.uEpocaA.value === 4)

  /** Entra a pie `lado` metros al costado del eje, 15 m antes de la cabeza norte, y camina hacia el sur. */
  const cruzar = (lado) => page.evaluate(async ({ cabezas, lado }) => {
    const { coords, cam } = window.lab
    const [a, b] = cabezas.map(([px, py]) => coords.aMundo(px, py))
    const largo = Math.hypot(b.x - a.x, b.z - a.z)
    const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
    const centro = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    const rumbo = Math.atan2(eje.x, -eje.z)
    const u0 = -(largo / 2 + 15)
    cam.jump({ x: centro.x + eje.x * u0 - eje.z * lado, z: centro.z + eje.z * u0 + eje.x * lado, dist: 5, yaw: -rumbo, pitch: 0.5 })
    return { largo }
  }, { cabezas: CABEZAS, lado })
  const caminar = (pasos) => page.evaluate(async ({ cabezas, pasos }) => {
    const { sueloDibujadoEn } = await import('/src/relieve.js')
    const { coords, aPie, camera, sueloEn, relieveU } = window.lab
    // la rasante va entre el suelo tal como se dibuja en cada cabeza (src/hitos/material.js), no el del relieve: con la
    // malla gruesa del render por software se apartan decímetros
    const { x: ancho, y: alto } = relieveU.uMallaSuelo.value
    const dibujado = ({ x, z }) => sueloDibujadoEn(sueloEn, coords.hoja, [ancho, alto], x, z)
    const [a, b] = cabezas.map(([px, py]) => coords.aMundo(px, py))
    const largo = Math.hypot(b.x - a.x, b.z - a.z)
    const eje = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo }
    const centro = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
    const [ca, cb] = [dibujado(a), dibujado(b)]
    const muestras = []
    for (let i = 0; i < pasos; i++) {
      aPie.update(0.05)
      const { x, z } = aPie.estado
      const u = (x - centro.x) * eje.x + (z - centro.z) * eje.z
      const t = Math.min(1, Math.max(0, (u + largo / 2) / largo))
      muestras.push({ u, y: camera.position.y, rasante: ca + (cb - ca) * t, suelo: sueloEn(x, z) })
    }
    return muestras
  }, { cabezas: CABEZAS, pasos })
  const entrarAPie = () => entrarAlModo(page, { boton: 'caminar', modo: 'aPie' })

  // Act: por el eje
  const { largo } = await cruzar(0)
  await entrarAPie()
  await page.keyboard.down('KeyW')
  // A 7 m/s, 23 s cubren los dos accesos y el tablero (unos 160 m en total).
  const pasos = 23 * 20
  const porElEje = await caminar(pasos)
  await page.keyboard.up('KeyW')
  await page.keyboard.press('Escape')

  // Assert: llegó al otro lado y, en el medio, los ojos van 1,6 m sobre el tablero (0,12 m sobre la rasante)
  expect(porElEje.at(-1).u).toBeGreaterThan(largo / 2 + 10)
  const medio = porElEje.reduce((m, s) => (Math.abs(s.u) < Math.abs(m.u) ? s : m))
  expect(Math.abs(medio.y - (medio.rasante + 0.12 + 1.6))).toBeLessThan(0.05)

  // Act: 10 m al oeste, fuera del ancho del tablero (7 m)
  await cruzar(-10)
  await entrarAPie()
  await page.keyboard.down('KeyW')
  const alCostado = await caminar(pasos)
  await page.keyboard.up('KeyW')

  // Assert: no llega al agua, que cruza el lecho 2,6 m al sur del centro
  expect(Math.max(...alCostado.map((s) => s.u))).toBeLessThan(2.7)
  expect(errores).toEqual([])
})
