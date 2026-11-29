import {describe,it,expect} from 'vitest'
import {plazasDeReferencia,aperturasComoRecortes,clarosModelados} from '../../tools/plazas-manzanas.mjs'

const cuadro=(x,y,l=100)=>[[x,y],[x+l,y],[x+l,y+l],[x,y+l]]

describe('las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; #245)',()=>{
 it('de la referencia solo cuentan las unidades plaza aprobadas',()=>{
  // Arrange: una plaza aprobada, una pendiente y una huerta
  const referencia={unidades:[
   {id:'U1843-0249',ocupacion:'plaza',estado:'aprobada',poligono:cuadro(0,0)},
   {id:'U1843-0232',ocupacion:'plaza',estado:'pendiente',poligono:cuadro(200,0)},
   {id:'U1843-0001',ocupacion:'huerta',estado:'aprobada',poligono:cuadro(400,0)},
  ]}
  // Act
  const plazas=plazasDeReferencia(referencia)
  // Assert
  expect(plazas).toEqual([{id:'U1843-0249',poligono:cuadro(0,0)}])
 })

 it('una referencia sin unidades no da plazas',()=>{
  expect(plazasDeReferencia({})).toEqual([])
 })

 it('las aperturas toman la forma de los recortes, con la plaza como quien abre',()=>{
  // Arrange
  const aperturas=[{manzana:'U1772-0052',plaza:'U1843-0249',poligono:cuadro(0,0),areaM2:3716}]
  // Act
  const recortes=aperturasComoRecortes(aperturas)
  // Assert: aplicarAjustes y casaEnZonas los tratan como cualquier recorte; la plaza no muere nunca
  expect(recortes).toEqual([{manzana:'U1772-0052',hito:'plaza:U1843-0249',poligono:cuadro(0,0),areaM2:3716}])
 })
})

describe('las plazas que ya tienen modelo no abren nada',()=>{
 it('el claro modelado es la planta de la Plaza Mayor',()=>{
  const hitos=[{id:'plaza-bolivar',planta:[cuadro(0,0)]},{id:'san-pablo',planta:[cuadro(300,0)]}]
  expect(clarosModelados(hitos)).toEqual([cuadro(0,0)])
 })
})
