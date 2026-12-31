import { expect, test } from 'vitest'
import { usaDetalleDeZona } from '../../src/graficos.js'
import { inicioDetalle } from '../../src/graficos/despliegue.js'

test('el corte de compilación prevalece sobre los enlaces guardados',()=>{
  for(const consulta of ['', 'capture&detalleZona=1', 'detalleZona=1&ensayoEpocas']){
    expect(usaDetalleDeZona(new URLSearchParams(consulta),'apagado')).toBe(false)
  }
  expect(usaDetalleDeZona(new URLSearchParams('detalleZona=0'),'manual')).toBe(false)
  expect(inicioDetalle('manual')).toBe('bajo')
  expect(inicioDetalle()).toBeUndefined()
})
