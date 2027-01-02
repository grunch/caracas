import {expect,test} from 'vitest'
import {crearCielo} from '../../src/cielo.js'
import {aireDelValle, cieloDelValle, instalarValle} from '../../src/graficos/cielo-valle.js'
import {gradacionFisica} from '../../src/graficos/iluminacion.js'
import {FRAGMENTO_ACABADO} from '../../src/shader/acabado.js'

test('se conserva la cúpula clásica y se comparte el control con el sol y la bruma',()=>{
  const cielo=crearCielo()
  const U={uSol:{value:null},uPaseo:{value:0}}
  const material=cielo.malla.material
  const anterior=material.fragmentShader
  instalarValle(cielo,U)
  expect(material.uniforms.uPaseo).toBe(U.uPaseo)
  expect(material.uniforms.uSol).toBe(U.uSol)
  expect(material.fragmentShader).toContain(cieloDelValle)
  expect(material.fragmentShader).toContain('uPaseo*uColor')
  expect(material.fragmentShader).toContain(anterior.slice(-60))
  const salida=aireDelValle(gradacionFisica(FRAGMENTO_ACABADO))
  expect(salida).toContain('distanciaAire')
  expect(salida).toContain('uPaseo*uColor*hayAlgo')
})
