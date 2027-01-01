import { Group, PerspectiveCamera } from 'three'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { crearPaseantes } from '../../src/graficos/personas/instancias.js'
import { sentarse, prepararAsiento } from '../../src/graficos/personas/asiento.js'
import { destinos } from '../../src/graficos/personas/destinos.js'
import { caminar } from '../../src/graficos/habitantes.js'
import { argumentosDeChromium } from './capturas-referencia-pagina.mjs'
import { bancoPlaza, bancos } from '../../src/hitos/datos/plaza-bolivar.js'
import { ZONA } from '../../src/graficos/personas/siluetas.js'
import { tallaDe } from '../../src/graficos/personas/proyeccion.js'

// node tests/e2e/comprobar-banco.mjs [--gpu]
// Mesa de prueba local con suelo plano. Transform feedback devuelve las posiciones
// del shader de vestuario sin depender de la cámara ni de una captura comprimida.
const browser = await chromium.launch({ args: argumentosDeChromium(process.argv.includes('--gpu')) })
const p = await browser.newPage()
try {
  for (const nivel of [1, 2])
    for (const k of [1, 2, 4, 6, 9]) {
      const grupo = new Group(),
        cam = new PerspectiveCamera(60, 1, 0.1, 300)
      const modelo = crearPaseantes(grupo)
      const a = { ...destinos(4)[0], k, tipo: 'persona' }
      const visita = prepararAsiento(a)
      a.ruta = { visita }
      const banco = bancos[a.plaza.banco],
        talla = tallaDe(a)
      const borde = -bancoPlaza.fondoTabla / 2
      const { alto } = bancoPlaza
      const poses = []
      for (let i = -120; i <= Math.ceil(60 * (visita.pausa + 1)); i++) {
        const pose = sentarse(a, visita.tramo + i / 60, caminar)
        modelo.actualizar([{ a, x: 0, y: 0, z: -3, giro: 0, pose }], cam, 600, nivel, () => 0)
        const tex = grupo.children[0].userData.detalleZona.textura.image
        const d = (pose.x - banco.x) * Math.sin(banco.giro) + (pose.z - banco.z) * Math.cos(banco.giro)
        const giro = pose.giro - banco.giro
        poses.push({ t: i / 60, d, giro, datos: Array.from(tex.data.slice(0, tex.width * 4)) })
      }
      const { geometry: g, material } = grupo.children[0]
      const shader = {
        uniforms: {},
        fragmentShader: '',
        vertexShader: `void main(){
       mat4 pielPaseo=matrizPaseo(hueso.x)*peso.x+matrizPaseo(hueso.y)*peso.y;
       #include <begin_vertex>
       resultado=transformed;
       gl_Position=vec4(transformed,1.);
   }`,
      }
      material.onBeforeCompile(shader)
      const s =
        '#version 300 es\nprecision highp float;\nin vec3 position;out vec3 resultado;\n' +
        shader.vertexShader.replaceAll('attribute ', 'in ').replaceAll('varying ', 'out ')
      const props = ['position', 'zona', 'hueso', 'peso'].map((nombre) => ({
        nombre,
        n: g.attributes[nombre].itemSize,
        datos: Array.from(g.attributes[nombre].array),
      }))
      const indices = Array.from(g.index.array)
      const ancho = poses[0].datos.length / 4
      const r = await p.evaluate(
        ({ s, props, indices, poses, talla, alto, borde, ancho, prenda }) => {
          const gl = document.createElement('canvas').getContext('webgl2')
          const prog = gl.createProgram()
          for (const [tipo, codigo] of [
            [gl.VERTEX_SHADER, s],
            [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;void main(){o=vec4(1.);}'],
          ]) {
            const shader = gl.createShader(tipo)
            gl.shaderSource(shader, codigo)
            gl.compileShader(shader)
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
            gl.attachShader(prog, shader)
          }
          gl.transformFeedbackVaryings(prog, ['resultado'], gl.INTERLEAVED_ATTRIBS)
          gl.linkProgram(prog)
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
          gl.useProgram(prog)
          for (const { nombre, n, datos } of props) {
            const loc = gl.getAttribLocation(prog, nombre)
            if (loc < 0) continue
            gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datos), gl.STATIC_DRAW)
            gl.enableVertexAttribArray(loc)
            gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0)
          }
          const cuenta = props[1].datos.length
          const tr = gl.createBuffer()
          gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, tr)
          gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, cuenta * 12 * poses.length, gl.STREAM_READ)
          gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, tr)
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA32F,
            ancho,
            poses.length,
            0,
            gl.RGBA,
            gl.FLOAT,
            new Float32Array(poses.flatMap((a) => a.datos)),
          )
          for (const t of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, t, gl.NEAREST)
          gl.enable(gl.RASTERIZER_DISCARD)
          gl.beginTransformFeedback(gl.POINTS)
          const f = gl.getAttribLocation(prog, 'filaPaseo')
          for (let i = 0; i < poses.length; i++) {
            gl.vertexAttrib1f(f, i)
            gl.drawArrays(gl.POINTS, 0, cuenta)
          }
          gl.endTransformFeedback()
          const pts = new Float32Array(cuenta * 3 * poses.length)
          gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, pts)
          if (gl.getError() !== 0) throw Error('error de lectura')
          let peor = 0,
            info,
            total = 0
          for (let i = 0; i < poses.length; i++) {
            const { d, t, giro } = poses[i]
            const zBanco = (l) => d + talla * (pts[l + 2] * Math.cos(giro) - pts[l] * Math.sin(giro))
            const base = i * cuenta * 3
            const medir = (y, z, j) => {
              total++
              // La prenda ha de estar por encima de la tabla o delante del canto.
              if (!Number.isFinite(y + z)) throw Error('Vértice sin posición')
              const error = Math.min(alto - y, z - borde)
              if (error > peor) {
                peor = error
                info = { t, y, z, j }
              }
            }
            for (let j = 0; j < indices.length; j += 3) {
              if (props[1].datos[indices[j]] !== prenda) continue
              for (let k = 0; k < 3; k++) {
                const l = base + indices[j + k] * 3,
                  m = base + indices[j + ((k + 1) % 3)] * 3
                const y = pts[l + 1] * talla,
                  z = zBanco(l)
                const dy = (pts[m + 1] - pts[l + 1]) * talla,
                  dz = zBanco(m) - z
                medir(y, z, j)
                // El máximo del mínimo de dos funciones lineales está en
                // un extremo de la arista o donde las dos se igualan.
                const u = (alto + borde - y - z) / (dy + dz)
                if (u > 0 && u < 1) medir(y + u * dy, z + u * dz, j)
              }
            }
          }
          gl.getExtension('WEBGL_lose_context')?.loseContext()
          return { peor, info, total, poses: poses.length }
        },
        { s, props, indices, poses, talla, alto, borde, ancho, prenda: ZONA.pantalon },
      )
      console.log('Nivel', nivel, 'visitante', k, r)
      assert(r.total > 10000)
      if (r.peor > 1e-5) process.exitCode = 1 // tolerancia de 0,01 mm para las matrices en Float32
      modelo.liberar()
    }
} finally {
  await browser.close()
}
