import './torre-panel.css'

export function montarPanel(lab, configurar) {
  const panel = document.createElement('section')
  panel.id = 'torre'
  panel.setAttribute('aria-label', 'Comparar La Torre')
  panel.innerHTML = `
    <header><strong>La Torre</strong><button type="button" data-modo="clasico">Clásico</button>
      <button type="button" data-modo="experimental">Piloto</button>
    </header>
    <details><summary>Capas y encuadre</summary>
      <div>
        <label><input type="checkbox" name="materiales"> Materiales</label>
        <label><input type="checkbox" name="volumen"> Volumen</label>
        <label><input type="checkbox" name="suelo"> Suelo</label>
        <label><input type="checkbox" name="ambiente"> Entorno</label>
      </div>
      <div data-encuadres>
        <button type="button" data-volver>La esquina</button>
        <button type="button" data-balcones>Balcones</button>
      </div>
    </details>
    <small role="status"></small>`
  document.body.append(panel)
  // La barra puede ocupar de una a tres filas según el ancho y el modo.
  const barra = new ResizeObserver(([entrada]) => {
    panel.style.setProperty('--alto-barra', entrada.contentRect.height + 'px')
  })
  barra.observe(document.getElementById('botones'))
  const estado = panel.querySelector('small')
  const modos = panel.querySelectorAll('[data-modo]')
  const capas = panel.querySelectorAll('input')
  for (const boton of modos) boton.onclick = () => configurar({ modo: boton.dataset.modo })
  for (const capa of capas) {
    capa.onchange = () => configurar({ modo: 'experimental', [capa.name]: capa.checked })
  }
  function encuadrar(balcones = false) {
    lab.levantar(true)
    lab.alternarColor(true)
    lab.alternarHoy(false)
    lab.cam.jump(balcones
      ? { x: 85, z: -164, dist: 23, yaw: -1.1, pitch: .38 }
      : { x: 64, z: -57, dist: 28, yaw: -.6, pitch: .23 })
    lab.pedirCuadro(4)
  }
  panel.querySelector('[data-volver]').onclick = () => encuadrar()
  panel.querySelector('[data-balcones]').onclick = () => encuadrar(true)
  encuadrar()
  return {
    sincronizar(opciones) {
      for (const b of modos) b.setAttribute('aria-pressed', String(b.dataset.modo === opciones.modo))
      for (const c of capas) c.checked = opciones[c.name]
    },
    indicar(epoca, color, hoy, estable) {
      const aviso = epoca !== 1 && epoca !== 5 ? 'Elige 1772 o 1936 en la línea de tiempo.'
        : hoy || color !== 1 ? 'Activa el color histórico.' : estable ? '' : 'Esperando el cambio de vista…'
      if (estado.textContent !== aviso) estado.textContent = aviso
    },
    quitar() { barra.disconnect(); panel.remove() },
  }
}
