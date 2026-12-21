import { mediana, percentil } from '../../tools/rendimiento/rendimiento-lib.mjs'
import vistas from './torre-vistas.json' with { type: 'json' }

// La misma esquina y dirección en los dos cortes. readPixels espera a la GPU.
// Cada vuelta incluye el regreso al mapa para detectar acumulación de recursos.
export async function recorrerTorre({ pagina, esperar, medirVista, cuadros }) {
  const inicio = { x: 51.86551354512957, z: -36.86640791506327, yaw: -0.9618462494418691 }
  const pasos = []
  for (let vuelta = 1; vuelta <= 3; vuelta++) {
    await pagina.evaluate(v => {
      window.lab.cam.jump({ ...v, dist: 40, pitch: 0.3 })
      document.getElementById('caminar').click()
    }, inicio)
    await esperar('la calle', { activo: () => window.lab.aPie.activo })
    await pagina.waitForTimeout(1500)
    const tramo = await pagina.evaluate(async n => {
      const { aPie, renderer, pedirCuadro } = window.lab
      const gl = renderer.getContext(), pixel = new Uint8Array(4)
      const desde = aPie.estado, tiempos = []
      const tecla = tipo => window.dispatchEvent(new KeyboardEvent(tipo, { code: 'KeyW' }))
      tecla('keydown')
      try {
        for (let i = 0; i < n; i++) {
          pedirCuadro(1)
          const t = performance.now()
          await new Promise(ok => requestAnimationFrame(ok))
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          tiempos.push(performance.now() - t)
        }
      } finally { tecla('keyup') }
      const hasta = aPie.estado
      if (Math.hypot(hasta.x - desde.x, hasta.z - desde.z) < 0.01) throw Error('Sin avance')
      renderer.info.autoReset = false
      renderer.info.reset()
      pedirCuadro(2)
      await new Promise(ok => requestAnimationFrame(ok))
      const { calls, triangles } = renderer.info.render
      renderer.info.autoReset = true
      const { geometries, textures } = renderer.info.memory
      aPie.salir()
      return { desde, hasta, tiempos, calls, triangles, geometries, textures }
    }, cuadros)
    pasos.push({ vuelta, ...tramo, mediana: mediana(tramo.tiempos), p90: percentil(tramo.tiempos, 0.9),
      regreso: await medirVista(vistas.torre_intermedia) })
  }
  return { inicio, pasos }
}

// Las máscaras y las hojas finas pueden empezar antes del salto o encadenarse
// después. Esperar un intervalo completo sin actividad del plano, incluso en 4G.
export function vigilarPlano(pagina) {
  const pendientes = new Set()
  let cambios = 0
  const inicio = pedido => {
    if (!new URL(pedido.url()).pathname.includes('/plano/')) return
    pendientes.add(pedido)
    cambios++
  }
  const fin = pedido => { if (pendientes.delete(pedido)) cambios++ }
  pagina.on('request', inicio)
  pagina.on('requestfinished', fin)
  pagina.on('requestfailed', fin)
  return async plazo => {
    const limite = Date.now() + plazo
    try {
      while (Date.now() < limite) {
        const antes = cambios
        await pagina.waitForTimeout(500)
        if (!pendientes.size && antes === cambios) return
      }
      throw Error('El plano no se estabilizó. Pendientes: ' + [...pendientes].map(p => p.url()).join(', '))
    } finally {
      pagina.off('request', inicio)
      pagina.off('requestfinished', fin)
      pagina.off('requestfailed', fin)
    }
  }
}
