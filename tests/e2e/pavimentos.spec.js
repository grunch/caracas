import { test, expect } from '@playwright/test'
test('los pavimentos respetan los modos del visor', async ({page})=>{
  test.setTimeout(150000)
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  page.on('console',m=>{if (/shader error|validate_status/i.test(m.text())) errores.push(m.text())})
  for (const [modo,activo] of [['pesado',true],['graficos=clasico',false],['minimo',false]]) {
    await page.goto('/?sinintro&sinsw&'+modo)
    await page.waitForFunction(()=>window.lab?.ready && lab.hitos)
    expect(await page.evaluate(()=>lab.hitos.material.fragmentShader.includes('tierraPisada'))).toBe(activo)
  }
  expect(errores).toEqual([])
})
