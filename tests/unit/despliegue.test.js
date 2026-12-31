import { expect, test } from 'vitest'
import { usaDetalleDeZona } from '../../src/graficos.js'
import { inicioDetalle, techoGradual } from '../../src/graficos/despliegue.js'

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
