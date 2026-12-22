import { expect, test } from '@playwright/test'

test('cada barrio recupera su carpintería al recorrer la línea en ambos sentidos', async ({page})=>{
  test.setTimeout(300000)
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  page.on('console',m=>{if(/shader error|validate_status/i.test(m.text()))errores.push(m.text())})
  await page.goto('/?sinintro&sinsw&pesado&capture&sombras=0')
  await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas&&lab.lineaDeTiempo)
  await page.evaluate(()=>{
    lab.levantar(true)
    lab.alternarColor(true)
    lab.cam.jump({x:64,z:-87,dist:26,yaw:-2.7,pitch:.45})
  })
  const conteos=new Map()
  for(const e of [1,2,3,4,5,6,5,4,3,2,1]) {
    await page.evaluate(e=>lab.lineaDeTiempo.elegir(e),e)
    await page.waitForFunction(e=>lab.ciudad.U.uEpocaA.value===e,e)
    await page.evaluate(()=>{lab.ciudad.U.uOlaEpoca.value=8999})
    await page.waitForFunction(()=>lab.ciudad.U.uOlaEpoca.value>=9000)
    const contar=()=>page.evaluate(()=>lab.detalleColonial.cuenta.instancias)
    await expect.poll(contar).toBeGreaterThan(0)
    if(conteos.has(e))await expect.poll(contar).toBe(conteos.get(e))
    else {
      await page.waitForFunction(()=>!lab.detalleColonial.cuenta.pendientes)
      conteos.set(e,await contar())
    }
  }
  await page.evaluate(()=>[5,2,6,3,4].forEach(e=>lab.lineaDeTiempo.elegir(e)))
  await page.waitForFunction(()=>lab.ciudad.U.uEpocaA.value===4&&lab.ciudad.U.uOlaEpoca.value>=9000)
  await expect.poll(()=>page.evaluate(()=>lab.detalleColonial.cuenta.instancias)).toBe(conteos.get(4))
  expect(errores).toEqual([])
})
