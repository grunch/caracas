import { decidirDetalle } from '../../src/graficos/preferencia.js'
import { crearAutomatico } from '../../src/graficos/automatico.js'
import { expect, test } from 'vitest'
import { usaDetalleDeZona } from '../../src/graficos.js'
import { inicioDetalle, techoGradual, despliegueLocal } from '../../src/graficos/despliegue.js'

test('el corte de compilación prevalece sobre los enlaces guardados',()=>{
  for(const consulta of ['', 'capture&detalleZona=1', 'detalleZona=1&ensayoEpocas']){
    expect(usaDetalleDeZona(new URLSearchParams(consulta),'apagado')).toBe(false)
  }
  expect(usaDetalleDeZona(new URLSearchParams('detalleZona=0'),'manual')).toBe(false)
  expect(inicioDetalle('manual')).toBe('bajo')
  expect(inicioDetalle()).toBeUndefined()
})


test('la promoción gradual solo llega a Medio en los perfiles de ensayo habilitados',()=>{
  expect(inicioDetalle('gradual')).toBe('bajo')
  const capaz={memoria:8,techo:'alto',validado:true}
  expect(techoGradual(capaz)).toBe('medio')
  for(const cambio of [{memoria:4},{memoria:undefined},{techo:'medio'},{validado:false},{ahorro:true}]){
    expect(techoGradual({...capaz,...cambio})).toBe('bajo')
  }
})


const escritorio = {
  params:new URLSearchParams(), pantalla:{ancho:1280,alto:800}, memoria:8, maxTextura:8192,
}
const navegador = {platform:'Linux', mobile:false, brands:[{brand:'Chromium',version:'159'}]}
const gpu = 'ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 2060/PCIe/SSE2, OpenGL ES 3.2)'
const politica = (equipo={}, agente=navegador, renderer=gpu, modo) =>
  despliegueLocal({...escritorio,...equipo}, agente, renderer, modo)

test('el despliegue local solo habilita el escritorio medido, sin recordar el hardware',()=>{
  expect(politica()).toEqual({modo:'gradual',validado:true})
  for(const agente of [null, {}, {...navegador,mobile:true}, {...navegador,platform:'Android'},
    {...navegador,platform:'Windows'}, {...navegador,brands:[{brand:'Firefox'}]}]){
    expect(politica({},agente).validado).toBe(false)
  }
  for(const renderer of [null,'WebKit WebGL','SwiftShader','RTX 2060',gpu.replace('2060','2060 SUPER'),
    gpu.replace('2060','20600'),gpu.replace('2060','3060')]){
    expect(politica({},navegador,renderer).validado).toBe(false)
  }
  for(const cambio of [{memoria:4},{memoria:undefined},{perdidas:1},{porSoftware:true},
    {pantalla:{ancho:500,alto:900},params:new URLSearchParams('pesado')},
    ...['minimo','liviano','graficos=clasico','capture&detalleZona=1','quieto','vitrina','torre=1',
      'laboratorio=1','detallecasas=0','detalleZona=0'].map(q=>({params:new URLSearchParams(q)}))]){
    expect(politica(cambio)).toEqual({modo:undefined,validado:false})
  }
})

test('una instalación manual prevalece y gradual sin acreditar sigue en Bajo',()=>{
  expect(politica({},navegador,gpu,'manual')).toEqual({modo:'manual',validado:false})
  expect(politica({},navegador,gpu,'apagado').validado).toBe(false)
  expect(politica({},null,gpu,'gradual')).toEqual({modo:'gradual',validado:false})
  const normal=politica({},null)
  expect(decidirDetalle({...escritorio,habilitado:'alto',recomendado:inicioDetalle(normal.modo)}).efectivo).toBe('alto')
})

test('la visita habilitada requiere cinco ventanas, reserva Alto para elección manual y respeta el ahorro',()=>{
  const {modo,validado}=politica()
  const equipo={...escritorio,habilitado:'alto',recomendado:inicioDetalle(modo)}
  const inicio=decidirDetalle(equipo)
  expect(inicio.efectivo).toBe('bajo')
  expect(decidirDetalle({...equipo,preferencia:'alto'}).efectivo).toBe('alto')
  const auto=crearAutomatico(inicio.efectivo)
  function medir(i,ahorro=false){
    const techo=techoGradual({...equipo,techo:inicio.techo,validado,ahorro})
    return auto.medir({nitida:true,p50:16,p90:19},3000*i,{techo})
  }
  for(let i=1;i<=12;i++)expect(medir(i)).toBe(i<5?'bajo':'medio')
  expect(medir(13,true)).toBe('bajo')
})
