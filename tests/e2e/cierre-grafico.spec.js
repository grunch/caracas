import { test, expect } from '@playwright/test'

test.use({ viewport:{width:390,height:844},screen:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true })
test('en pantalla de teléfono la entrada conserva el color y respeta el perfil del equipo',async({page})=>{
  test.setTimeout(180000)
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  page.on('console',m=>{if(/shader error|validate_status/i.test(m.text()))errores.push(m.text())})
  await page.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{value:8}))
  for(const minimo of [false,true]){
    await page.goto(minimo?'/?minimo':'/')
    await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas)
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>lab.ciudad.U.uColor.value===1)
    const perfil=await page.evaluate(()=>({
      modo:lab.graficos.modo,liviano:lab.liviano,minimo:lab.minimo,
      casas:!!lab.detalleColonial,teselas:!!lab.teselas,dpr:lab.renderer.getPixelRatio(),
    }))
    expect(perfil).toMatchObject({modo:'experimental',liviano:true,minimo,casas:!minimo,teselas:false})
    expect(perfil.dpr).toBeLessThanOrEqual(minimo?1:1.5)
  }
  expect(errores).toEqual([])
})
