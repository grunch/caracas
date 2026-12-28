import { ORIENTACION_DE_HOJA, VISTA_CENTRO } from './arranque.js'

export const accionPlaza = (epoca, dentro) => dentro ? 'Ver crecer la ciudad'
  : epoca < 3 ? 'Explorar el mercado' : 'Explorar la Plaza Bolívar'

/** La diagonal de la manzana, con las arcadas y un borde libre, ocupa unos 134 m.
 * En vertical manda el ancho. En apaisado, el espacio entre la fecha y los mandos. */
export function vistaPlaza(ancho, alto, arriba, abajo) {
  const focal = alto / (2 * Math.tan(Math.PI / 15))
  const dist = Math.max(310, 134 * focal / Math.max(1, ancho), 105 * focal / Math.max(1, alto - arriba - abajo))
  return { x: 7, z: -13, dist, yaw: -.72, pitch: .60 }
}

/** Adonde se vuelve desde la plaza: al valle, con la orientación que se tenía. La de la hoja no cuenta: es la de
 * antes del vuelo de entrada, y con ella se volvería a mirar la ciudad desde arriba. */
export function vistaDeRegreso({ yaw, pitch }) {
  const enLaHoja = yaw === ORIENTACION_DE_HOJA.yaw && pitch === ORIENTACION_DE_HOJA.pitch
  return enLaHoja ? { ...VISTA_CENTRO } : { ...VISTA_CENTRO, yaw, pitch }
}

export function visitaPlaza({ cam, camera, levantar, sinAnimar, alCambiar }) {
  const boton = document.getElementById('visitar-plaza')
  const epocas = document.getElementById('epocas')
  const barra = document.getElementById('botones')
  let activa = false, epoca = 1, anterior, encuadre
  const encuadrar = () => vistaPlaza(innerWidth, innerHeight,
    epocas.getBoundingClientRect().bottom, innerHeight - barra.getBoundingClientRect().top)
  function rotular() { boton.textContent = accionPlaza(epoca, activa) }
  boton.addEventListener('click', () => {
    activa = !activa
    document.body.classList.toggle('en-plaza', activa)
    rotular()
    alCambiar(activa)
    if (activa) {
      anterior = vistaDeRegreso(cam.destino)
      encuadre = encuadrar()
      levantar(true)
    }
    camera.fov = activa ? 24 : 35
    camera.updateProjectionMatrix()
    const destino = activa ? encuadre : anterior
    if (sinAnimar.matches) cam.jump(destino)
    else cam.volarA(destino, 1.6)
  })
  // Una rotación del teléfono no debe deshacer una búsqueda o un gesto posterior.
  const reajustar = () => {
    if (!activa || document.body.classList.contains('modo')) return
    if (!Object.keys(encuadre).every(k => Math.abs(cam.destino[k] - encuadre[k]) < .001)) return
    const nueva = encuadrar()
    if (nueva.dist === encuadre.dist) return
    encuadre = nueva
    if (cam.volando && !sinAnimar.matches) cam.volarA(nueva, 1.6)
    else cam.jump(nueva)
  }
  addEventListener('resize', reajustar)
  const observador = new ResizeObserver(() => {
    // en el teléfono la barra ocupa de una a tres filas: la leyenda se apoya encima (index.html)
    document.body.style.setProperty('--alto-botones', `${barra.offsetHeight}px`)
    reajustar()
  })
  observador.observe(epocas)
  observador.observe(barra)
  return actual => {
    if (epoca !== actual) { epoca = actual; rotular() }
  }
}
