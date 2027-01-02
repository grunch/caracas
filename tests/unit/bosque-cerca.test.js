import { describe, test, expect, vi } from 'vitest'
import { Group, Matrix4, PerspectiveCamera, InstancedMesh, InstancedBufferAttribute, BoxGeometry, ShaderMaterial } from 'three'
import { ampliarBosque } from '../../src/graficos/vegetacion.js'
import * as bosqueCerca from '../../src/graficos/bosque-cerca.js'
import { crearArboles } from '../../src/arboles.js'
import { atlasDeVisita } from '../../src/graficos/atlas-visita.js'

/** Espera el módulo y las hojas mirando, como hace el visor: cada aviso pide otro cuadro. */
const esperarHojas = (b) => vi.waitFor(() => { b.mirar(); expect(b.de('follaje')).toBeDefined() }, { timeout: 4000 })
const dibujado = (b) => b.de('follaje').onBeforeRender({ getRenderTarget: () => ({ samples: 4 }) })
/** Lo mismo, y el renderizador ya dibujó un cuadro con ellas. */
const llego = async (b) => { await esperarHojas(b); dibujado(b) }
const { alcanceDeFollaje, crearBosqueCerca, FOLLAJE, ramaje } = bosqueCerca

/** Como lo monta ampliarBosque, sin esperar la descarga. */
async function conRamaje(grupo, liviano) {
  const antes = grupo.actualizar
  const cerca = crearBosqueCerca({ grupo, original: grupo.material, liviano, alcance: liviano ? 40 : 96, conFollaje: false })
  grupo.actualizar = (op) => { const cuenta = antes(op); cerca.actualizar(op); return cuenta }
}

test('ramas y grupos de hojas están dentro del radio autorizado',()=>{
  const g=ramaje(), p=g.attributes.position
  for(let i=0;i<p.count;i++) expect(Math.hypot(p.getX(i),p.getZ(i))).toBeLessThanOrEqual(1)
  expect(new Set(g.attributes.aParte.array).size).toBeGreaterThan(2)
  expect(g.attributes.normal.count).toBe(p.count)
})

test('el detalle añade copas con volumen, ramas y hojas inclinadas sin otra malla por árbol', () => {
  const g = ramaje()
  const { position, normal, aParte } = g.attributes
  expect(new Set(aParte.array)).toEqual(new Set([0, 1, 2, 3]))
  expect(g.index.count / 3).toBeLessThanOrEqual(800)
  const alturas = new Set()
  for (let i = 0; i < position.count; i++) {
    expect(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i))).toBeCloseTo(1)
    if (aParte.getX(i) === 2) alturas.add(position.getY(i).toFixed(1))
  }
  expect(alturas.size).toBeGreaterThan(10)
  expect(ramaje().attributes.position.array).toEqual(position.array)
})

test('solo se amplían los árboles cercanos y se respeta la vida corregida tras llegar 1946',async()=>{
  const grupo=new Group(), cerca=new InstancedMesh(new BoxGeometry(),new ShaderMaterial(),2)
  const a=new InstancedBufferAttribute(Float32Array.of(1,6,3,0,2,6,8,1),4)
  cerca.geometry.setAttribute('aArbol',a)
  cerca.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-8))
  cerca.setMatrixAt(1,new Matrix4().makeTranslation(0,0,-800))
  grupo.material=cerca.material
  grupo.userData.grupos=[{cerca,caja:{x0:-1,x1:1,z0:-801,z1:-7}}]
  grupo.actualizar=()=>42
  const camara=new PerspectiveCamera(), opciones={camara,altoPx:800,color:1}
  await conRamaje(grupo,false)
  expect(grupo.actualizar(opciones)).toBe(42)
  const m=grupo.children.at(-1)
  cerca.setMatrixAt(1,new Matrix4().makeTranslation(0,0,6))
  grupo.actualizar(opciones)
  expect(m.count).toBe(1)
  expect(m.castShadow).toBe(false)
  a.setY(0,5)
  grupo.actualizar(opciones)
  expect(m.geometry.attributes.aArbol.getY(0)).toBe(5)
  grupo.actualizar({...opciones,color:0})
  expect(m.visible).toBe(false)
  cerca.visible=false
  grupo.actualizar(opciones)
  expect(m.visible).toBe(false)
})

test('los árboles retirados liberan el cupo de ramaje al llegar la ola a su pie',async()=>{
  const grupo=new Group(), cerca=new InstancedMesh(new BoxGeometry(),new ShaderMaterial(),41)
  const a=new InstancedBufferAttribute(new Float32Array(41*4),4)
  cerca.geometry.setAttribute('aArbol',a)
  for(let i=0;i<41;i++){
    cerca.setMatrixAt(i,new Matrix4().makeTranslation(0,0,-8-i*.2))
    a.setXYZW(i,1,i===0?6:0,i,1)
  }
  grupo.material=cerca.material
  const ola={value:0}
  grupo.material.uniforms={uEpocaDe:{value:5},uEpocaA:{value:6},uAnchoOla:{value:4},uOlaEpoca:ola}
  grupo.userData.grupos=[{cerca,caja:{x0:-1,x1:1,z0:-17,z1:-7}}]
  grupo.actualizar=()=>41
  await conRamaje(grupo,true)
  const m=grupo.children.at(-1)
  const opciones={camara:new PerspectiveCamera(),altoPx:800,color:1,epocas:[5,6]}
  for(const frente of [7,11,13]) {
    ola.value=frente
    grupo.actualizar(opciones)
    expect(m.count).toBe(m.instanceMatrix.count)
    const primerVivo=frente<12?0:1
    expect(m.geometry.attributes.aArbol.getZ(0)).toBe(primerVivo)
    expect(m.geometry.attributes.aArbol.getZ(m.count-1)).toBe(m.count-1+primerVivo)
  }
})

describe('el follaje de los árboles que se tienen al lado', () => {
  test('todos los árboles que encogen sus masas caben en la malla de hojas', () => {
    for (const copa of [FOLLAJE.cerca, FOLLAJE.media]) {
      expect(alcanceDeFollaje([3, 10, 39], copa)).toEqual({ entero: copa.entero, alcance: copa.alcance })
      const muchos = Array.from({ length: 400 }, (_, i) => 5 + i * 0.25)
      const { entero, alcance } = alcanceDeFollaje(muchos, copa)
      expect(muchos.filter((d) => d < alcance)).toHaveLength(copa.limite)
      expect(entero).toBeLessThan(alcance)
    }
  })

  function bosque(distancias, opciones, acabado) {
    const n = distancias.length
    const grupo = crearArboles({ datos: { n: 0, radio: [], nace: [] }, U: {} })
    const cerca = new InstancedMesh(new BoxGeometry(), grupo.material, n)
    const a = new InstancedBufferAttribute(new Float32Array(n * 4), 4)
    cerca.geometry.setAttribute('aArbol', a)
    distancias.forEach((d, i) => { cerca.setMatrixAt(i, new Matrix4().makeTranslation(0, 0, -d)); a.setXYZW(i, 1, 0, i, 0) })
    grupo.userData.grupos = [{ cerca, caja: { x0: -1, x1: 1, z0: -Math.max(...distancias), z1: -Math.min(...distancias), y0: 0, y1: 3 } }]
    grupo.actualizar = () => n
    grupo.material.uniforms.uEpocaA = undefined
    const avisos = []
    ampliarBosque(grupo, false, acabado, opciones)
    const mirar = (mas) => grupo.actualizar({ camara: new PerspectiveCamera(), altoPx: 800, color: 1, pedirCuadro: () => avisos.push(1), ...mas })
    return { grupo, mirar, avisos, alcance: () => grupo.material.uniforms.uAlcanceCerca.value.toArray(), de: (nombre) => grupo.getObjectByName(nombre) }
  }

  test('se pide una sola vez, cuando hay un árbol cerca, y las hojas reemplazan al ramaje en los más próximos', async () => {
    let pedidos = 0
    const pedir = async () => { pedidos++; return bosqueCerca }
    const lejos = bosque([160, 170], { pedir })
    lejos.mirar()
    expect(pedidos).toBe(0)
    const b = bosque([8, 30, 60], { pedir })
    b.mirar(); b.mirar()
    await llego(b)
    expect(pedidos).toBe(1)
    expect(b.avisos).toHaveLength(2) // uno al llegar las ramas y otro con las hojas: con la cámara quieta nadie más pide el cuadro
    b.mirar()
    expect(b.de('follaje').count).toBe(2)
    expect(b.de('follaje').visible).toBe(true)
    expect(b.de('follaje-medio').count).toBe(1) // el de 60 m, con la mitad de los gajos
    expect(b.de('ramaje').visible).toBe(false)
    expect(b.alcance()).toEqual([FOLLAJE.media.entero, FOLLAJE.media.alcance])
    b.mirar({ color: 0.6 }) // al pasar a tinta las hojas se recogen de a poco: siguen mientras queda color
    expect(b.de('follaje').visible).toBe(true)
    expect(b.de('ramaje').visible).toBe(false)
    b.mirar({ color: 0.3 })
    expect(b.de('follaje').visible).toBe(false)
    expect(b.alcance()).toEqual([0, 0])
  })

  test('mientras la ciudad se levanta no hay hojas: el suelo del shader todavía no es el del terreno', async () => {
    const b = bosque([8], { pedir: async () => bosqueCerca })
    b.grupo.material.uniforms.uOla = { value: 50 }
    b.grupo.material.uniforms.uAnchoOla = { value: 200 }
    b.mirar()
    await llego(b)
    b.mirar()
    expect(b.alcance()).toEqual([0, 0])
    b.grupo.material.uniforms.uOla.value = 1e5
    b.mirar()
    expect(b.de('follaje').count).toBe(1)
  })

  test('cada rama se recoge hacia su propio eje: al quitar el ramaje no hay salto', async () => {
    const b = bosque([30], { pedir: async () => bosqueCerca })
    b.mirar()
    await llego(b)
    expect(b.de('ramaje').material.defines).toHaveProperty('RAMAJE')
    const { position: p, aRama, aParte } = ramaje().attributes
    for (let i = 0; i < p.count; i++) {
      const alEje = Math.hypot(p.getX(i) - aRama.getX(i), p.getY(i) - aRama.getY(i), p.getZ(i) - aRama.getZ(i))
      expect(alEje).toBeLessThan(aParte.getX(i) === 1 ? 0.0361 : 0.75)
    }
  })

  test('sin árboles a tiro el shader no calcula ninguna cercanía', async () => {
    const b = bosque([8], { pedir: async () => bosqueCerca })
    b.mirar()
    await llego(b)
    b.mirar()
    expect(b.alcance()).toEqual([FOLLAJE.media.entero, FOLLAJE.media.alcance])
    const lejos = new PerspectiveCamera()
    lejos.position.z = 130
    lejos.updateMatrixWorld()
    b.mirar({ camara: lejos })
    expect(b.alcance()).toEqual([0, 0])
  })

  test('los dos bosques comparten la lámina y la malla de las hojas', async () => {
    const [uno, otro] = [bosque([8], { pedir: async () => bosqueCerca }), bosque([9], { pedir: async () => bosqueCerca })]
    uno.mirar(); otro.mirar()
    await llego(uno); await llego(otro)
    const [a, c] = [uno.de('follaje'), otro.de('follaje')]
    expect(a.material.uniforms.tHojas.value).toBe(c.material.uniforms.tHojas.value)
    expect(a.geometry.attributes.position).toBe(c.geometry.attributes.position)
    expect(a.geometry.attributes.aArbol).not.toBe(c.geometry.attributes.aArbol)
  })

  test('si las hojas no se pueden armar, quedan las ramas y no se insiste', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const b = bosque([8], { pedir: async () => ({ crearBosqueCerca: (op) => crearBosqueCerca({ ...op, original: { uniforms: {}, vertexShader: 'void main() {}', fragmentShader: '' } }) }) })
    await vi.waitFor(() => { b.mirar(); expect(aviso).toHaveBeenCalled() }, { timeout: 4000 })
    b.mirar(); b.mirar()
    expect(b.de('ramaje').count).toBe(1)
    expect(b.de('follaje')).toBeUndefined()
    expect(b.alcance()).toEqual([0, 0])
    expect(aviso).toHaveBeenCalledOnce()
    aviso.mockRestore()
  })

  test('las hojas reciben el mismo acabado que la copa y el tronco, sin leer el atlas en cada lámina', async () => {
    const atlas = atlasDeVisita(true, () => {})
    const b = bosque([8], { pedir: async () => bosqueCerca }, atlas.bosque)
    await llego(b)
    const { material } = b.grupo
    for (const nombre of ['ramaje', 'follaje', 'follaje-medio']) {
      const m = b.de(nombre).material
      expect(m.fragmentShader).toMatch(/vec3 verde\s*=[\s\S]*if \(vParte < 3\.5\) enColor\s*=\s*detalleVisita[\s\S]*gl_FragColor/)
      expect(m.uniforms.uAtlasVisita).toBe(material.uniforms.uAtlasVisita)
      expect(m.uniforms.uSol).toBe(material.uniforms.uSol)
      expect(m.fragmentShader.match(/uniform sampler2D uAtlasVisita/g)).toHaveLength(1)
    }
  })

  test('desde lo alto no se pide nada aunque el ojo esté dentro de la caja de la baldosa, que mide 2 km', async () => {
    let pedidos = 0
    const b = bosque([8, 30], { pedir: async () => { pedidos++; return bosqueCerca } })
    b.grupo.userData.grupos[0].caja.y1 = 400
    const alto = new PerspectiveCamera()
    alto.position.set(0, 200, 0)
    alto.updateMatrixWorld()
    b.mirar({ camara: alto })
    expect(pedidos).toBe(0)
    b.mirar({ camara: alto, alturaEn: () => 190 }) // sobre una loma, a 10 m del suelo
    expect(pedidos).toBe(1)
  })

  test('con «Bajo» elegido a mano quedan las ramas; las hojas ni se arman hasta que se sube', async () => {
    const b = bosque([8, 30], { pedir: async () => bosqueCerca })
    await vi.waitFor(() => { b.mirar({ hojas: false }); expect(b.de('ramaje')).toBeDefined() }, { timeout: 4000 })
    await new Promise((r) => setTimeout(r, 50))
    b.mirar({ hojas: false })
    expect(b.de('follaje')).toBeUndefined()
    expect(b.de('ramaje').count).toBe(2)
    await llego(b)
    b.mirar()
    expect(b.de('follaje').count).toBe(2)
    b.mirar({ hojas: false })
    expect(b.de('follaje').visible).toBe(false)
    expect(b.alcance()).toEqual([0, 0])
    expect(b.de('ramaje').count).toBe(2)
  })

  test('el programa de las hojas se compila en cuanto llegan, aunque para entonces no haya ninguna que dibujar', async () => {
    const b = bosque([60], { pedir: async () => bosqueCerca }), lejos = new PerspectiveCamera()
    await esperarHojas(b)
    lejos.position.z = 75
    lejos.updateMatrixWorld()
    b.mirar({ camara: lejos })
    expect(b.de('follaje')).toMatchObject({ visible: true, count: 0 })
    expect(b.de('follaje-medio').visible).toBe(false)
    dibujado(b)
    b.mirar({ camara: lejos })
    expect(b.de('follaje').visible).toBe(false)
  })

  test('si la descarga falla queda la copa de siempre, sin encoger, y más tarde se vuelve a pedir', async () => {
    vi.useFakeTimers()
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let red = false
    const pedir = vi.fn(async () => { if (!red) throw new Error('sin red'); return bosqueCerca })
    const b = bosque([8], { pedir })
    b.mirar()
    await vi.advanceTimersByTimeAsync(5000)
    b.mirar()
    expect(b.de('follaje')).toBeUndefined()
    expect(b.de('ramaje')).toBeUndefined()
    expect(b.alcance()).toEqual([0, 0])
    expect(pedir).toHaveBeenCalledOnce()
    expect(aviso).toHaveBeenCalledOnce()
    red = true
    await vi.advanceTimersByTimeAsync(15000)
    b.mirar()
    await vi.advanceTimersByTimeAsync(0)
    expect(pedir).toHaveBeenCalledTimes(2)
    expect(b.de('ramaje')).toBeDefined()
    aviso.mockRestore()
    vi.useRealTimers()
  })
})
