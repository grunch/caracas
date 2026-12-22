import { expect, test } from '@playwright/test'

// Se comparan instancias, no píxeles. Reducir el trabajo de SwiftShader.
test.use({viewport:{width:480,height:270}})

test('cada barrio recupera su carpintería al recorrer la línea en ambos sentidos', async ({page})=>{
  test.setTimeout(300000)
  const errores=[]
  page.on('pageerror',e=>errores.push(e.message))
  page.on('console',m=>{if(/shader error|validate_status/i.test(m.text()))errores.push(m.text())})
  // La espera y cancelación de El Silencio se prueban en espera-1946.spec.js.
  // Aquí la carga compite con el render por software al recorrer las seis épocas.
  await page.goto('/?sinintro&sinsw&pesado&capture&sombras=0&espera1946=60000')
  await page.waitForFunction(()=>window.lab?.ready&&lab.casasListas&&lab.relieve&&lab.lineaDeTiempo)
  await page.evaluate(()=>{
    lab.levantar(true)
    lab.alternarColor(true)
    // Como en medir-rendimiento, levantar también el relieve antes de
    // colocar la cámara. Si sube durante el conteo cambia el nivel de detalle.
    lab.ciudad.U.uOla.value=1e5
    lab.ciudad.U.uColor.value=1
    lab.cam.jump({x:64,z:-87,dist:26,yaw:-2.7,pitch:.45})
  })
  const contarAlTerminar=async e=>{
    const lectura=await page.waitForFunction(e=>{
      const aviso=document.querySelector('#epocas .pie')?.textContent
      if(aviso?.includes('Puedes volver a elegirla'))throw new Error(aviso)
      const U=lab.ciudad.U
      // El último cuadro lo procesa el visor para despachar la elección
      // en cola, incluso cuando se pulsan varios años seguidos.
      if(U.uOlaEpoca.value<8999){
        U.uOlaEpoca.value=8999
        lab.pedirCuadro(2)
      }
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
    const total=await contarAlTerminar(e)
    if(conteos.has(e))expect(total).toBe(conteos.get(e))
    else conteos.set(e,total)
  }
  await page.evaluate(()=>[5,2,6,3,4].forEach(e=>lab.lineaDeTiempo.elegir(e)))
  expect(await contarAlTerminar(4)).toBe(conteos.get(4))
  expect(errores).toEqual([])
})
