import { test, expect } from '@playwright/test'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { GLSL_TECHO } from '../../src/shader/techo.js'
import { GLSL_AZAR } from '../../src/shader/comun.js'
import { GLSL_PALETA_MANZANA } from '../../src/manzanas/paleta.js'

// Aislar los acabados del sol y del posproceso. La fila de arriba cambia solo la
// distancia por píxel, sin mover la muestra sobre la parcela.
test('el material de las casas cambia el color, conserva la tinta y filtra el detalle fino', async ({ page }) => {
  const filas = await page.evaluate(({ fuentes }) => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 10
    const gl = canvas.getContext('webgl2')
    const muestras = []
    for (const nivel of [0,1,2,2]) {
      const programa = gl.createProgram()
      function adjuntar(tipo, texto) {
        const shader = gl.createShader(tipo)
        gl.shaderSource(shader, '#version 300 es\n'+texto)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
        gl.attachShader(programa, shader)
      }
      adjuntar(gl.VERTEX_SHADER, 'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}')
      adjuntar(gl.FRAGMENT_SHADER, `
        precision highp float;
        #define SUPERFICIES ${nivel}
        const float vPaleta=4., uColor=1., vLuz=.75;
        const vec3 vMundo=vec3(120.,1.,200.);
        const vec4 vInfo=vec4(0.,83.,1.,1.);
        float epocaAqui(float d){return 5.;}
        ${fuentes}
        out vec4 frag;
        void main(){
          float f=floor(gl_FragCoord.y), x=gl_FragCoord.x*.035;
          vec2 w=vec2(f>7.?3.:.008);
          float estilo=mod(f,5.);
          vec4 info=vec4(0.,83.,estilo,1.);
          vec3 base=paredColor(83.,estilo,.31);
          frag=f<5.?fachadaEn(vec2(x,8.),.31,info,base,w):
            techoEn(vec3(x,1.7,3.),f==6.?CUB_ZINC:f==7.?CUB_AZOTEA:CUB_TEJA,83.,.75,w);
        }`)
      gl.linkProgram(programa)
      if (!gl.getProgramParameter(programa,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa))
      gl.useProgram(programa)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const bytes = new Uint8Array(128*10*4)
      gl.readPixels(0,0,128,10,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      muestras.push(Array.from({ length: 10 }, (_,i) => Array.from(bytes.slice(i*512,(i+1)*512))))
    }
    return muestras
  }, { fuentes: [GLSL_AZAR,GLSL_PALETA_MANZANA,GLSL_FACHADA,GLSL_TECHO].join('\n') })
  expect(filas[2]).toEqual(filas[3])
  for (const nivel of [1,2]) {
    for (let i=0;i<8;i++) {
      const tinta = fila => fila.filter((_,j) => j%4===3)
      expect(tinta(filas[nivel][i])).toEqual(tinta(filas[0][i]))
      expect(filas[nivel][i]).not.toEqual(filas[0][i])
    }
    // Más allá de la resolución de la hilera queda el tono de la casa.
    const roja = filas[nivel][8].filter((_,j) => j%4===0)
    expect(Math.max(...roja)-Math.min(...roja)).toBeLessThanOrEqual(1)
  }
  expect(filas[2][0]).not.toEqual(filas[1][0])
})
