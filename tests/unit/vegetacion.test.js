import { test, expect } from 'vitest'
import { ShaderLib } from 'three'
import { paisaje } from '../../src/graficos/vegetacion.js'
import { crearMaterialCiudad } from '../../src/material.js'


test('el paisaje opera en valleColor antes de la orilla',()=>{
 const {material}=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
 paisaje(material)
 const s={...ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(s)
 expect(s.fragmentShader).toContain('estrato')
})

import { capitolio } from '../../src/hitos/capitolio.js'
import { MAT } from '../../src/hitos/lienzo.js'
test('el fuste y las frondas de los chaguaramos conservan su identidad al agrupar el hito',()=>{
 const tipos=new Set()
 capitolio({geo(g,{mat}){tipos.add(mat);g.dispose()}},{anio:1911,componente:'palmas'})
 expect(tipos.has(MAT.FRONDAS)).toBe(true)
 expect(tipos.has(MAT.ESTIPITE)).toBe(true)
})


import { crearMaterialHitos } from '../../src/hitos/material.js'
import { instalarPavimentos } from '../../src/graficos/pavimentos.js'
test('los anillos se atenúan por la derivada de la fase continua del fuste',()=>{
  const ciudad=crearMaterialCiudad({plano:{ancho:100,alto:100,plaza:[50,50]},metro:1,mapa:null})
  const hitos=crearMaterialHitos({U:ciudad.U})
  instalarPavimentos(ciudad).hitos(hitos)
  expect(hitos.fragmentShader).toContain('smoothstep(.18, .5, fwidth(faseAnillos))')
  expect(hitos.fragmentShader).toContain('fract(faseAnillos)')
})
