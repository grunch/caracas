/**
 * El modo a pie (T60): primera persona por las calles de la época elegida. La cuenta está en src/a-pie.js; acá,
 * la cámara, el teclado, el ratón y los dedos. Mientras dura, la cámara del mapa (src/camara.js) queda en pausa
 * y conserva su vista: al salir se vuelve a ella. `casas()`: las partes de ciudad.pak (o null si no llegaron);
 * `epoca()`: la época que rige (src/epocas.js; 99 sin línea de tiempo). `puentes`: los tramos de los puentes
 * (src/puentes-andar.js): sus tableros se pisan a la altura de la rasante y su cauce no se cruza (#600).
 */
import './mando.css'
import { RADIO_M, VELOCIDAD, choca, entradaDeTeclas, joystick, pasoAPie, puntoDeEntrada, rejillaDeCasas, teclaAjena } from './a-pie.js'
import { crearSuperficie, tramosDePuentes } from './puentes-andar.js'

const OJOS_M = 1.6
const NEAR_M = 0.1
const FOV = 60
const MIRAR_POR_PX = 0.004
const MIRADA_MAX = 1.2
const TECLAS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'Space'])

export function crearModoAPie({ camera, lienzo, ventana = globalThis, cam, coords, suelo, casas, hitos = () => [], puentes = tramosDePuentes(), epoca, pedirCuadro, movimientoReducido, alCambiar = () => {} }) {
  const documento = lienzo.ownerDocument
  const mando = documento?.getElementById('mando-pie')
  const preferencia = documento?.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  const reducir = movimientoReducido ?? (() => preferencia?.matches)
  let fase = 0, intensidad = 0, arranque = 0
  let activo = false
  let estado = null
  let rejilla = null
  let superficie = null
  let epocaDeRejilla = null
  let hitosDeRejilla = null
  let antes = null
  const teclas = new Set()
  const punteros = new Map() // pointerId → { tipo: 'mirar' | 'joystick', inicio, ultimo }

  // las casas y los hitos de la época, y el cauce abierto de sus puentes
  const chocaEn = (x, z) => choca(rejilla, x, z) || superficie.cierra(x, z, RADIO_M)
  function armarRejilla() {
    epocaDeRejilla = epoca()
    hitosDeRejilla = hitos()
    // con las plantas de los hitos: lo visible choca (T33j.7b, I1772-013)
    rejilla = rejillaDeCasas(casas(), epocaDeRejilla, coords.aMundo, hitosDeRejilla)
    superficie = crearSuperficie(puentes, { epoca: epocaDeRejilla, aMundo: coords.aMundo, suelo })
  }
  /** Cambió la época con el paseo en curso: si ahora hay una casa o un cauce donde estaba, sale a donde se pisa. */
  function rearmarRejilla() {
    armarRejilla()
    if (!chocaEn(estado.x, estado.z)) return
    const p = puntoDeEntrada({ x: estado.x, z: estado.z, dist: 0 }, chocaEn)
    estado = { ...estado, x: p.x, z: p.z }
    fase = intensidad = arranque = 0
  }
  function aplicar() {
    // Los dos ojos se desplazan juntos con la mirada. Nunca se modifica la trayectoria.
    const lateral = Math.sin(fase) * 0.012 * intensidad
    const x = estado.x + lateral * Math.cos(estado.rumbo)
    const z = estado.z + lateral * Math.sin(estado.rumbo)
    const y = superficie.alturaEn(estado.x, estado.z) + OJOS_M + Math.sin(2 * fase) * 0.016 * intensidad
    const c = Math.cos(estado.mirada)
    camera.position.set(x, y, z)
    camera.lookAt(x + Math.sin(estado.rumbo) * c, y + Math.sin(estado.mirada), z - Math.cos(estado.rumbo) * c)
    camera.updateMatrixWorld()
  }
  function mirar(dx, dy) {
    estado = { ...estado, rumbo: estado.rumbo + dx * MIRAR_POR_PX, mirada: Math.max(-MIRADA_MAX, Math.min(MIRADA_MAX, estado.mirada - dy * MIRAR_POR_PX)) }
    pedirCuadro(3)
  }

  // --- teclado: en captura, antes que los atajos del mapa (las flechas no mueven el mapa);
  // lo que pasa en un campo de texto o en un diálogo (el visor del plano: flechas para moverlo, Esc para cerrarlo) es suyo ---
  ventana.addEventListener('keydown', (e) => {
    if (!activo || teclaAjena(e)) return
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); salir(); return }
    if (!TECLAS.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    e.stopImmediatePropagation()
    teclas.add(e.code)
    pedirCuadro(3)
  }, { capture: true })
  ventana.addEventListener('keyup', (e) => { teclas.delete(e.code) }, { capture: true })
  function limpiar() {
    teclas.clear()
    punteros.clear()
    fase = intensidad = arranque = 0
    if (mando) mando.lastElementChild.style.transform = ''
    if (activo) pedirCuadro(2)
  }
  ventana.addEventListener('blur', limpiar)
  documento?.addEventListener('visibilitychange', () => { if (documento.hidden) limpiar() })

  // Dentro del disco se mide desde su centro. En el resto de la mitad izquierda, desde el primer contacto.
  function dibujar(p) {
    if (!mando) return
    const radio = mando.clientWidth / 2 - 20
    mando.lastElementChild.style.transform = p ? `translate(${p.lado * radio}px, ${-p.adelante * radio}px)` : ''
  }
  function mover(e) {
    const p = activo && punteros.get(e.pointerId)
    if (!p) return
    if (p.tipo === 'mirar') mirar(e.clientX - p.ultimo.x, e.clientY - p.ultimo.y)
    p.ultimo = { x: e.clientX, y: e.clientY }
    if (p.tipo === 'joystick') {
      p.vector = joystick(p.inicio, p.ultimo, p.radio, 5)
      dibujar(p.vector)
    }
    pedirCuadro(3)
  }
  function soltar(e) {
    if (punteros.get(e.pointerId)?.tipo === 'joystick') dibujar(null)
    punteros.delete(e.pointerId)
  }
  for (const zona of [lienzo, mando].filter(Boolean)) {
    zona.addEventListener('pointerdown', e => {
      if (!activo) return
      const disco = zona === mando
      const quiereAndar = disco || (e.pointerType === 'touch' && e.clientX < lienzo.getBoundingClientRect().width / 2)
      const ocupado = [...punteros.values()].some(p => p.tipo === 'joystick')
      if (disco && ocupado) return
      const tipo = quiereAndar && !ocupado ? 'joystick' : 'mirar'
      const ultimo = { x: e.clientX, y: e.clientY }
      const r = disco && mando.getBoundingClientRect()
      const inicio = disco ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : ultimo
      punteros.set(e.pointerId, { tipo, inicio, ultimo, radio: disco ? r.width / 2 - 20 : undefined })
      zona.setPointerCapture?.(e.pointerId)
      mover(e)
    })
    zona.addEventListener('pointermove', mover)
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(fin, soltar)
  }

  /** Baja a la calle. → false si todavía no llegaron las casas. */
  function entrar() {
    if (activo) return true
    if (!casas()) return false
    armarRejilla()
    const p = puntoDeEntrada(cam.now, chocaEn)
    // de frente a donde miraba el mapa (la cámara orbital mira en la dirección (−sen yaw, −cos yaw))
    estado = { x: p.x, z: p.z, rumbo: -cam.now.yaw, mirada: 0 }
    antes = { near: camera.near, fov: camera.fov }
    camera.near = NEAR_M
    camera.fov = FOV
    camera.updateProjectionMatrix()
    cam.pausar(true)
    activo = true
    if (mando) mando.hidden = false
    aplicar()
    alCambiar(true)
    pedirCuadro(3)
    return true
  }

  /** Vuelve al mapa, con la cámara donde estaba. */
  function salir() {
    if (!activo) return
    activo = false
    limpiar()
    if (mando) mando.hidden = true
    camera.near = antes.near
    camera.fov = antes.fov
    camera.updateProjectionMatrix()
    cam.pausar(false)
    alCambiar(false)
    pedirCuadro(3)
  }

  /** Avanza un cuadro; true si hay que seguir dibujando. */
  function update(dt) {
    if (!activo) return false
    if (epoca() !== epocaDeRejilla || hitos() !== hitosDeRejilla) rearmarRejilla() // cambió la época o llegaron las plantas
    const deTeclas = entradaDeTeclas(teclas)
    const palanca = [...punteros.values()].find((p) => p.tipo === 'joystick')
    const entrada = palanca ? { ...palanca.vector, corre: deTeclas.corre } : deTeclas
    const anda = entrada.adelante !== 0 || entrada.lado !== 0
    // Integral de la rampa de velocidad de 0 a 1 durante 200 ms, independiente de los FPS.
    dt = Math.min(dt, 0.1)
    const previo = arranque
    arranque = anda ? Math.min(0.2, previo + dt) : 0
    const tiempo = dt - (arranque - previo) * (1 - (arranque + previo) / 0.4)
    const antes = estado
    if (anda) {
      // Con Mayús, incluso un cuadro lento se divide en avances menores que el radio.
      const n = Math.max(1, Math.ceil(tiempo * (entrada.corre ? VELOCIDAD.corre : VELOCIDAD.paso) / RADIO_M))
      for (let i = 0; i < n; i++) estado = pasoAPie(estado, entrada, tiempo / n, { choca: chocaEn })
    }
    const metros = Math.hypot(estado.x - antes.x, estado.z - antes.z)
    fase += Math.PI * metros / (entrada.corre ? 1.55 : 0.72)
    const objetivo = Math.min(1, metros / (dt || 1))
    const cambio = dt / 0.14
    intensidad = reducir() ? 0 : intensidad + Math.max(-cambio, Math.min(cambio, objetivo - intensidad))
    aplicar()
    return anda || intensidad > 0
  }

  return {
    entrar, salir, update,
    get activo() { return activo },
    get estado() { return estado && { ...estado } },
  }
}
