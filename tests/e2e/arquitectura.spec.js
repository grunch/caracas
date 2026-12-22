import { test, expect } from '@playwright/test'

test('las piezas de las fachadas siguen a la cámara y liberan sus baldosas', async ({page}) => {
  test.setTimeout(180000)
  const fallos=[]
  page.on('pageerror',e=>fallos.push(e.message))
  page.on('console',m=>{if (/shader error|validate_status/i.test(m.text())) fallos.push(m.text())})
  await page.goto('/?sinintro&sinsw&capture&pesado')
  await page.waitForFunction(()=>window.lab?.ready && lab.casasListas)
  await page.evaluate(()=>{lab.levantar(true); lab.alternarColor(true); lab.cam.jump({x:-85,z:158,dist:36,yaw:.5,pitch:.58})})
  const cuenta=()=>page.evaluate(()=>lab.detalleColonial.cuenta.instancias)
  await expect.poll(cuenta,{timeout:45000}).toBeGreaterThan(0)
  await page.evaluate(()=>lab.cam.jump({x:0,z:0,dist:2000,yaw:0,pitch:1}))
  await expect.poll(cuenta,{timeout:30000}).toBe(0)
  expect(fallos).toEqual([])
})
