import { expect, test } from '@playwright/test'

// Lienzo menor, sin mirar píxeles; la pantalla, que decide la calidad, sigue siendo de escritorio (docs/visor-672.md)
test.use({ viewport: { width: 640, height: 360 }, screen: { width: 1280, height: 720 } })

test('solo el acabado general usa la iluminación común de la escena para la paleta colonial', async ({page})=>{
  test.setTimeout(180000)
  const fallos=[]
  page.on('pageerror',e=>fallos.push(e.message))
  page.on('console',m=>{if(/shader error|validate_status/i.test(m.text()))fallos.push(m.text())})
  for(const [params,comun] of [['pesado',true],['liviano',true],['graficos=clasico',false],['minimo',false]]) {
    await page.goto('/?sinintro&sinsw&'+params)
    await page.waitForFunction(()=>window.lab?.ready && lab.casasListas)
    expect(await page.evaluate(()=>lab.cielo.malla.material.uniforms.uSol===lab.ciudad.U.uSol)).toBe(comun)
  }
  expect(fallos).toEqual([])
})
