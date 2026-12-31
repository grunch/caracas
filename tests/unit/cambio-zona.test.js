import { expect, test, vi } from 'vitest'
import { crearCambioZona } from '../../src/graficos/cambio-zona.js'

const visita = { epoca:4, nivel:'medio', color:true, hoy:false, estable:true }
function crear() {
  const pendientes = [], cambios = []
  const pedirCuadro = vi.fn()
  const preparar = vi.fn((pieza, nivel, epoca, signal) => new Promise(resolve => {
    pendientes.push({ resolve, signal, id: pieza.id, nivel, epoca })
  }))
  const aplicar = (p, recurso) => cambios.push([p.id, recurso?.id ?? 'base', p.semilla])
  const gestor = crearCambioZona({ preparar, aplicar, pedirCuadro, cupos:{ medio:1, alto:2 }, lote:1 })
  const banco = { id:'banco', familia:'muebles', semilla:21, pixeles:120, umbral:100 }
  return { gestor, banco, cambios, pendientes, preparar, pedirCuadro }
}
const recurso = id => ({ id, liberar: vi.fn() })

test('una pieza mantiene la base durante la carga y reemplaza la anterior en un solo cuadro', async () => {
  const { gestor, banco, cambios, pendientes, pedirCuadro } = crear()
  gestor.cuadro(visita, [banco])
  expect(cambios).toEqual([])
  const medio = recurso('medio')
  pendientes[0].resolve(medio)
  await Promise.resolve()
  expect(pedirCuadro).toHaveBeenCalledOnce()
  expect(cambios).toEqual([])
  gestor.cuadro(visita, [banco])
  expect(cambios).toEqual([['banco','medio',21]])
  const alto = {...visita, nivel:'alto'}
  gestor.cuadro(alto, [banco])
  expect(medio.liberar).not.toHaveBeenCalled()
  pendientes[1].resolve(recurso('alto'))
  await Promise.resolve()
  gestor.cuadro(alto, [banco])
  expect(medio.liberar).toHaveBeenCalledOnce()
  expect(cambios.slice(1)).toEqual([['banco','alto',21]])
  pedirCuadro.mockClear()
  for (let i=0;i<20;i++) gestor.cuadro(alto, [banco])
  expect(pedirCuadro).not.toHaveBeenCalled()
  gestor.liberar()
  expect(cambios.at(-1)).toEqual(['banco','base',21])
})

test.each([{epoca:5}, {nivel:'bajo'}, {estable:false}, {color:false}, {hoy:true}, {desactivar:['muebles']}])(
  'la respuesta caducada se suelta sin colocarla al cambiar %o', async cambio => {
    const { gestor, banco, cambios, pendientes } = crear()
    gestor.cuadro(visita, [banco])
    gestor.cuadro({...visita, ...cambio}, [banco])
    expect(pendientes[0].signal.aborted).toBe(true)
    const tarde = recurso('antiguo')
    pendientes[0].resolve(tarde)
    await Promise.resolve()
    expect(cambios).toEqual([])
    expect(tarde.liberar).toHaveBeenCalledOnce()
    gestor.liberar()
  })

test('el cupo favorece el tamaño proyectado, con histéresis al retirarse', async () => {
  const { gestor, banco, pendientes, cambios } = crear()
  const otro = {...banco,id:'otro', pixeles:110}
  gestor.cuadro(visita, [otro,banco])
  expect(pendientes.map(p=>p.id)).toEqual(['banco'])
  pendientes[0].resolve(recurso('medio'))
  await Promise.resolve()
  gestor.cuadro(visita, [banco])
  gestor.cuadro(visita, [{...banco,pixeles:90}])
  expect(cambios).toHaveLength(1)
  gestor.cuadro(visita, [{...banco,pixeles:70}])
  expect(cambios.at(-1)[1]).toBe('base')
  expect(gestor.estado()).toEqual({ visibles:0, preparando:0, fallidos:0 })
})

test('el acabado se prepara sin duplicar mallas, se retira al salir y no despierta la vista quieta', async () => {
  const { crearDetallePlaza } = await import('../../src/graficos/cambio-zona.js')
  const pedirCuadro = vi.fn()
  const uniforme = { value:0 }
  const gestor = crearDetallePlaza({ uniforme, pedirCuadro, centro:{x:7,z:4} })
  const cerca = {x:9,y:1,z:6}
  gestor.cuadro(visita, cerca, 700)
  expect(uniforme.value).toBe(0)
  await Promise.resolve()
  gestor.cuadro(visita, cerca, 700)
  expect(uniforme.value).toBe(1)
  pedirCuadro.mockClear()
  for (let i=0;i<100;i++) gestor.cuadro(visita,cerca,700)
  expect(pedirCuadro).not.toHaveBeenCalled()
  gestor.cuadro(visita, {x:9,y:250,z:6}, 700)
  expect(uniforme.value).toBe(0)
  gestor.liberar()
})

test('la medición usa el umbral de la plaza incluso desde Bajo y respeta su histéresis', async()=>{
  const {crearDetallePlaza}=await import('../../src/graficos/cambio-zona.js')
  const uniforme={value:0}
  const plaza=crearDetallePlaza({uniforme,pedirCuadro:vi.fn(),centro:{x:0,z:0}})
  const medir=(x,opciones={})=>plaza.cuadro({...visita,...opciones},{x,y:2,z:0},1000)
  expect(medir(120,{nivel:'bajo'})).toBe(true)
  expect(uniforme.value).toBe(0)
  expect(medir(120)).toBe(true)
  await Promise.resolve()
  expect(medir(230)).toBe(true)
  expect(uniforme.value).toBe(1)
  expect(medir(300)).toBe(false)
  expect(uniforme.value).toBe(0)
  expect(medir(230)).toBe(false)
  for(const ajuste of [{color:false},{hoy:true},{estable:false},{desactivar:['plaza']}]){
    expect(medir(120,ajuste)).toBe(false)
  }
})
