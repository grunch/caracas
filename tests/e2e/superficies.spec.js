import { test, expect } from '@playwright/test'
import { GLSL_FACHADA } from '../../src/shader/fachada.js'
import { GLSL_TECHO } from '../../src/shader/techo.js'
import { GLSL_AZAR } from '../../src/shader/comun.js'
import { GLSL_PALETA_MANZANA } from '../../src/manzanas/paleta.js'

// Cada fila representa un corte del material. Las filas 0–4 atraviesan los
// zócalos, 5–9 las cubiertas, 10–12 el vidrio y el hierro, 13–16 la misma
// pared con distintos entornos y 17–22 los aparejos al descubierto.
test('el material de las casas cambia el color, conserva la tinta y filtra el detalle fino', async ({ page }) => {
  const filas = await page.evaluate(({ fuentes }) => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 23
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
        const float vPaleta=4., uColor=1.; float vLuz=.75;
        vec3 vMundo=vec3(120.,1.,200.);
        const vec3 cameraPosition=vec3(121.,2.,204.), vFaldon=vec3(0.);
        const vec4 vInfo=vec4(0.,83.,1.,1.);
        float epoca=5.; float epocaAqui(float d){return epoca;}
        ${fuentes}
        out vec4 frag;
        void main(){
          float f=floor(gl_FragCoord.y), x=gl_FragCoord.x*.035;
          vec2 w=vec2(f==8.?3.:.008);
          float estilo=mod(f,5.);
          vec4 info=vec4(0.,83.,estilo,1.);
          vec3 base=paredColor(83.,estilo,.31);
          if (f>=17.) {
#if SUPERFICIES > 0
            float material=f==22.?ESTILO_ORILLAS:f-17.;
            frag=vec4(fabrica(material,vec2(x,.63),83.,w.x),0.);
#else
            frag=vec4(0.);
#endif
            return;
          }
          if (f>=13.) {
            if (f==14.) vMundo.x=2000.;
            if (f==15.) epoca=0.;
            if (f==16.) vLuz=.05;
            frag=fachadaEn(vec2(x,8.),.51,vec4(0.,83.,0.,1.),vec3(.72),w);
            return;
          }
          if (f>=10.) {
            vec3 c=vec3(.74);
            float k=0.;
            vec2 q=vec2(x-2.,0.), e=vec2(1.,1.);
            if (f==10.) vidriera(c,k,83.,0.,q,e,w);
            else if (f==11.) balcon(c,k,q.x,.7,e,w);
            else rejaDeHierro(c,k,q,e,w);
            frag=vec4(c,k);
            return;
          }
          if (f==7. || f==9.) {
            frag=techoEn(vec3(x,f==7.?1.7:.06,0.),CUB_AZOTEA,83.,.75,w);
            return;
          }
          frag=f<5.?fachadaEn(vec2(x,8.),.31,info,base,w):
            techoEn(vec3(x,1.7,3.),f==6.?CUB_ZINC:CUB_TEJA,83.,.75,w);
        }`)
      gl.linkProgram(programa)
      if (!gl.getProgramParameter(programa,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa))
      gl.useProgram(programa)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const bytes = new Uint8Array(128*canvas.height*4)
      gl.readPixels(0,0,128,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      muestras.push(Array.from({ length: canvas.height }, (_,i) => Array.from(bytes.slice(i*512,(i+1)*512))))
    }
    return muestras
  }, { fuentes: [GLSL_AZAR,GLSL_PALETA_MANZANA,GLSL_FACHADA,GLSL_TECHO].join('\n') })
  expect(filas[2]).toEqual(filas[3])
  const tinta = fila => fila.filter((_,j) => j%4===3)
  for (const nivel of [1,2]) {
    for (let i=0;i<filas[0].length;i++) {
      if (i===8) continue
      expect(tinta(filas[nivel][i])).toEqual(tinta(filas[0][i]))
      expect(filas[nivel][i]).not.toEqual(filas[0][i])
    }
    expect(filas[nivel][13]).not.toEqual(filas[nivel][14])
    expect(filas[nivel][13]).not.toEqual(filas[nivel][15])
    expect(filas[nivel][13]).not.toEqual(filas[nivel][16])
    expect(new Set(filas[nivel].slice(17).map(f => f.join(','))).size).toBe(6)
    // A 1,7 m del pretil solo debe variar la junta de la losa plana.
    const diferencia = filas[nivel][7].map((v,i) => v-filas[0][7][i])
    expect(Math.max(...diferencia)).toBeLessThanOrEqual(0)
    expect(diferencia.filter(x => x===0).length).toBeGreaterThan(465)
    // Más allá de la resolución de la hilera queda el tono de la casa.
    const roja = filas[nivel][8].filter((_,j) => j%4===0)
    expect(Math.max(...roja)-Math.min(...roja)).toBeLessThanOrEqual(1)
  }
  expect(filas[2][0]).not.toEqual(filas[1][0])
})

test('al faltar los acabados se conservan las puertas y ventanas', async ({page}) => {
  const errores = []
  let pedido = false
  page.on('pageerror', e => errores.push(e.message))
  page.on('console', m => { if (/shader error|validate_status/i.test(m.text())) errores.push(m.text()) })
  await page.route('**/src/shader/acabado-vanos.js*', ruta => {
    pedido = true
    return ruta.abort()
  })
  await page.goto('/?sinintro&sinsw')
  await page.waitForFunction(() => window.lab?.ready && window.lab.casasListas)
  expect(pedido).toBe(true)
  expect(await page.evaluate(() => window.lab.ciudad.material.defines.SUPERFICIES)).toBe(0)
  const shader = await page.evaluate(() => {
    const material = window.lab.ciudad.material
    const s = { uniforms:{}, vertexShader:'', fragmentShader:'#include <common>' }
    material.onBeforeCompile(s)
    return s.fragmentShader.replace(/\s+/g, '')
  })
  expect(shader).toContain('vec3r=rectVano(tipo,m,p)')
  expect(shader).toContain('vano(c,k,tipoDeVano')
  expect(shader).toContain('voidremate(')
  expect(errores).toEqual([])
})
