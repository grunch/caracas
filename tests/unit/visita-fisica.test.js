import { crearMaterialCiudad } from '../../src/material.js'
import { describe, expect, it } from 'vitest'
import { DirectionalLight, Vector3 } from 'three'
import { configurarSol, usarLuzFisica } from '../../src/graficos/sol.js'
import { crearMaterialTrenes } from '../../src/trenes/material.js'
import { crearMaterialHitos } from '../../src/hitos/material.js'

describe('luz de la visita', () => {
  it('respeta la selección de perfil y los visores de comparación', () => {
    const elegir = (q, minimo = false) => usarLuzFisica(new URLSearchParams(q), minimo)
    expect(elegir('luz=fisica')).toBe(true)
    expect(elegir('')).toBe(true)
    expect(elegir('',true)).toBe(false)
    expect(elegir('luz=clasica')).toBe(false)
    expect(elegir('luz=fisica', true)).toBe(false)
    for (const extra of ['torre=1','laboratorio=1','graficos=clasico'])
      expect(elegir('luz=fisica&'+extra)).toBe(false)
  })

  it('el sol rasante llega de lado y comparte sus valores con los otros materiales', () => {
    const { U } = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
    const sol = new DirectionalLight()
    const luz = configurarSol(U, sol)
    const dir = U.uSol.value
    const ojo = new Vector3().setFromSphericalCoords(1, Math.PI/2-.6, -.72)
    expect(dir.angleTo(ojo)*180/Math.PI).toBeCloseTo(88.4, 1)
    expect(Math.asin(dir.y)*180/Math.PI).toBeCloseTo(21.7, 1)
    expect(sol.position.clone().normalize().distanceTo(dir)).toBeLessThan(1e-9)
    expect(luz.estado().intensidad).toBe(3.38)
    for (const m of [crearMaterialTrenes(U), crearMaterialHitos({ U })]) {
      expect(m.uniforms.uSol).toBe(U.uSol)
      expect(m.uniforms.uLuzSol.value).toEqual(sol.color.clone().multiplyScalar(3.38))
    }
  })
})

import { ShaderLib, Color } from 'three'
import { aplicarEntorno, atmosfera } from '../../src/graficos/entorno-fisico.js'

describe('cielo de la visita', () => {
  it('la atmósfera observa el mismo sol que las casas', () => {
    const dir = new Vector3(1,.5,.75).normalize()
    const u = atmosfera(dir).material.uniforms
    expect(u.sunPosition.value.clone().normalize().distanceTo(dir)).toBeLessThan(1e-10)
    expect(u.turbidity.value).toBe(3.2)
    expect(u.rayleigh.value).toBe(1.6)
  })

  it('al volver a hoy deja las dos ranuras a las calles actuales', () => {
    const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
    const { material, U } = ciudad
    U.uLuzSol = { value: new Color() }
    const mapa = { mipmaps: new Array(6) }
    const perfil = aplicarEntorno(ciudad, mapa)
    function compilar() {
      const s = { ...ShaderLib.lambert, uniforms: {} }
      material.onBeforeCompile(s)
      const muestras = [...s.fragmentShader.matchAll(/uniform\s+sampler\w+\s+([^;]+);/g)]
        .flatMap(m => m[1].split(',')).reduce((n,v) => n+Number(v.match(/\[(\d+)\]/)?.[1] ?? 1),0)
      expect(muestras).toBeLessThanOrEqual(16)
      return s.fragmentShader
    }
    const clave = material.customProgramCacheKey()
    expect(compilar()).toContain('uniform samplerCube uEntorno')
    expect(compilar()).not.toContain('tHoyLejos')
    perfil.actualizar(.2)
    expect(material.customProgramCacheKey()).not.toBe(clave)
    expect(compilar()).toContain('tHoyLejos')
    expect(compilar()).not.toContain('samplerCube uEntorno')
    perfil.actualizar(0)
    expect(material.customProgramCacheKey()).toBe(clave)
    expect(crearMaterialHitos({ U }).fragmentShader).toContain('luzSuperficie(')
  })
})

it('la variante de hoy cambia aunque una capa posterior haya guardado la clave', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  ciudad.U.uLuzSol = { value:new Color() }
  const perfil = aplicarEntorno(ciudad, { mipmaps:new Array(6) })
  const m = ciudad.material, anterior = m.customProgramCacheKey()
  m.customProgramCacheKey = () => anterior+':agua'
  const clave = () => JSON.stringify([m.defines,m.customProgramCacheKey()])
  const inicial = clave()
  perfil.actualizar(.3)
  expect(clave()).not.toBe(inicial)
  const version = m.version
  perfil.actualizar(.8)
  expect(m.version).toBe(version)
  perfil.actualizar(0)
  expect(clave()).toBe(inicial)
})

it('la luz indirecta de color conserva el hemisferio del papel al volver a tinta', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  const { U } = ciudad
  configurarSol(U, new DirectionalLight())
  const papel = crearMaterialHitos({ U }).uniforms
  aplicarEntorno(ciudad, { mipmaps:new Array(6) })
  const { uniforms, fragmentShader } = crearMaterialHitos({ U })
  for (const nombre of ['uCielo', 'uTierra']) {
    expect(uniforms[nombre].value).toEqual(papel[nombre].value)
    expect(uniforms[nombre+'Color'].value).not.toEqual(papel[nombre].value)
  }
  expect(fragmentShader).toContain('mix(uTierraColor,uCieloColor,')
  expect(fragmentShader).toContain('mix(uTierra, uCielo,')
})

import { RUGOSIDAD, reflejoDeHito } from '../../src/graficos/reflejo.js'
import { MAT } from '../../src/hitos/lienzo.js'

describe('luz reflejada', () => {
  it('las superficies mates dispersan más que el vidrio y el barro mantiene variación', () => {
    expect(RUGOSIDAD.vidrio[1]).toBeLessThan(RUGOSIDAD.madera[0])
    expect(RUGOSIDAD.teja).toEqual([.62,.97])
    expect(RUGOSIDAD.cal[0]).toBeGreaterThan(RUGOSIDAD.teja[0])
    for (const [a,b] of Object.values(RUGOSIDAD)) {
      expect(a).toBeGreaterThan(0)
      expect(b).toBeGreaterThan(a)
      expect(b).toBeLessThanOrEqual(1)
    }
    for (const m of [MAT.TEJA, MAT.TOLDO, MAT.TIERRA_PLAZA, MAT.VANO, MAT.PIEDRA])
      expect(reflejoDeHito).toContain('es('+m+'.0)')
  })

  it('el diagnóstico de reflejos conserva el cielo y no recompila al girar', () => {
    const ciudad = crearMaterialCiudad({ plano: { ancho: 100, alto: 100, plaza: [50,50] }, metro: 1, mapa: null })
    ciudad.U.uLuzSol = { value: new Color() }
    const perfil = aplicarEntorno(ciudad, { mipmaps: new Array(6) })
    const hito = crearMaterialHitos({ U: ciudad.U })
    const clave = ciudad.material.customProgramCacheKey()
    expect(hito.fragmentShader).toContain('especularGGX(')
    perfil.reflejos(false)
    expect(hito.uniforms.uReflejos.value).toBe(0)
    expect(hito.uniforms.uNivelCielo.value).toBe(5)
    perfil.reflejos(true)
    expect(hito.uniforms.uReflejos.value).toBe(1)
    expect(ciudad.material.customProgramCacheKey()).toBe(clave)
  })
})

import { atlasDeVisita } from '../../src/graficos/atlas-visita.js'

it('apagar los reflejos alcanza el brillo del atlas cercano y del bosque', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  const { U } = ciudad
  const luz = configurarSol(U, new DirectionalLight())
  const atlas = atlasDeVisita(false, () => {}, luz)
  const perfil = aplicarEntorno(ciudad, { mipmaps: new Array(6) })
  const bosque = { uniforms: {}, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }
  atlas.bosque(bosque)
  const hito = crearMaterialHitos({ U })
  atlas.hitos(hito)
  expect(bosque.fragmentShader).toContain('brillo*uBrilloAtlas')
  expect(bosque.uniforms.uBrilloAtlas).toBe(hito.uniforms.uReflejos)
  perfil.reflejos(false)
  expect(bosque.uniforms.uBrilloAtlas.value).toBe(0)
  perfil.reflejos(true)
  expect(bosque.uniforms.uBrilloAtlas.value).toBe(1)
})

it('el acabado de cada cubierta conserva patios, solares y aleros volados', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  configurarSol(ciudad.U, new DirectionalLight())
  aplicarEntorno(ciudad, { mipmaps: new Array(6) })
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  expect(s.fragmentShader).toContain('acabadoCiudad(piso,vCubierta,empedrado)')
  expect(s.fragmentShader).toContain('cubierta -= CUB_VOLADA')
  expect(s.fragmentShader).toContain('if (piso>.5) return mix(')
  for (const [tipo, nombre] of [['ALERO','madera'],['ZINC','zinc'],['AZOTEA','cemento'],['TEJA','teja']]) {
    const par = RUGOSIDAD[nombre].map(v => v.toFixed(2)).join(',')
    expect(s.fragmentShader).toContain('if (es(cubierta, CUB_'+tipo+')) return vec2('+par+')')
  }
})

it('no pega un patrón de teja al zinc ni a la madera de un alero', () => {
  const ciudad = crearMaterialCiudad({ plano: { ancho:100, alto:100, plaza:[50,50] }, metro:1, mapa:null })
  configurarSol(ciudad.U, new DirectionalLight())
  aplicarEntorno(ciudad, { mipmaps: new Array(6) }, atlasDeVisita(false, () => {}, true))
  const s = { ...ShaderLib.lambert, uniforms: {} }
  ciudad.material.onBeforeCompile(s)
  // ningún techo lleva el relieve de cerca, y en las paredes lo apagan los vanos (relieve-friso.test.js)
  expect(s.fragmentShader).toContain('celdaCiudad(piso,vTecho),planoVisita(nMundo),gFriso)')
  expect(s.fragmentShader).toContain('return piso>.5 || techo>.5 ? -1. : 0.;')
})

import { gradacionFisica } from '../../src/graficos/iluminacion.js'
import { FRAGMENTO_ACABADO } from '../../src/shader/acabado.js'
it('el perfil físico aplica ACES una vez en la salida sin teñir otra vez la sombra', () => {
  const s = gradacionFisica(FRAGMENTO_ACABADO)
  expect(s).toContain('const float toneMappingExposure = 0.99;')
  expect(s.match(/=\s*ACESFilmicToneMapping\(/g)).toHaveLength(1)
  expect(s).not.toContain('vec3 rebote')
  expect(s).toContain('idEn(vUv)')
  expect(s).toContain('mix(c, claro, uColor)')
})
