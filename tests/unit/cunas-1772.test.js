import { test, expect, vi } from 'vitest'
import { limpiarCeldas, limpiarSueloCunas } from '../../src/manzanas/suelo-cunas.js'
import { depurarCunas1772, esCuna1772 } from '../../src/manzanas/cunas-1772.js'
import { esManzanaResidual } from '../../tools/manzanas-1772-lib.mjs'
import { suprimirArbolesDeHitos } from '../../src/hitos/suprimir-arboles.js'
import { enPieEn } from '../../src/vida.js'
import { choca, rejillaDeCasas } from '../../src/a-pie.js'

// Una esquina de unos 52 m² a medio metro por píxel, con el lindero mellado.
const cuna = [[0, 0], [3, 0], [9, 7], [8, 8], [20, 18], [0, 18]]
const entera = [[0, 0], [12, 0], [12, 18], [0, 18]]
const metro = .5

test('solo se descartan cuñas pequeñas con los cuatro lados libres', () => {
  expect(esCuna1772(cuna, 7, metro)).toBe(true)
  expect(esCuna1772(cuna.toReversed(), 7, metro)).toBe(true)
  expect(esCuna1772(cuna, 7, 1)).toBe(false)
  expect(esCuna1772(entera, 7, metro)).toBe(false)
  for (let lados = 0; lados < 7; lados++) expect(esCuna1772(cuna, lados, metro)).toBe(false)
  // Exactamente 180 m² y exactamente tres cuartos del rectángulo se conservan.
  expect(esCuna1772([[0,0],[20,0],[0,18]], 7, 1)).toBe(false)
  expect(esCuna1772([[0,0],[10,0],[5,10],[0,10]], 7, 1)).toBe(false)
})

test('la generación retira la manzana inferida con su patio y protege las referencias y los solares de hitos', () => {
  const casa = { huella: cuna, marco: [0,0,1,0,20,18,7,5] }
  const m = { id: 'V1772-00000-00000-0-0', casas: [casa], arboles: [{x:4,y:5}] }
  expect(esManzanaResidual(m, metro)).toBe(true)
  expect(esManzanaResidual({...m, id:'U1772-0093'}, metro)).toBe(false)
  expect(esManzanaResidual({...m, solaresDeHitos:[entera]}, metro)).toBe(false)
  expect(esManzanaResidual({...m, casas:[casa,casa]}, metro)).toBe(false)
  expect(esManzanaResidual({...m, casas:[]}, metro)).toBe(false)
})

function paquete(nace = 1) {
  // El paquete de prueba conserva la semilla y el origen del marco de Las Gradillas.
  const otra = entera.map(([x,y]) => [x+30,y])
  const puntos = [...cuna, ...otra].map(([x,y]) => [9048+x,6970+y])
  return {
    vertices: Float32Array.from(puntos.flat()),
    techos: Uint32Array.from([0,cuna.length,1,53133, cuna.length,otra.length,1,31]),
    vida: Uint32Array.from([nace, 1]),
    marcos: Float32Array.from([1,9078,6970,1,0,12,18,7,5,0,0, 0,9048,6970,1,0,20,18,7,5,0,0]),
  }
}

test('el paquete publicado pierde el volumen y el obstáculo en las seis épocas, sin mutar ni renumerar', () => {
  const original = paquete()
  const { datos, patios } = depurarCunas1772(original, metro)
  expect(datos.techos).toBe(original.techos)
  expect([...original.vida]).toEqual([1,1])
  expect(patios).toHaveLength(1)
  for (let e=1; e<=6; e++) {
    const rejilla = rejillaDeCasas(datos, e, (x,z) => ({x:(x-9048)*metro, z:(z-6970)*metro}))
    expect(enPieEn(datos.vida[0], e)).toBe(false)
    expect(choca(rejilla, 2, 6)).toBe(false)
    expect(choca(rejilla, 17, 6)).toBe(true)
  }
  expect(depurarCunas1772(datos, metro).datos).toBe(datos)
})

test('se conserva el árbol vecino y la vegetación anterior y posterior a la vigencia de la cuña', () => {
  const { patios } = depurarCunas1772(paquete(1+8*6), metro)
  const bosque = { n:4, x:[9052,9082,9052,9052], y:[6982,6982,6982,6982], nace:[1,1,0,6], muere:[2,2,1,0] }
  const { nace, muere } = suprimirArbolesDeHitos(bosque, patios)
  expect(nace[0]).toBe(muere[0])
  expect([...nace.slice(1)]).toEqual([1,0,6])
  expect([...muere.slice(1)]).toEqual([2,1,0])
})

test('se respetan las viviendas de otras épocas y los paquetes sin marcos o sin cronología', () => {
  for (const original of [paquete(2), paquete(0), {...paquete(),marcos:null}, {...paquete(),vida:null}]) {
    const {datos, patios} = depurarCunas1772(original, metro)
    expect(datos).toBe(original)
    expect(patios).toEqual([])
  }
})

test('el visor no aplica la compatibilidad a una cuña nueva con la misma forma', () => {
  const otra = paquete()
  otra.marcos[12] = 0
  expect(depurarCunas1772(otra, metro).datos).toBe(otra)
  otra.marcos[12] = 9048
  otra.techos[3] = 42
  expect(depurarCunas1772(otra, metro).datos).toBe(otra)
})

test('la mancha del patio se borra solo en las celdas tocadas y en los canales de sus épocas', () => {
  // En el mapa moderno, 1911 y 1936 tienen la cuña pero en 1946 ya desapareció.
  const rgba = new Uint8ClampedArray(4 * 4 * 4).fill(160)
  const triangulo = [[0,0], [4,0], [0,4]]
  limpiarCeldas({data:rgba,width:4,height:4}, triangulo, {nace:1,muere:6}, 4)
  expect(rgba[0]).toBeLessThan(128)
  expect(rgba[1]).toBeLessThan(128)
  expect(rgba[2]).toBe(160)
  expect(rgba[3]).toBe(160)
  expect([...rgba.slice(-4)]).toEqual([160,160,160,160])
})

test('el recorte usa la escala de la imagen descargada y el origen inferior de WebGL', () => {
  const data = new Uint8ClampedArray(2 * 3 * 4).fill(160)
  const ctx = { drawImage:vi.fn(), getImageData:() => ({ data, width:2, height:3 }) }
  const lienzo = { getContext:() => ctx }
  vi.stubGlobal('document', { createElement:() => lienzo })
  try {
    const renderer = { capabilities:{ maxTextureSize:4096 }, copyTextureToTexture:vi.fn() }
    const textura = { image:{ width:100, height:50 } }
    const rect = { x:.25, y:.25, z:.75, w:.75 }
    const plano = { ancho:400, alto:200 }
    const patios = [{ nace:1, muere:0, sinArboles:[[[120,60],[124,60],[120,66]]] }]
    limpiarSueloCunas(renderer, textura, rect, plano, patios, 1)
    expect(ctx.drawImage).toHaveBeenCalledWith(textura.image, -10,-5,100,50)
    const [[parte,destino,,posicion]] = renderer.copyTextureToTexture.mock.calls
    expect(destino).toBe(textura)
    expect(posicion).toMatchObject({x:10,y:42})
    expect([...parte.image.data.slice(0,4)]).toEqual([80,80,80,160])
  } finally {
    vi.unstubAllGlobals()
  }
})

test('Las Gradillas se limpia donde Three subió el campo colonial al limitarlo a 2048 px', () => {
  const ctx = {
    drawImage:vi.fn(),
    getImageData:(_x, _y, width, height) => ({
      width, height, data:new Uint8ClampedArray(4 * width * height).fill(160),
    }),
  }
  const lienzo = { getContext:() => ctx }
  vi.stubGlobal('document', { createElement:() => lienzo })
  try {
    const renderer = { capabilities:{ maxTextureSize:2048 }, copyTextureToTexture:vi.fn() }
    const textura = { image:{ width:2249, height:1569 } }
    const plano = { ancho:8993, alto:6273 }
    // Triángulo en el campo colonial, relativo al extremo superior izquierdo del recorte.
    const patios = [{ nace:1, muere:3, sinArboles:[[[3820,3791],[3827,3774],[3840,3794]]] }]
    limpiarSueloCunas(renderer, textura, { x:0, y:0, z:1, w:1 }, plano, patios, 1)
    const [[parte,,,posicion]] = renderer.copyTextureToTexture.mock.calls
    expect(posicion).toMatchObject({x:869,y:564})
    expect(parte.image).toMatchObject({width:6,height:5})
    // Three redondea hacia abajo el alto a 1428. Conservar el mismo muestreo en el recorte.
    expect(ctx.drawImage).toHaveBeenCalledWith(textura.image, -869,-859,2048,1428)
    const { data } = parte.image
    expect([...data.slice(0,4)]).toEqual([160,160,160,160])
    expect([...data.slice(-4)]).toEqual([80,80,160,160])
  } finally {
    vi.unstubAllGlobals()
  }
})
