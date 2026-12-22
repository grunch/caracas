import { expect, test } from 'vitest'
import { HITOS, construirHitos } from '../../src/hitos.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { crearCoords } from '../../src/coords.js'
import { MARCAS_SEDES } from '../../src/sedes-datos.js'
import { FICHAS_SEDES } from '../../src/sedes-fichas.js'

test('La Torre conserva la esquina genérica hasta 1889 y distingue las dos fachadas posteriores', () => {
  const ids = ['casa-escofet', 'hotel-madrid']
  const edificios = ids.map(id => HITOS.find(h => h.id === id))
  expect(edificios.every(Boolean)).toBe(true)
  expect(edificios.map(h => [h.nace, h.muere, h.partes[0].cuerpos[0].pisos])).toEqual([[4,5,2],[5,0,4]])
  expect(edificios[0].planta[0]).toHaveLength(5)
  expect(edificios[1].planta[0].length).toBeGreaterThan(5)
  for (const h of edificios) {
    const marca = MARCAS_SEDES.find(m => m.hito === h.id)
    expect(puntoEnPoligono([marca.x, marca.y], h.planta[0])).toBe(true)
    expect(FICHAS_SEDES[h.id].textos[0][0]).toBe(h.nace)
    expect(h.planta[0].every(([x,y]) => x >= 9094 && y < 6760)).toBe(true)
  }
})

test('ambas fachadas caben en el presupuesto de la esquina', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
  for (const [id, maximo] of [['casa-escofet', 171], ['hotel-madrid', 509]]) {
    const edificio = HITOS.find(h => h.id === id)
    expect(construirHitos([edificio], coords).indices.length / 3).toBeLessThanOrEqual(maximo)
  }
})

test('el Hotel Madrid tiene balcones en dos pisos y el nivel superior cerrado; la casa Escofet, en su único alto', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
  const cuerpo = id => HITOS.find(h => h.id === id).partes[0].cuerpos[0]
  expect([cuerpo('hotel-madrid').balcones, cuerpo('casa-escofet').balcones]).toEqual([2, 1])
  const conBalcones = balcones => {
    const h = HITOS.find(x => x.id === 'hotel-madrid')
    const cuerpos = [{ ...cuerpo('hotel-madrid'), balcones }]
    return construirHitos([{ ...h, partes: [{ ...h.partes[0], cuerpos }] }], coords).indices.length / 3
  }
  // sin el dato, balcón en todos los altos, como en los demás edificios de este estilo
  expect(conBalcones(2)).toBeLessThan(conBalcones(undefined))
  expect(conBalcones(3)).toBe(conBalcones(undefined))
})

import { MAT } from '../../src/hitos/lienzo.js'
test('se distinguen arcos, ventanas y antepechos sin agregar caras a la esquina',()=>{
  const coords=crearCoords({ancho:18600,alto:14800,metro:.5,plaza:[8968.2,6839]})
  for(const id of ['casa-escofet','hotel-madrid']){
    const {hitos,uvs}=construirHitos([HITOS.find(h=>h.id===id)],coords)
    const zonas=new Set()
    for(let i=0;i<hitos.length/4;i++)if(hitos[i*4+2]===MAT.VANO){
      const [u,v]=uvs.slice(i*2,i*2+2)
      expect(u).toBeGreaterThanOrEqual(-.001)
      expect(u).toBeLessThanOrEqual(1.001)
      zonas.add(v<0?'balcon':v<1.5?'ventana':'arco')
    }
    expect(zonas).toEqual(new Set(['arco','ventana','balcon']))
  }
})
