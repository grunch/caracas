import { test,expect } from 'vitest'
import { ShaderLib } from 'three'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearCielo } from '../../src/cielo.js'
import { FRAGMENTO_ACABADO } from '../../src/shader/acabado.js'
import { instalarLuz, gradacion } from '../../src/graficos/iluminacion.js'

test('la casa colonial comparte la luz y el cielo lee la dirección del sol de la ciudad',()=>{
 const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 const cielo=crearCielo({U:ciudad.U})
 const s={...ShaderLib.lambert,uniforms:{}}
 instalarLuz(ciudad,cielo)
 ciudad.material.onBeforeCompile(s)
 expect(s.fragmentShader).not.toMatch(/conSol\s*=\s*iluminarManzana/)
 expect(s.fragmentShader).toContain('reflectedLight.directDiffuse')
 expect(cielo.malla.material.uniforms.uSol).toBe(ciudad.U.uSol)
})
test('la corrección tonal sólo se aplica una vez y antes del grano',()=>{
 const s=gradacion(FRAGMENTO_ACABADO)
 expect(s.match(/vec3 rebote/g)).toHaveLength(1)
 expect(s.indexOf('vec3 rebote')).toBeGreaterThan(s.indexOf('if (uColor > 0.0 && hayAlgo > 0.5)'))
 expect(s.indexOf('vec3 rebote')).toBeLessThan(s.indexOf('float fibra'))
 expect(s).toContain('float lejania')
})
