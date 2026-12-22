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
  // El render por software puede seguir pasando de tinta a color cuando
  // termina la ola del año. Esperar las dos transiciones y la cola de piezas.
  const contarAlTerminar=async e=>{
    const lectura=await page.waitForFunction(e=>{
      const U=lab.ciudad.U
      if(U.uColor.value!==1||U.uEpocaA.value!==e||U.uOlaEpoca.value<9000)return false
      const {pendientes,instancias}=lab.detalleColonial.cuenta
      return !pendientes && instancias
    },e)
    const total=await lectura.jsonValue()
    expect(total).toBeGreaterThan(0)
    return total
  }
  const conteos=new Map()
  for(const e of [1,2,3,4,5,6,5,4,3,2,1]) {
    await page.evaluate(e=>lab.lineaDeTiempo.elegir(e),e)
    await page.waitForFunction(e=>lab.ciudad.U.uEpocaA.value===e,e)
    await page.evaluate(()=>{lab.ciudad.U.uOlaEpoca.value=8999})
    const total=await contarAlTerminar(e)
    if(conteos.has(e))expect(total).toBe(conteos.get(e))
    else conteos.set(e,total)
  }
  await page.evaluate(()=>[5,2,6,3,4].forEach(e=>lab.lineaDeTiempo.elegir(e)))
  expect(await contarAlTerminar(4)).toBe(conteos.get(4))
  expect(errores).toEqual([])
})
