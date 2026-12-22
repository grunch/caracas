import { test, expect } from '@playwright/test'
test('la población se retira en tinta y al volver al valle',async({page})=>{
 test.setTimeout(150000)
 await page.goto('/?sinintro&sinsw&pesado&quieto')
 await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas)
 const recuento=()=>page.evaluate(()=>lab.detalleColonial.grupo.children
    .filter(m=>m.name.startsWith('Habitantes')&&m.visible).length)
 await page.evaluate(()=>{lab.levantar(true);lab.alternarColor(true);lab.cam.jump({x:7,z:-8,dist:23,yaw:.2,pitch:.48})})
 await expect.poll(recuento,{timeout:35000}).toBeGreaterThan(0)
 await page.evaluate(()=>lab.alternarColor(false))
 await expect.poll(recuento,{timeout:20000}).toBe(0)
 await page.evaluate(()=>{lab.cam.jump({x:0,z:0,dist:2500,yaw:0,pitch:1});lab.alternarColor(true)})
 await page.waitForFunction(()=>lab.ciudad.U.uColor.value===1)
 expect(await recuento()).toBe(0)
})
