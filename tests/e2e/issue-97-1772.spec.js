import { test, expect } from '@playwright/test'
// #97 documentó San Pablo en 1772 con la marca del teatro; desde #246 la iglesia y plaza tienen su propia marca (1772 y
// 1843) y el Teatro Municipal la suya desde 1889
test('la iglesia de San Pablo tiene su ficha en 1772 y el teatro la suya desde 1889', async ({page}) => {
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.route('**/datos/crece.json', r => r.fulfill({status:404}))
 await page.route(/\/(datos\/(ciudad(-centro)?\.pak|arboles(-compacto)?\.bin|relieve(-compacto)?\.bin)|plano\/[^?]*\.(webp|png))(\?.*)?$/,r=>r.fulfill({status:404}))
 await page.goto('/?sinintro&capture')
 await page.waitForFunction(()=>window.lab?.ready)
 await page.evaluate(()=>{const l=window.lab;l.ciudad.U.uEpocaDe.value=l.ciudad.U.uEpocaA.value=1;l.ciudad.U.uOlaEpoca.value=9000;l.cam.jump({...l.coords.aMundo(8345,7670),dist:450,yaw:0,pitch:1});l.pedirCuadro(3)})
 await expect(page.locator('#marcas .marca.ver .tag',{hasText:'Teatro Municipal'})).toHaveCount(0)
 await page.locator('#marcas .marca.ver .tag',{hasText:'Iglesia y plaza de San Pablo'}).click()
 await expect(page.locator('#ficha h2')).toHaveText('Iglesia y plaza de San Pablo')
 await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('colonial')
 await page.locator('#ficha button.x').click()
 await page.evaluate(()=>{const l=window.lab;l.ciudad.U.uEpocaDe.value=l.ciudad.U.uEpocaA.value=3;l.pedirCuadro(3)})
 await expect(page.locator('#marcas .marca.ver .tag',{hasText:'Iglesia y plaza de San Pablo'})).toHaveCount(0)
 await page.locator('#marcas .marca.ver .tag',{hasText:'Teatro Municipal'}).click()
 await expect(page.locator('#ficha h2')).toHaveText('Teatro Municipal')
 await expect(page.locator('#ficha .era')).toHaveText('Hacia 1889')
 await expect(page.locator('#ficha .texto p.epoca.rige')).toContainText('1889')
})
