import { test, expect } from '@playwright/test'

test.use({ viewport:{width:390,height:844}, reducedMotion:'reduce' })

test('la vista cercana deja libres los puestos y respeta la elección de nombres', async ({page}) => {
  await page.goto('/?sinintro&sombras=0')
  await page.waitForFunction(() => window.lab?.ready && lab.lineaDeTiempo)
  await page.locator('#visitar-plaza').click()
  const detalle = page.locator('#epocas .explicacion')
  await expect(detalle).toHaveAttribute('aria-expanded','false')
  await expect(page.locator('#epocas .pie')).toBeHidden()
  await expect(page.locator('#nombres')).toHaveAttribute('aria-pressed','false')
  await detalle.click()
  await expect(page.locator('#epocas .pie')).toBeVisible()
  await page.locator('#nombres').click()
  await page.locator('#visitar-plaza').click()
  await page.locator('#visitar-plaza').click()
  await expect(page.locator('#nombres')).toHaveAttribute('aria-pressed','true')
})

test('en horizontal se puede leer el año sin entrar a la plaza', async ({page}) => {
  await page.setViewportSize({width:844,height:390})
  await page.goto('/?sinintro&sombras=0')
  const detalle = page.locator('#epocas .explicacion')
  await page.locator('#epocas [data-indice="2"]').click()
  await expect(detalle).toHaveAttribute('aria-expanded','false')
  await detalle.click()
  await expect(detalle).toHaveAttribute('aria-expanded','true')
  await expect(page.locator('#epocas .pie')).toBeVisible()
})
