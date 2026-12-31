// node tests/e2e/figuras.mjs http://localhost:5497 siluetas salida.png
// Abrir una página vacía del servidor Vite. Solo se cargan las mallas a comparar.
import { chromium } from 'playwright'
import { argumentosDeChromium } from './capturas-referencia-pagina.mjs'

const [url, etapa, salida] = process.argv.slice(2)
const etapas = ['simples', 'siluetas', 'vestuario', 'paso', 'asiento']
if (!url || !salida || !etapas.includes(etapa)) throw Error('Se esperan URL, etapa y PNG')
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })
try {
  const pagina = await navegador.newPage({ viewport: { width: 1120, height: 590 } })
  await pagina.route('**/estudio-1911', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"></body>' }))
  await pagina.goto(new URL('/estudio-1911', url).href)
  await pagina.evaluate(async nivel => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { figuras } = await import('/src/graficos/figuras.js')
    const { silueta } = await import('/src/graficos/personas/siluetas.js')
    const render = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    render.setSize(innerWidth, innerHeight)
    document.body.append(render.domElement)
    const escena = new T.Scene()
    escena.background = new T.Color(0xe9e5da)
    const sol = new T.DirectionalLight(0xfff5dd, 2.2)
    sol.position.set(-3, 5, 4)
    escena.add(sol, new T.HemisphereLight(0xfffaff, 0xb4a493, 1.9))
    const camara = new T.OrthographicCamera(-2.19, 2.19, 1.154, -1.154, .1, 20)
    camara.position.set(0, .9, 6)
    camara.lookAt(0, .9, 0)
    const simples = figuras(escena)
    simples.iniciar()
    // El mismo encuadre y las mismas dos tallas en las tres orientaciones.
    for (const k of [0, 1]) for (const [j, giro] of [0, Math.PI / 2, Math.PI].entries()) {
      const x = nivel === 4 ? [-1.90, -1.42, -.67, -.08, .50, 1.74][k * 3 + j] : (k * 3 + j - 2.5) * .7
      if (!nivel) {
        simples.actor({ k, tipo: 'persona' }, 4, x, 0, 0, giro, 0, 0, 0)
        continue
      }
      const g = silueta(Boolean(k), true)
      const material = new T.MeshStandardMaterial({ color: 0xaa876b, roughness: .8 })
      if (nivel >= 2) {
        const { vestir, tonos } = await import('/src/graficos/personas/vestuario.js')
        vestir(g)
        const paleta = tonos(k)
        const tintes = ['piel', 'pelo', 'saco', 'pantalon'].map(t => new T.Color(paleta[t]))
        const { color, zona } = g.attributes
        for (let i = 0; i < zona.count; i++) {
          const tinte = tintes[zona.getX(i)]
          if (tinte) new T.Color().fromBufferAttribute(color, i).multiply(tinte).toArray(color.array, i * 3)
        }
        material.color.setHex(0xffffff)
        material.vertexColors = true
        material.onBeforeCompile = shader => {
          shader.vertexShader = 'attribute float acabado; varying float mate;\n' +
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n mate = acabado;')
          shader.fragmentShader = 'varying float mate;\n' +
            shader.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mate;')
        }
      }
      if (nivel >= 3) {
        const { poseHumana, ciclo, muestra } = await import('/src/graficos/personas/ciclos.js')
        const matrices = nivel === 3 ? muestra(ciclo('paseo'), .42)
          : poseHumana({ asiento: 1, falda: Boolean(k), alturaAsiento: .45 / (.93 + .025 * k) })
        const { position, hueso, peso } = g.attributes
        for (let i = 0; i < position.count; i++) {
          const v = new T.Vector3().fromBufferAttribute(position, i)
          const a = v.clone().applyMatrix4(matrices[hueso.getX(i)]).multiplyScalar(peso.getX(i))
          a.addScaledVector(v.applyMatrix4(matrices[hueso.getY(i)]), peso.getY(i))
          position.setXYZ(i, a.x, a.y, a.z)
        }
        g.computeVertexNormals()
      }
      const persona = new T.Mesh(g, material)
      persona.scale.setScalar(.93 + .025 * k)
      persona.position.x = x
      persona.rotation.y = giro
      escena.add(persona)
    }
    simples.terminar()
    render.render(escena, camara)
    if (!render.info.render.triangles) throw Error('Vista vacía')
  }, etapas.indexOf(etapa))
  await pagina.screenshot({ path: salida })
} finally {
  await navegador.close()
}
