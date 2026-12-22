import { expect, test } from 'vitest'
import { PAVIMENTOS, instalarPavimentos, coordenadasDeTramo } from '../../src/graficos/pavimentos.js'
import { crearMaterialCiudad } from '../../src/material.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { caminos1889 } from '../../src/hitos/datos/caminos-1889.js'
import { caminos1843 } from '../../src/hitos/datos/caminos-1843.js'
import { MAT } from '../../src/hitos/lienzo.js'
import { ShaderLib } from 'three'

test('el catálogo usa el núcleo del plano y empalma sin prolongar el último tramo', () => {
  for(const tramo of PAVIMENTOS) {
    expect(tramo.fuente).toBeTruthy()
    expect(tramo.ancho).toBe(4)
    const [x,z]=tramo.a
    expect(coordenadasDeTramo(tramo,[x,z])).toEqual([0,0])
    const medio=tramo.b.map((v,i)=>(v+tramo.a[i])/2)
    expect(coordenadasDeTramo(tramo,medio)[1]).toBeCloseTo(0)
    expect(coordenadasDeTramo(tramo,tramo.b.map((v,i)=>2*v-tramo.a[i]))).toBeNull()
  }
  for (const camino of [caminos1843,caminos1889]) {
    expect(camino.transitable).toBe(true)
    expect(camino.partes[0].mat).toBe(MAT.CAMINO)
    expect(MAT.CAMINO).toBeGreaterThan(MAT.SILLAR)
  }
})
test('los efectos de calzada y plaza se aplican sin duplicar superficies ni añadir texturas', () => {
  const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  const hitos=crearMaterialHitos({U:ciudad.U})
  const anterior=hitos.fragmentShader
  const entorno=instalarPavimentos(ciudad)
  entorno.hitos(hitos)
  const s={...ShaderLib.lambert,uniforms:{}}
  ciudad.material.onBeforeCompile(s)
  expect(s.fragmentShader).toContain('firmeDeCalle')
  expect(hitos.fragmentShader).toContain('tierraPisada')
  expect(hitos.fragmentShader.match(/sampler/g)).toEqual(anterior.match(/sampler/g))
})
