import { CAMARAS, EPOCAS } from '../../tools/capturas-referencia-lib.mjs'
import { crearMuestra, encuadrar } from './muestra.js'
import './laboratorio.css'

const controles = `
  <header>
    <div>
      <small>Caracas · Estudio de fachada</small>
      <h1 id="titulo-muestra" tabindex="-1" autofocus>Laboratorio de materiales</h1>
      <p></p>
    </div>
    <button type="button" aria-label="Volver a la ciudad" title="Volver a la ciudad (Esc)">×</button>
  </header>
  <footer>
    <div role="group" aria-label="Acabado">
      <button data-modo="clasico">Clásico</button>
      <button data-modo="experimental">Experimental</button>
    </div>
    <fieldset>
      <legend class="solo-lector">Tratamientos experimentales</legend>
      <label><input type="checkbox" name="luz">Luz</label>
      <label><input type="checkbox" name="tejas">Tejas</label>
      <label><input type="checkbox" name="friso">Friso</label>
    </fieldset>
    <select aria-label="Cámara">
      <option value="aerea">Aérea</option>
      <option value="oblicua">Oblicua</option>
      <option value="intermedia">Intermedia</option>
      <option value="a-pie">A pie</option>
    </select>
  </footer>`

export function abrirLaboratorio(visor, params, alCerrar) {
  const { renderer, scene, camera, graficos, minimo, liviano, pedirCuadro } = visor
  const perfil = minimo ? 'minimo' : liviano ? 'liviano' : 'completo'
  const semilla = Number(params.get('semilla') ?? 1) >>> 0
  const camara = camera.clone()
  const muestra = crearMuestra({
    cielo: scene.children.find(o => o.isHemisphereLight),
    sol: scene.children.find(o => o.isDirectionalLight),
    semilla, perfil,
  })
  const panel = document.createElement('dialog')
  panel.id = 'laboratorio'
  panel.setAttribute('aria-labelledby', 'titulo-muestra')
  panel.innerHTML = controles
  const datos = panel.querySelector('p')
  const selector = panel.querySelector('select')
  const botones = panel.querySelectorAll('[data-modo]')
  const casillas = panel.querySelectorAll('input')
  const estado = { modo: graficos.modo, camara: 'oblicua', luz: true, tejas: true, friso: true }

  function configurar(cambios) {
    if (Object.hasOwn(CAMARAS, cambios.camara)) estado.camara = cambios.camara
    if (['clasico', 'experimental'].includes(cambios.modo)) estado.modo = cambios.modo
    const experimental = estado.modo === 'experimental'
    selector.value = estado.camara
    for (const boton of botones) boton.setAttribute('aria-pressed', boton.dataset.modo === estado.modo)
    for (const casilla of casillas) {
      if (typeof cambios[casilla.name] === 'boolean') estado[casilla.name] = cambios[casilla.name]
      casilla.checked = experimental && estado[casilla.name]
      casilla.disabled = !experimental
    }
    muestra.aplicar(experimental ? estado : {})
    pedirCuadro()
  }

  function dibujar() {
    if (!panel.open) return
    const año = EPOCAS.find(e => e.indice === visor.lineaDeTiempo?.actual)?.año ?? 'Sin época'
    const texto = `${año} · ${perfil} · Semilla ${semilla} · Frente 8 m`
    if (datos.textContent !== texto) datos.textContent = texto
    camara.aspect = camera.aspect
    encuadrar(camara, estado.camara)
    const sombras = renderer.shadowMap.enabled
    try {
      renderer.shadowMap.enabled = !minimo && estado.modo === 'experimental' && estado.luz
      renderer.render(muestra.escena, camara)
    } finally {
      renderer.shadowMap.enabled = sombras
    }
  }
  function cerrar() {
    if (!panel.isConnected) return
    panel.close()
    panel.remove()
    alCerrar()
    muestra.liberar()
    pedirCuadro()
  }

  for (const boton of botones) boton.onclick = () => configurar({ modo: boton.dataset.modo })
  for (const casilla of casillas) casilla.onchange = () => configurar({ [casilla.name]: casilla.checked })
  selector.onchange = () => configurar({ camara: selector.value })
  panel.querySelector('header button').onclick = cerrar
  panel.onkeydown = e => e.stopPropagation()
  panel.onclose = cerrar
  document.body.append(panel)
  panel.showModal()
  configurar({ camara: params.get('camara') })
  return { escena: muestra.escena, camara, configurar, dibujar, cerrar }
}
