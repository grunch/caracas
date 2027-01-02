import { describe, expect, test, vi } from 'vitest'
import { BufferGeometry, Vector3 } from 'three'
import { crearCapaEstatua, nivelPara, RADIOS } from '../../src/estatua/capa.js'
import { crearMaterialEstatua, crearMaterialSombraEstatua } from '../../src/estatua/material.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'
import { plazaBolivar } from '../../src/hitos/datos/plaza-bolivar.js'
import { construirHitos } from '../../src/hitos/construir.js'
import { UNIFORMS_RELIEVE } from '../../src/relieve.js'
import { ESTATUA_LEJOS, MAT, DETALLE_ZONA } from '../../src/hitos/lienzo.js'

const COMUNES = ['uColor', 'uOla', 'uAnchoOla', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca', ...UNIFORMS_RELIEVE]
const uniforms = () => ({ uEstatua: { value: 0 }, ...Object.fromEntries(COMUNES.map((k) => [k, { value: 1 }])) })
const piezas = () => ({ Estatua: new BufferGeometry(), Pedestal: new BufferGeometry() })
const espera = async () => { for (let i = 0; i < 5; i++) await Promise.resolve() }
const vista = (metros, extra = {}) => ({ posicion: new Vector3(metros, 0, 0), fov: 35, zoom: 1, de: 3, a: 3, estable: true, levantada: true, ...extra })

function capaDePrueba(opciones = {}) {
  const U = uniforms(), pedirCuadro = vi.fn(), cargar = vi.fn(async (nivel) => ({ geometrias: piezas(), normales: nivel === 'cerca' ? {} : null }))
  const capa = crearCapaEstatua({ U, centro: { x: 0, z: 0 }, eje: [1, 0], pedirCuadro, cargar, ...opciones })
  return { U, pedirCuadro, cargar: opciones.cargar ?? cargar, capa }
}

describe('qué versión de la estatua toca', () => {
  test('de lejos la silueta de los hitos; al acercarse, la media y la de cerca', () => {
    const { cerca, media } = RADIOS.completo
    expect(nivelPara(media * 1.2, null, false)).toBeNull()
    expect(nivelPara(media * 0.9, null, false)).toBe('media')
    expect(nivelPara(cerca * 0.9, 'media', false)).toBe('cerca')
  })
  test('no titila en el borde: para volver atrás hay que alejarse un poco más', () => {
    const { cerca, media } = RADIOS.completo
    expect(nivelPara(cerca * 1.05, 'cerca', false)).toBe('cerca')
    expect(nivelPara(cerca * 1.05, 'media', false)).toBe('media')
    expect(nivelPara(media * 1.05, 'media', false)).toBe('media')
    expect(nivelPara(media * 1.05, null, false)).toBeNull()
  })
  test('un equipo liviano la pide más de cerca', () => {
    expect(RADIOS.liviano.cerca).toBeLessThan(RADIOS.completo.cerca)
    expect(nivelPara(RADIOS.liviano.cerca * 1.5, null, true)).toBe('media')
  })
})

describe('la capa de la estatua', () => {
  test('lejos no baja nada', () => {
    const { capa, cargar, U } = capaDePrueba()
    capa.actualizar(vista(5000))
    expect(cargar).not.toHaveBeenCalled()
    expect(U.uEstatua.value).toBe(0)
  })

  test('esconde la silueta de los hitos solo cuando la detallada ya está', async () => {
    const { capa, cargar, U, pedirCuadro } = capaDePrueba()
    capa.actualizar(vista(200))
    expect(cargar).toHaveBeenCalledWith('media')
    expect(U.uEstatua.value).toBe(0)
    await espera()
    expect(pedirCuadro).toHaveBeenCalled()
    expect(capa.actualizar(vista(200))).toBe(true)
    expect(U.uEstatua.value).toBe(1)
    expect(capa.nivel).toBe('media')
    expect(capa.actualizar(vista(200))).toBe(false)
  })

  test('mientras baja la de cerca se ve la media', async () => {
    let llega
    const cargar = vi.fn((nivel) => nivel === 'cerca' ? new Promise((ok) => { llega = () => ok({ geometrias: piezas(), normales: {} }) }) : Promise.resolve({ geometrias: piezas(), normales: null }))
    const { capa } = capaDePrueba({ cargar })
    capa.actualizar(vista(20))
    await espera()
    capa.actualizar(vista(20))
    expect(capa.nivel).toBe('media')
    llega()
    await espera()
    capa.actualizar(vista(20))
    expect(capa.nivel).toBe('cerca')
  })

  test('no existe antes de 1889, ni a mitad de un cambio desde una época sin estatua', async () => {
    const { capa, cargar } = capaDePrueba()
    capa.actualizar(vista(200, { de: 1, a: 2 }))
    expect(cargar).not.toHaveBeenCalled()
    capa.actualizar(vista(200))
    await espera()
    capa.actualizar(vista(200, { de: 2, a: 3, estable: false }))
    expect(capa.nivel).toBeNull()
    capa.actualizar(vista(200, { de: 3, a: 4, estable: false }))
    expect(capa.nivel).toBe('media')
  })

  test('con la ciudad acostada no está, tampoco si se venía de otra época con estatua', async () => {
    const { capa, U } = capaDePrueba()
    capa.actualizar(vista(200))
    await espera()
    capa.actualizar(vista(200, { de: 3, a: 4 }))
    expect(capa.nivel).toBe('media')
    expect(capa.actualizar(vista(200, { de: 3, a: 4, levantada: false }))).toBe(true)
    expect(capa.nivel).toBeNull()
    expect(U.uEstatua.value).toBe(0)
  })

  test('si falla la de cerca se queda la media', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cargar = vi.fn(async (nivel) => { if (nivel === 'cerca') throw new Error('sin red'); return { geometrias: piezas(), normales: null } })
    const { capa, U } = capaDePrueba({ cargar })
    capa.actualizar(vista(20))
    await espera()
    capa.actualizar(vista(20))
    expect(capa.nivel).toBe('media')
    expect(U.uEstatua.value).toBe(1)
    expect(cargar).toHaveBeenCalledTimes(2) // una vez cada una
    vi.restoreAllMocks()
  })

  test('si una descarga falla queda la silueta y no se insiste', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cargar = vi.fn(async () => { throw new Error('sin red') })
    const { capa, U } = capaDePrueba({ cargar })
    capa.actualizar(vista(200))
    await espera()
    capa.actualizar(vista(200))
    expect(cargar).toHaveBeenCalledTimes(1)
    expect(U.uEstatua.value).toBe(0)
    vi.restoreAllMocks()
  })

  test('acercar con la lente cuenta como acercarse', () => {
    const { capa, cargar } = capaDePrueba()
    capa.actualizar(vista(1000, { zoom: 5 }))
    expect(cargar).toHaveBeenCalledWith('media')
  })

  test('tira sombra con su propio material', async () => {
    const { capa } = capaDePrueba()
    capa.actualizar(vista(200))
    await espera()
    capa.actualizar(vista(200))
    const visibles = capa.grupo.children.filter((o) => o.visible)
    expect(visibles).toHaveLength(2)
    for (const o of visibles) {
      expect(o.castShadow).toBe(true)
      expect(o.customDepthMaterial).toBeTruthy()
    }
  })
})

describe('los materiales', () => {
  test('la detallada y su sombra comparten los uniforms de la ciudad', () => {
    const U = uniforms()
    const m = crearMaterialEstatua({ U, centro: { x: 3, z: 4 }, normales: {} })
    expect(m.uniforms.uColor).toBe(U.uColor)
    expect(m.defines.CON_NORMALES).toBeDefined()
    expect(crearMaterialSombraEstatua(m).uniforms).toBe(m.uniforms)
  })
  test('el vértice declara la ola que usa el relieve', () => {
    const m = crearMaterialEstatua({ U: uniforms(), centro: { x: 0, z: 0 } })
    for (const nombre of ['uOla', 'uAnchoOla']) {
      expect(m.vertexShader).toMatch(new RegExp(`uniform float [^;]*\\b${nombre}\\b`))
      expect(m.uniforms[nombre]).toBeDefined()
    }
  })
})

describe('la silueta de los hitos', () => {
  test('va marcada para poder esconderla, sin tocar los demás materiales de la plaza', () => {
    const coords = { metro: 0.5, aMundo: (x, y) => ({ x: (x - plazaBolivar.x) * 0.5, z: (y - plazaBolivar.y) * 0.5 }) }
    const d = construirHitos([plazaBolivar], coords)
    let marcados = 0
    for (let i = 0; i < d.hitos.length; i += 4) {
      const z = d.hitos[i + 2]
      if (!(z & ESTATUA_LEJOS)) continue
      marcados++
      expect(z - ESTATUA_LEJOS).toBeLessThan(DETALLE_ZONA)
      expect(d.vidas[i / 2]).toBe(3)
    }
    expect(marcados).toBeGreaterThan(900)
    expect(ESTATUA_LEJOS).toBeGreaterThan(DETALLE_ZONA + Math.max(...Object.values(MAT)))
  })
  test('el material de los hitos la esconde con uEstatua', () => {
    const U = uniforms()
    const m = crearMaterialHitos({ U })
    expect(m.uniforms.uEstatua).toBe(U.uEstatua)
    expect(m.vertexShader).toContain('uEstatua')
  })
})
