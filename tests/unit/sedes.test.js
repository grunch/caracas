import { expect, it } from 'vitest'
import { sedes } from '../../src/hitos/datos/sedes.js'
import { HITOS, construirHitos } from '../../src/hitos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS_SEDES } from '../../src/sedes-fichas.js'
import { crearCoords } from '../../src/coords.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { cruzaPoligono } from '../../tools/trenes-rutas-lib.mjs'

const coords = crearCoords({ ancho: 18600, alto: 14800, plaza: [8968, 6839], metro: 0.5 })
const cortes = [6,6,5,5,6,4,5,4,3,6,6,6,5,5,5,6]
it('las dieciséis sedes tienen vida, geometría, nombre y límites por corte', () => {
  expect(sedes).toHaveLength(16)
  expect(sedes.find(h=>h.id==="club-venezuela").partes[0].cuerpos[0].ejes[2]).toBe(7)
  expect(MARCAS.find(m=>m.id==='primera-piedra-el-conde')).toMatchObject({nace:5,muere:6})
  for (const [i,h] of sedes.entries()) {
    expect(HITOS).toContain(h)
    expect(MARCAS.find(m=>m.hito===h.id).nombres[0][0]).toBe(cortes[i])
    expect(FICHAS_SEDES[h.id].dudas).toBeTruthy()
    const { vidas } = construirHitos([h],coords)
    for(let e=1;e<=6;e++) {
      expect(vidas.some((n,j)=>!(j%2)&&n<=e&&(!vidas[j+1]||vidas[j+1]>e))).toBe(e>=cortes[i])
    }
  }
})

const lados = p => p.map((a,i)=>[a,p[(i+1)%p.length]])
it('ningún volumen invade la planta de otro hito contemporáneo', () => {
  const plantas = hitosConPlanta()
  for(const h of sedes) for(const k of plantas) {
    if(k.id===h.id || (k.muere && k.muere<=h.nace)) continue
    for(const p of h.planta) for(const q of k.planta) {
      if(q.every(([x])=>x<h.x-320)||q.every(([x])=>x>h.x+320)) continue
      if(q.every(([,y])=>y<h.y-320)||q.every(([,y])=>y>h.y+320)) continue
      expect(lados(p).some(([a,b])=>cruzaPoligono(a,b,q)) ||
        lados(q).some(([a,b])=>cruzaPoligono(a,b,p)), h.id+' / '+k.id).toBe(false)
    }
  }
})

it('limita las dos mallas y conserva cada silueta al alejarse', () => {
  let cerca=0, lejos=0
  for(const h of sedes) {
    const completo=construirHitos([h],coords).indices.length/3
    const reducido=construirHitos([h],coords,{nivel:'lejos'}).indices.length/3
    expect(reducido).toBeGreaterThan(0)
    expect(reducido).toBeLessThan(completo)
    cerca+=completo
    lejos+=reducido
  }
  expect(cerca).toBeLessThanOrEqual(7731)
  expect(lejos).toBeLessThanOrEqual(712)
})

it('ambos pasos y sus accesos quedan abiertos entre plantas contemporáneas', () => {
  const plantas=hitosConPlanta()
  for(const [i,d] of [[5,36],[6,45]]) {
    const h=sedes[i], [u,v]=h.eje
    const punto=(a,b)=>[h.x+2*(a*u-b*v),h.y+2*(a*v+b*u)]
    for(const k of plantas) {
      if(k.muere && k.muere<=h.nace) continue
      for(const a of [-1,0,1]) {
        expect(k.planta.some(pol=>cruzaPoligono(punto(a,-d),punto(a,d),pol)),k.id).toBe(false)
      }
    }
  }
})

it('el buscador mueve el liceo, conserva los alias y distingue los cambios de uso', async () => {
  const { lugaresDe }=await import('../../src/buscador/lugares.js')
  const { indexarEsquinas,resolver }=await import('../../src/buscador.js')
  const { HITOS_LIVIANOS }=await import('../../src/hitos/livianos.js')
  const indice=indexarEsquinas([],{plaza:[8968,6839],metro:.5,lugares:lugaresDe(HITOS_LIVIANOS)})
  const sitio=(nombre,epoca)=>resolver(indice,nombre,{epoca}).lugar
  expect(sitio('Liceo Andrés Bello',5).id).toBe('san-lazaro')
  expect(sitio('Liceo Andrés Bello',6).id).toBe('liceo-mexico')
  expect(sitio('Club Venezuela',3).nombre).toMatch(/Mijares/)
  expect(sitio('Princesa',6).nombre).toBe('Cine Rialto')
  expect(sitio('Teatro Coliseo',5).nombre).toBe('Teatro Pimentel')
  expect(sitio('Hospital Municipal de Niños',5).nombre).toBe('Hospital de Pirineos')
})

it('fuera de las etapas en pie, el buscador responde con el nombre escrito (#704)', async () => {
  const { lugaresDe }=await import('../../src/buscador/lugares.js')
  const { indexarEsquinas,resolver }=await import('../../src/buscador.js')
  const { HITOS_LIVIANOS }=await import('../../src/hitos/livianos.js')
  const indice=indexarEsquinas([],{plaza:[8968,6839],metro:.5,lugares:lugaresDe(HITOS_LIVIANOS)})
  const sitio=(nombre,epoca)=>resolver(indice,nombre,{epoca}).lugar
  // en 1911 no existe ninguna de las dos etapas, y sin época no hay cuál elegir: manda lo escrito
  for(const epoca of [null,4]) {
    expect(sitio('Teatro Coliseo',epoca)).toMatchObject({nombre:'Teatro Coliseo',nace:6})
    expect(sitio('Teatro Pimentel',epoca)).toMatchObject({nombre:'Teatro Pimentel',nace:5})
  }
  // con una etapa en pie gana ella, se escriba el nombre que se escriba
  for(const nombre of ['Teatro Coliseo','Teatro Pimentel']) {
    expect(sitio(nombre,5).nombre).toBe('Teatro Pimentel')
    expect(sitio(nombre,6).nombre).toBe('Teatro Coliseo')
  }
})

it('retira la huella escolar anacrónica sin anticipar el edificio', async () => {
  const { zonasDeSupresion } = await import('../../src/hitos/suprimir.js')
  const antes = zonasDeSupresion([sedes[1]]).filter(z => z.desde < 6)
  expect(antes).toHaveLength(1)
  expect(antes[0]).toMatchObject({desde:5, hasta:6})
  expect(sedes[1].nace).toBe(6)
})

it('el nombre adoptado en 1943 se reserva al corte de 1946', () => {
  expect(MARCAS.find(m=>m.id==='hospital-pirineos').nombres.map(e=>e[1]))
    .toEqual(['Hospital de Pirineos','Hospital J. M. de los Ríos'])
})

it('deja un margen desde el eje de las calles del DCN hasta los cines', () => {
  // El signo expresa la acera. Distancia perpendicular de TODOS los vértices.
  for (const [n,x,y,dx,dy,signo] of [
    [702,10171,6945,-.19,1,1], [702,10171,6945,1,.19,-1],
    [704,9475,7600,260,57,-1], [705,10035,8917,153,32,-1],
    [706,10468,8406,162,32,1],
  ]) {
    for (const [u,v] of sedes[n-691].planta.flat()) {
      const metros = signo * (dx*(v-y) - dy*(u-x)) * .5 / Math.hypot(dx,dy)
      expect(metros, '#'+n).toBeGreaterThanOrEqual(5)
    }
  }
})

it('el frente del Rialto y las letras del Pimentel cambian sin duplicar el solar', () => {
  for (const id of ['cine-rialto','teatro-pimentel']) {
    const {vidas}=construirHitos([sedes.find(h=>h.id===id)],coords)
    const etapas=new Set()
    for(let i=0;i<vidas.length;i+=2) etapas.add(vidas[i]+','+vidas[i+1])
    expect(etapas.has('5,6')).toBe(true)
    expect(etapas.has('6,0')).toBe(true)
  }
})
