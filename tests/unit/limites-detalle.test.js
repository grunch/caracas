import { expect,test } from 'vitest'
import { validarZona } from '../../tools/rendimiento/limites-detalle.mjs'

const base={nivel:0,bytes:0,lotes:0,figuras:0,hojas:0,fallidos:0,preparando:0}
test('valida estados estables y detecta una descarga en Bajo aunque luego se haya liberado',()=>{
  expect(()=>validarZona(base,[])).not.toThrow()
  expect(()=>validarZona(base,['/assets/instancias-a1234.js'])).toThrow(/descarga/)
  expect(()=>validarZona({...base,lotes:1})).toThrow(/lotes/)
  expect(()=>validarZona({...base,bytes:1})).toThrow(/bytes/)
  expect(()=>validarZona({...base,preparando:1})).toThrow(/preparando/)
  expect(()=>validarZona({...base,bytes:NaN})).toThrow()
})

test('los límites incluyen el último byte y rechazan un exceso de personas, hojas o lotes',()=>{
  for(const nivel of [1,2]){
    const tope={...base,nivel,bytes:(nivel===1?2:6)*2**20,lotes:4,figuras:nivel*6,hojas:nivel===1?400:1760}
    expect(()=>validarZona(tope)).not.toThrow()
    for(const k of ['bytes','lotes','figuras','hojas']){
      expect(()=>validarZona({...tope,[k]:tope[k]+1})).toThrow(new RegExp(k))
    }
  }
})
