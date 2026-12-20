import { test, expect } from '@playwright/test'
import { historiaEnEpoca, empacarHistoria } from '../../src/ciudad.js'
import { VERTICE_COMUN } from '../../src/shader/vertice.js'

// #821. Ejecutar el GLSL real del visor en WebGL2 con siete índices distintos.
// El contrato cambiará al separar 1946 en G03.2.
test('el vértice y la CPU leen la misma historia de vivienda hasta 1946', async ({ page }) => {
  const historia = empacarHistoria([16, 16, 17, 18, 35, 52])
  const funcion = VERTICE_COMUN.match(/vec2 enEpoca\(vec2 historia, float epoca\) \{[\s\S]*?\n\s*\}/)[0]
  const valores = await page.evaluate(({ historia, funcion }) => {
    const gl = new OffscreenCanvas(7, 1).getContext('webgl2', { antialias: false })
    const programa = gl.createProgram()
    function agregar(tipo, fuente) {
      const shader = gl.createShader(tipo)
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + fuente)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(programa, shader)
    }
    agregar(gl.VERTEX_SHADER, funcion + `
      uniform vec2 historia;
      flat out vec2 dato;
      void main() {
        float e = float(gl_VertexID);
        dato = enEpoca(historia, e);
        gl_Position = vec4((e + 0.5) * 2.0 / 7.0 - 1.0, 0.0, 0.0, 1.0);
        gl_PointSize = 1.0;
      }`)
    agregar(gl.FRAGMENT_SHADER, `
      flat in vec2 dato;
      out vec4 color;
      void main() { color = vec4(dato / 255.0, 0.0, 1.0); }`)
    gl.linkProgram(programa)
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa))
    gl.useProgram(programa)
    gl.uniform2fv(gl.getUniformLocation(programa, 'historia'), historia)
    gl.disable(gl.DITHER)
    gl.drawArrays(gl.POINTS, 0, 7)
    const pixeles = new Uint8Array(28)
    gl.readPixels(0, 0, 7, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixeles)
    return Array.from({ length: 7 }, (_, i) => ({ estilo: pixeles[4*i], pisos: pixeles[4*i+1] }))
  }, { historia, funcion })
  expect(valores).toEqual(Array.from({ length: 7 }, (_, e) => historiaEnEpoca(historia, e)))
  expect(valores[6]).toEqual({ estilo: 4, pisos: 3 })
  expect(valores[6]).toEqual(valores[5])
})
