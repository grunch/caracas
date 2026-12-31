import { test,expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Componente real con hojas de estilo de Vite. Separar los problemas del
// diálogo de la disponibilidad de aceleración 3D en cada navegador.
test.use({hasTouch:true,viewport:{width:320,height:640},reducedMotion:'reduce'})
test('selector sin almacenamiento, con texto grande, tacto y teclado',async({page})=>{
  await page.route('**/control-de-calidad',route=>route.fulfill({
    contentType:'text/html',
    body:`<!doctype html><html lang="es"><meta charset="utf-8"><title>Calidad</title>
      <style>:root{--papel:#f1e6cd;--tinta:#2a221b}</style><main><button id="ayuda">Ayuda</button></main>
      <script type="module">
        import {crearSelector} from '/src/graficos/selector.js'
        window.teclas=[]
        addEventListener('keydown',e=>window.teclas.push(e.key))
        crearSelector({
          equipo:{pantalla:{ancho:320,alto:640},memoria:4,maxTextura:8192,habilitado:'alto'},
          alCambiar:d=>{window.nivel=d},
          almacen:()=>{throw Error('Almacenamiento no disponible')},
        })
      </script></html>`,
  }))
  await page.goto('/control-de-calidad')
  const boton=page.getByRole('button',{name:'Calidad gráfica'})
  const panel=page.getByRole('dialog',{name:'Calidad gráfica'})
  await boton.tap()
  await expect(panel.getByRole('radio',{name:'Automático',exact:true})).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(panel.getByRole('radio',{name:'Bajo',exact:true})).toBeChecked()
  await page.keyboard.press('h')
  expect(await page.evaluate(()=>window.teclas)).toEqual([])
  await panel.getByRole('radio',{name:'Alto',exact:true}).tap()
  await expect(panel.getByRole('status')).toContainText('Medio')
  await expect(panel.getByRole('status')).toContainText('Límite del equipo')
  await expect(panel.getByRole('status')).toContainText('solo se conserva en esta visita')
  const controles=await new AxeBuilder({page}).include('#detalle-zona')
    .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(controles.violations.map(v=>v.id)).toEqual([])
  await page.evaluate(()=>{document.documentElement.style.fontSize='200%'})
  for(const [width,height] of [[320,640],[640,320]]) {
    await page.setViewportSize({width,height})
    expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
    for(const etiqueta of await panel.locator('label').all())
      expect((await etiqueta.boundingBox()).height).toBeGreaterThanOrEqual(44)
  }
  await panel.getByRole('button',{name:'Listo'}).tap()
  await expect(boton).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(panel.getByRole('radio',{name:'Alto',exact:true})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(boton).toBeFocused()
  await page.reload()
  await boton.tap()
  await expect(panel.getByRole('radio',{name:'Automático',exact:true})).toBeChecked()
})
