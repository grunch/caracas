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
    const dx=tramo.b[0]-x, dz=tramo.b[1]-z, largo=Math.hypot(dx,dz)
    for(const lado of [-1,1]) {
      // Dos píxeles en la normal equivalen a un metro a cada lado del eje.
      const punto=[medio[0]-lado*2*dz/largo, medio[1]+lado*2*dx/largo]
      const [s,t]=coordenadasDeTramo(tramo,punto)
      expect(s).toBeCloseTo(largo/4)
      expect(t).toBeCloseTo(lado)
    }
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

import { sueloDeTorre } from '../../src/graficos/torre-suelo.js'
import { trazarTorre } from '../../src/graficos/torre-trazado.js'
import { crearCoords } from '../../src/coords.js'
test('el borde de losa se apoya en el retiro y baja al cruzar la esquina en ambas direcciones',()=>{
  const traza=trazarTorre(crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]}))
  for(const e of [2,3,4,5,6]){
    const d=sueloDeTorre(traza,e,true)
    const alturas=[]
    for(let i=0;i<d.uvs.length;i+=2)if(d.uvs[i+1]===1)alturas.push(d.posiciones[3*i/2+1])
    expect(Math.max(...alturas)).toBeGreaterThan(.09)
    expect(alturas[0]).toBeLessThan(.05)
    expect(alturas.at(-1)).toBeLessThan(.05)
  }
})

test('las uniones interiores del empedrado no desvanecen el material',()=>{
  const [primero,segundo]=PAVIMENTOS
  expect(primero.b).toEqual(segundo.a)
  expect(primero.extremos).toEqual([true,false])
  expect(segundo.extremos).toEqual([false,true])
})

test('el firme de La Torre usa el cruce y el empalme corregidos en el plano de 1936', async () => {
  const { default: red } = await import('../../tools/geo/referencias/1936-calles.json')
  const lectura = red.centrar.find(c => c.id === 'la-torre-gradillas')
  const [[anterior, cruce], [, gradillas]] = lectura.vertices
  const [[norte, , empalme]] = lectura.empalmes
  const pares = PAVIMENTOS.map(t => [t.a, t.b])
  expect(pares).toContainEqual([norte, empalme])
  expect(pares).toContainEqual([empalme, cruce])
  expect(pares).toContainEqual([cruce, gradillas])
  expect(pares.flat()).not.toContainEqual(anterior)
  expect(pares.flat().filter(p => p[0] === cruce[0] && p[1] === cruce[1])).toHaveLength(4)
})
