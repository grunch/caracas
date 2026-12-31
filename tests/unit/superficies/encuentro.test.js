import { it, expect } from 'vitest'
import { crearCalle } from '../../../src/graficos/torre-suelo.js'
import { crearMaterialCiudad } from '../../../src/material.js'
import { aplicarEntorno } from '../../../src/graficos/entorno-fisico.js'

const traza = { reservas:[], lados:[[0,0],[4,0],[4,4],[0,4]].map((a,i,p) => {
  const b=p[(i+1)%4], eje=[(b[0]-a[0])/4,(b[1]-a[1])/4]
  return { a,b,eje,largo:4,normal:[eje[1],-eje[0]] }
}) }
it.each([1,2,3,4,5,6])('la unión hereda el perfil y los límites de la acera en el corte %i', epoca => {
  function crear(params) {
    const ciudad = crearMaterialCiudad({ plano:{ ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
    aplicarEntorno(ciudad,{ mipmaps:[] },{ uniforms:{} },new URLSearchParams(params))
    const calle = crearCalle({ U:ciudad.U,traza,general:true })
    calle.actualizar({ epoca,distancia:8,suelo:true,ambiente:false })
    return calle.grupo.children[0]
  }
  const normal = crear('detalleZona=1&sinDetalle=superficies')
  const piloto = crear('detalleZona=1')
  expect(piloto.geometry.attributes.position.array).toEqual(normal.geometry.attributes.position.array)
  const gl = piloto.material.fragmentShader
  expect(normal.material.fragmentShader).not.toContain('contactoCalle')
  expect(gl).toContain('contactoCalle')
  expect(gl.includes('float cunetaLocal')).toBe(epoca > 1)
  expect(gl.includes('guijarros(EMPEDRADO')).toBe(epoca === 1)
  expect(gl).toContain('smoothstep(1.18, 1.9, vUv.y)')
})
