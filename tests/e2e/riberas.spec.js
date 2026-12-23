import { expect, test } from '@playwright/test'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

test('la corriente es independiente de las casas y respeta el movimiento reducido',async({page})=>{
  test.setTimeout(150000)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/?sinintro&sinsw&pesado&detallecasas=0')
  await page.waitForFunction(()=>window.lab?.ready&&lab.lineaDeTiempo&&lab.hitos?.material.uniforms.uFlujo)
  expect(await page.evaluate(()=>lab.detalleColonial)).toBeNull()
  await page.evaluate(()=>{
    lab.levantar(true)
    lab.alternarColor(true)
    lab.lineaDeTiempo.elegir(4)
    lab.cam.jump({x:241,z:1306,dist:30,yaw:1.4,pitch:.47})
  })
  const fase=()=>page.evaluate(()=>lab.hitos.material.uniforms.uFlujo.value)
  await expect.poll(fase,{timeout:45000}).toBeGreaterThan(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
  const fija=await fase()
  await page.evaluate(()=>lab.cam.jump({x:243,z:1306,dist:30,yaw:1.4,pitch:.47}))
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
  expect(await fase()).toBe(fija)
})
