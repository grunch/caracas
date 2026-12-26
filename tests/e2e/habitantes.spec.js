import { test, expect } from '@playwright/test'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })
test('la población se retira en tinta y al volver al valle',async({page})=>{
 test.setTimeout(150000)
 await page.goto('/?sinintro&sinsw&pesado&quieto')
 await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas)
 const recuento=()=>page.evaluate(()=>lab.detalleColonial.grupo.children
    .filter(m=>m.name.startsWith('Habitantes')&&m.visible).length)
 await page.evaluate(()=>{lab.levantar(true);lab.alternarColor(true);lab.cam.jump({x:7,z:-8,dist:23,yaw:.2,pitch:.48})})
 await expect.poll(recuento,{timeout:35000}).toBeGreaterThan(0)
 await page.evaluate(()=>lab.levantar(false))
 await page.waitForFunction(()=>lab.ciudad.U.uOla.value===0)
 expect(await recuento()).toBe(0)
 await page.evaluate(()=>lab.levantar(true))
 await expect.poll(recuento,{timeout:35000}).toBeGreaterThan(0)
 await page.evaluate(()=>lab.alternarColor(false))
 await expect.poll(recuento,{timeout:20000}).toBe(0)
 await page.evaluate(()=>{lab.cam.jump({x:0,z:0,dist:2500,yaw:0,pitch:1});lab.alternarColor(true)})
 await page.waitForFunction(()=>lab.ciudad.U.uColor.value===1)
 expect(await recuento()).toBe(0)
})

test('hay caminantes en la calle de Veroes a Las Ibarras, lejos de la plaza', async ({ page }) => {
  test.setTimeout(180000)
  await page.goto('/?sinintro&sinsw&liviano&capture&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && lab.casasListas && lab.lineaDeTiempo)
  await page.evaluate(() => {
    lab.levantar(true)
    lab.ciudad.U.uOla.value = 1e5
    lab.alternarColor(true)
    lab.ciudad.U.uColor.value = 1
    lab.lineaDeTiempo.elegir(3) // 1889
  })
  await page.waitForFunction(() => lab.ciudad.U.uEpocaA.value === 3)
  await page.evaluate(() => {
    lab.ciudad.U.uOlaEpoca.value = 9000
    lab.cam.jump({ x:106.34, z:-170.56, yaw:-1.77421, dist:40, pitch:.3 })
    document.getElementById('caminar').click()
  })
  const gente = () => page.evaluate(() => lab.detalleColonial.cuenta.peatones)
  await page.waitForFunction(() => lab.aPie.activo)
  await expect.poll(gente, {timeout:45000}).toBeGreaterThan(1)
  expect(await gente()).toBeLessThanOrEqual(6)
  await page.evaluate(() => lab.aPie.salir())
  await expect.poll(gente, {timeout:30000}).toBe(0)
})
