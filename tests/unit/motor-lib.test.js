import { describe, expect, it } from 'vitest'
import { SOL, vectorSol } from "../../src/luz.js"
import { GLSL_PALETA_MANZANA } from "../../src/manzanas/paleta.js"
import {
  MINIMOS_WEBGL2, compararLimites, contarMuestreadores, filasDeUniform, contarFilasDeUniforms,
  salidasDelVertice, estimarVaryings, verticeConPrefijo, separarUniforms, resumirTraza, margenDeAtlas,
  anguloEntre, direccionDeLaPaleta, preprocesar,
} from '../../tools/rendimiento/motor-lib.mjs'

// los enums de WebGL2 que usan las pruebas (los mismos números que devuelve getActiveUniform)
const GL = {
  FLOAT: 0x1406, FLOAT_VEC2: 0x8b50, FLOAT_VEC3: 0x8b51, FLOAT_VEC4: 0x8b52, INT: 0x1404, FLOAT_MAT3: 0x8b5b, FLOAT_MAT4: 0x8b5c,
  FLOAT_MAT2x4: 0x8b66, SAMPLER_2D: 0x8b5e, SAMPLER_2D_SHADOW: 0x8b62, SAMPLER_2D_ARRAY: 0x8dc1, UNSIGNED_INT_SAMPLER_2D: 0x8dd2,
}

describe('los mínimos de WebGL2 (OpenGL ES 3.0)', () => {
  it('trae los mínimos de la especificación que importan para el atlas y los programas', () => {
    // Arrange / Act / Assert: los valores mínimos de la tabla de la especificación de OpenGL ES 3.0
    expect(MINIMOS_WEBGL2.MAX_TEXTURE_IMAGE_UNITS).toBe(16)
    expect(MINIMOS_WEBGL2.MAX_VERTEX_TEXTURE_IMAGE_UNITS).toBe(16)
    expect(MINIMOS_WEBGL2.MAX_COMBINED_TEXTURE_IMAGE_UNITS).toBe(32)
    expect(MINIMOS_WEBGL2.MAX_TEXTURE_SIZE).toBe(2048)
    expect(MINIMOS_WEBGL2.MAX_ARRAY_TEXTURE_LAYERS).toBe(256)
    expect(MINIMOS_WEBGL2.MAX_VERTEX_ATTRIBS).toBe(16)
    expect(MINIMOS_WEBGL2.MAX_VARYING_VECTORS).toBe(15)
    expect(MINIMOS_WEBGL2.MAX_FRAGMENT_UNIFORM_VECTORS).toBe(224)
    expect(MINIMOS_WEBGL2.MAX_VERTEX_UNIFORM_VECTORS).toBe(256)
    expect(Object.isFrozen(MINIMOS_WEBGL2)).toBe(true)
  })

  it('compara lo medido con el mínimo, en el orden de la tabla, y deja en null lo que no se midió', () => {
    // Arrange
    const medidos = { MAX_TEXTURE_IMAGE_UNITS: 32, MAX_TEXTURE_SIZE: 16384 }

    // Act
    const filas = compararLimites(medidos)

    // Assert
    expect(filas.map((f) => f.nombre)).toEqual(Object.keys(MINIMOS_WEBGL2))
    expect(filas.find((f) => f.nombre === 'MAX_TEXTURE_IMAGE_UNITS')).toEqual({ nombre: 'MAX_TEXTURE_IMAGE_UNITS', minimo: 16, medido: 32, sobreElMinimo: 16 })
    expect(filas.find((f) => f.nombre === 'MAX_TEXTURE_SIZE').sobreElMinimo).toBe(14336)
    expect(filas.find((f) => f.nombre === 'MAX_VARYING_VECTORS')).toEqual({ nombre: 'MAX_VARYING_VECTORS', minimo: 15, medido: null, sobreElMinimo: null })
  })
})

describe('los muestreadores activos de un programa', () => {
  it('cuenta las unidades de textura de los samplers, con los arreglos enteros, y no los otros uniforms', () => {
    // Arrange: lo que devuelve getActiveUniform (un arreglo de samplers llega como «nombre[0]» con su tamaño)
    const uniforms = [
      { nombre: 'uMapa', tipo: GL.SAMPLER_2D, tamaño: 1 },
      { nombre: 'uFino[0]', tipo: GL.SAMPLER_2D, tamaño: 4 },
      { nombre: 'tSombra', tipo: GL.SAMPLER_2D_SHADOW, tamaño: 1 },
      { nombre: 'uCapas', tipo: GL.SAMPLER_2D_ARRAY, tamaño: 1 },
      { nombre: 'uIds', tipo: GL.UNSIGNED_INT_SAMPLER_2D, tamaño: 1 },
      { nombre: 'uColor', tipo: GL.FLOAT, tamaño: 1 },
      { nombre: 'uFinoRect[0]', tipo: GL.FLOAT_VEC4, tamaño: 4 },
    ]

    // Act
    const r = contarMuestreadores(uniforms)

    // Assert
    expect(r.unidades).toBe(8)
    expect(r.nombres).toEqual(['tSombra', 'uCapas', 'uFino', 'uIds', 'uMapa'])
  })

  it('da cero sin samplers', () => {
    expect(contarMuestreadores([{ nombre: 'uColor', tipo: GL.FLOAT, tamaño: 1 }])).toEqual({ unidades: 0, nombres: [] })
  })
})

describe('las filas de uniforms (vec4) de un programa, sin empaquetar', () => {
  it('cuenta una fila por escalar o vector y una por columna de matriz, por elemento del arreglo', () => {
    expect(filasDeUniform(GL.FLOAT, 1)).toBe(1)
    expect(filasDeUniform(GL.FLOAT_VEC3, 1)).toBe(1)
    expect(filasDeUniform(GL.FLOAT_VEC4, 4)).toBe(4)
    expect(filasDeUniform(GL.FLOAT_MAT3, 1)).toBe(3)
    expect(filasDeUniform(GL.FLOAT_MAT4, 2)).toBe(8)
    expect(filasDeUniform(GL.FLOAT_MAT2x4, 1)).toBe(2)
    expect(filasDeUniform(GL.INT, 3)).toBe(3)
  })

  it('no cuenta los samplers (no ocupan vectores de uniform) ni falla con un tipo desconocido', () => {
    expect(filasDeUniform(GL.SAMPLER_2D, 4)).toBe(0)
    expect(filasDeUniform(0x1234, 1)).toBe(1)
  })

  it('suma las de todos los uniforms del programa salvo las variables gl_', () => {
    // Arrange
    const uniforms = [
      { nombre: 'modelMatrix', tipo: GL.FLOAT_MAT4, tamaño: 1 },
      { nombre: 'uFinoRect[0]', tipo: GL.FLOAT_VEC4, tamaño: 4 },
      { nombre: 'uMapa', tipo: GL.SAMPLER_2D, tamaño: 1 },
      { nombre: 'gl_DepthRange.near', tipo: GL.FLOAT, tamaño: 1 },
    ]

    // Act / Assert
    expect(contarFilasDeUniforms(uniforms)).toBe(8)
  })
})

describe('el preprocesador mínimo de GLSL', () => {
  it('quita los bloques #if, #ifdef e #ifndef apagados con los #define del propio texto, con #elif y #else', () => {
    // Arrange: como los prefijos de three.js
    const fuente = [
      '#define NUM_SPOT_LIGHT_COORDS 0', '#define USE_SHADOWMAP', '#define NUM_DIR_LIGHT_SHADOWS 1',
      '#if NUM_SPOT_LIGHT_COORDS > 0', 'varying vec4 vSpot[ NUM_SPOT_LIGHT_COORDS ];', '#endif',
      '#ifdef USE_SHADOWMAP', '  #if NUM_DIR_LIGHT_SHADOWS > 0 && defined( USE_SHADOWMAP )', 'varying vec4 vDir;', '  #endif', '#endif',
      '#ifndef FLAT_SHADED', 'varying vec3 vNormal;', '#else', 'varying vec3 vPlana;', '#endif',
      '#if defined( USE_FOG ) || !defined( USE_SHADOWMAP )', 'varying float vNiebla;', '#elif NUM_DIR_LIGHT_SHADOWS >= 1', 'varying float vElif;', '#else', 'varying float vElse;', '#endif',
      '#undef USE_SHADOWMAP', '#ifdef USE_SHADOWMAP', 'varying float vDespues;', '#endif',
      'void main() {}',
    ].join('\n')

    // Act
    const limpio = preprocesar(fuente)

    // Assert
    expect(limpio).toContain('varying vec4 vDir;')
    expect(limpio).toContain('varying vec3 vNormal;')
    expect(limpio).toContain('varying float vElif;')
    expect(limpio).toContain('void main() {}')
    for (const fuera of ['vSpot', 'vPlana', 'vNiebla', 'vElse', 'vDespues', '#if', '#define']) expect(limpio).not.toContain(fuera)
  })

  it('evalúa la aritmética y las comparaciones de las condiciones, y conserva #version y #extension', () => {
    // Arrange
    const fuente = '#version 300 es\n#extension GL_OES_x : enable\n#define A 2\n#if (A * 3 - 1) == 5 && A != 3\nsi\n#endif\n#if A < 2 || !(A <= 2)\nno\n#endif\n#if 0\n#if 1\nadentro\n#endif\n#endif'

    // Act
    const limpio = preprocesar(fuente)

    // Assert
    expect(limpio.split('\n')).toEqual(['#version 300 es', '#extension GL_OES_x : enable', 'si'])
  })
})

describe('las salidas del vértice (varyings)', () => {
  // un trozo como los de src/material.js: varias declaraciones por línea, calificador flat, comentarios y
  // un parámetro `out` de función que no es una salida
  const FUENTE = `#version 300 es
#define attribute in
#define varying out
#define texture2D texture
precision highp float;
uniform mat4 modelMatrix;
attribute vec4 aInfo;
varying vec3 vMundo; varying float vTecho;
flat varying float vPaleta; flat varying vec4 vInfo; // comentario con out float trampa;
/* varying vec2 vComentado; */
varying vec3 vNormal, vColor;
out highp mat3 vMarco;
varying float vPesos[3];
vec3 planoDeEpoca(sampler2D t, vec4 r, out float tapa) { tapa = 1.0; return vec3(0.0); }
void main() { gl_Position = vec4(0.0); }`

  it('las lee con su calificador, su tipo y sus nombres, sin comentarios ni parámetros out', () => {
    // Act
    const salidas = salidasDelVertice(FUENTE)

    // Assert
    expect(salidas).toEqual([
      { calificador: '', tipo: 'vec3', nombres: ['vMundo'] },
      { calificador: '', tipo: 'float', nombres: ['vTecho'] },
      { calificador: 'flat', tipo: 'float', nombres: ['vPaleta'] },
      { calificador: 'flat', tipo: 'vec4', nombres: ['vInfo'] },
      { calificador: '', tipo: 'vec3', nombres: ['vNormal', 'vColor'] },
      { calificador: '', tipo: 'mat3', nombres: ['vMarco'] },
      { calificador: '', tipo: 'float', nombres: ['vPesos[3]'] },
    ])
  })

  it('salta los arreglos de tamaño cero (three.js los deja en bloques #if apagados: varying vec4 vSpotLightCoord[ 0 ])', () => {
    // Arrange
    const fuente = '#if NUM_SPOT_LIGHT_COORDS > 0\n\tvarying vec4 vSpotLightCoord[ 0 ];\n#endif\nvarying vec2 vUv, vOtro[ 0 ];'

    // Act / Assert
    expect(salidasDelVertice(fuente)).toEqual([{ calificador: '', tipo: 'vec2', nombres: ['vUv'] }])
  })

  it('estima los componentes y las filas con y sin empaquetar', () => {
    // Act
    const e = estimarVaryings(salidasDelVertice(FUENTE))

    // Assert: 3+1+1+4+3+3+9+3 = 27 componentes; filas sin empaquetar: 1+1+1+1+2+3+3 = 12; con empaquetado ideal ⌈27/4⌉ = 7
    expect(e).toEqual({ variables: 8, componentes: 27, filasSinEmpaquetar: 12, filasMinimas: 7 })
  })

  it('mantiene el vértice y distingue los uniforms compartidos y los usados solo por un varying', () => {
    const vs = '#version 300 es\nuniform vec3 uSol; out vec3 vLuz; void main(){ vLuz = uSol; }'
    const fuente = verticeConPrefijo(vs, [{ nombre: 'uSol' }, { nombre: 'uFino[0]' }])
    expect(fuente).toContain('#version 300 es\n#define uSol auditoriaVS_uSol\n#define uFino auditoriaVS_uFino\n')
    expect(fuente).toContain('vLuz = uSol;')
    expect(separarUniforms([{ nombre: 'auditoriaVS_uSol' }, { nombre: 'uSol' }])).toEqual({
      vertice: [{ nombre: 'uSol' }], fragmento: [{ nombre: 'uSol' }],
    })
  })

  it('solo renombra la raíz de cada arreglo de estructuras una vez', () => {
    const vs = verticeConPrefijo('void main() {}', [{ nombre: 'luz[0].color' }, { nombre: 'luz[1].color' }])
    expect(vs).toBe('#define luz auditoriaVS_luz\nvoid main() {}')
  })
})

describe('el reparto de un cuadro en pases', () => {
  it('agrupa por destino y cuenta dibujos, programas, cambios de programa, texturas y uniforms de cada pase', () => {
    // Arrange: el mapa de sombras (destino 1), la escena al lienzo (2) y el acabado a la pantalla (null)
    const eventos = [
      { tipo: 'destino', id: 1 },
      { tipo: 'programa', id: 'a' }, { tipo: 'dibujo', instancias: 0 }, { tipo: 'dibujo', instancias: 0 },
      { tipo: 'programa', id: 'b' }, { tipo: 'textura' }, { tipo: 'dibujo', instancias: 500 },
      { tipo: 'destino', id: 1 }, // el mismo destino otra vez no abre otro pase
      { tipo: 'destino', id: 2 },
      { tipo: 'uniform' }, { tipo: 'uniform' }, { tipo: 'programa', id: 'b' }, { tipo: 'dibujo', instancias: 0 },
      { tipo: 'programa', id: 'c' }, { tipo: 'textura' }, { tipo: 'textura' }, { tipo: 'dibujo', instancias: 0 },
      { tipo: 'destino', id: null },
      { tipo: 'programa', id: 'd' }, { tipo: 'dibujo', instancias: 0 },
    ]

    // Act
    const r = resumirTraza(eventos, { 1: 'sombras', 2: 'escena' })

    // Assert
    expect(r.pases).toEqual([
      { destino: 'sombras', dibujos: 3, instanciados: 1, programas: 2, cambiosDePrograma: 2, texturas: 1, uniforms: 0 },
      { destino: 'escena', dibujos: 2, instanciados: 0, programas: 2, cambiosDePrograma: 1, texturas: 2, uniforms: 2 },
      { destino: 'pantalla', dibujos: 1, instanciados: 0, programas: 1, cambiosDePrograma: 1, texturas: 0, uniforms: 0 },
    ])
    expect(r.total).toEqual({ dibujos: 6, instanciados: 1, programas: 4, cambiosDePrograma: 4, texturas: 3, uniforms: 2 })
  })

  it('lo que pasa antes del primer destino va a la pantalla, y un pase sin dibujos no cuenta', () => {
    // Act
    const r = resumirTraza([{ tipo: 'programa', id: 'a' }, { tipo: 'dibujo', instancias: 0 }, { tipo: 'destino', id: 3 }, { tipo: 'destino', id: null }])

    // Assert
    expect(r.pases).toEqual([{ destino: 'pantalla', dibujos: 1, instanciados: 0, programas: 1, cambiosDePrograma: 1, texturas: 0, uniforms: 0 }])
  })
})

describe('el margen para un atlas', () => {
  it('dice cuántas unidades de textura le quedan libres al fragment de cada programa, contra el mínimo o lo medido', () => {
    // Arrange
    const programas = [{ nombre: 'ciudad', fragmento: 15 }, { nombre: 'hitos', fragmento: 2 }, { nombre: 'acabado', fragmento: 2 }]

    // Act
    const r = margenDeAtlas(programas, 16)

    // Assert
    expect(r.porPrograma).toEqual([
      { nombre: 'ciudad', fragmento: 15, libres: 1 },
      { nombre: 'hitos', fragmento: 2, libres: 14 },
      { nombre: 'acabado', fragmento: 2, libres: 14 },
    ])
    expect(r.elMasCargado).toEqual({ nombre: 'ciudad', fragmento: 15, libres: 1 })
  })

  it('da libres negativos si un programa ya se pasa', () => {
    expect(margenDeAtlas([{ nombre: 'x', fragmento: 17 }], 16).elMasCargado.libres).toBe(-1)
  })

  it('sin programas no hay programa más cargado', () => {
    expect(margenDeAtlas([], 16)).toEqual({ porPrograma: [], elMasCargado: null })
  })
})

describe('la dirección del sol', () => {
  it('mide el ángulo entre dos direcciones en grados, sin importar su largo', () => {
    expect(anguloEntre([1, 0, 0], [0, 2, 0])).toBeCloseTo(90, 10)
    expect(anguloEntre([1, 1, 0], [3, 3, 0])).toBeCloseTo(0, 5)
    expect(anguloEntre([1, 0, 0], [-1, 0, 0])).toBeCloseTo(180, 10)
  })

  it('lee la dirección fija de la luz de la paleta colonial en su GLSL, normalizada', () => {
    // Arrange: como en src/manzanas/paleta.js
    const glsl = 'float directa=max(dot(normal,normalize(vec3(-65.0,100.0,45.0))),0.0);'

    // Act
    const d = direccionDeLaPaleta(glsl)

    // Assert
    const largo = Math.hypot(65, 100, 45)
    expect(d[0]).toBeCloseTo(-65 / largo, 10)
    expect(d[1]).toBeCloseTo(100 / largo, 10)
    expect(d[2]).toBeCloseTo(45 / largo, 10)
  })

  it('da null si el GLSL no tiene una dirección fija', () => {
    expect(direccionDeLaPaleta('float directa = max(dot(normal, uSol), 0.0);')).toBeNull()
  })
})

it('cuantifica el desfase de la paleta publicada con el mapa de sombras antes de G09', () => {
  const directa = direccionDeLaPaleta(GLSL_PALETA_MANZANA)
  expect(anguloEntre(directa, vectorSol(SOL))).toBeCloseTo(13.77, 2)
})
