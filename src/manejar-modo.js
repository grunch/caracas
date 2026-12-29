/**
 * El modo manejar (T62): el vehículo de la época por las calles, sin atravesar las casas (las mismas huellas que a
 * pie, src/a-pie.js). La cuenta está en src/manejar.js. Teclas: W/S o ↑/↓ acelera y frena, A/D o ←/→ gira, V
 * cambia la vista (afuera o cabina), B toca la bocina, O prende o apaga el sonido (la M es de los nombres del mapa), N cambia de vehículo, Q y E
 * cambian el año (y con él el vehículo), Esc vuelve al mapa. El sonido se sintetiza con WebAudio: sin archivos.
 * `puentes`: los tramos de los puentes (src/puentes-andar.js): se cruzan por el tablero, a su altura, y no por el
 * cauce (#600). `pisos()`, `hoja` y `U`, como a pie (src/pisada.js): las cuatro ruedas apoyan en el piso que se ve, el
 * pavimento de la plaza o la calle con la malla que la dibuja, y el vehículo se inclina con ellas.
 */
import { Group, ShaderMaterial } from 'three'
import { armarVehiculo } from './autos.js'
import { dibujarPalanca, iniciarPalanca, moverPalanca } from './mando.js'
import { choca, pasoPeatonal, puntoDeEntrada, rejillaDeCasas, teclaAjena } from './a-pie.js'
import { tramosDePuentes } from './puentes-andar.js'
import { acercarAlza, crearPisada } from './pisada.js'
import { apoyoDeRuedas, camaraDeCoche, chocaVehiculo, entradaDeManejo, otroVehiculo, pasoEnCoche, ruedasDe, sonidoDe, vehiculoDeEpoca } from './manejar.js'

const FOV = 55
const TECLAS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'])
const AÑO = Object.freeze({ KeyQ: -1, KeyE: 1 })

// desde el sol, en el mapa de sombras propio (src/acabado.js): solo la profundidad de cada pieza (como la avioneta)
const PROFUNDIDAD = new ShaderMaterial({
  vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
})

/** Modelo de la época orientado hacia −z. Comparte materiales con el resto de la flota. */
export function crearVehiculo(v) {
  const g = new Group()
  armarVehiculo(g, v, PROFUNDIDAD)
  return g
}

/** El sonido del vehículo, sintetizado (WebAudio). `crearContexto` se inyecta en los tests. */
export function crearSonido(crearContexto = () => new (globalThis.AudioContext ?? globalThis.webkitAudioContext)()) {
  let ctx = null
  let motor = null
  let tiempoCasco = 0
  let prendido = true
  const ruido = () => {
    const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.05), ctx.sampleRate)
    const d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
    return b
  }
  function tono(tipo, frecuencias, duracion, volumen) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = tipo
    frecuencias.forEach((f, i) => o.frequency.setValueAtTime(f, ctx.currentTime + (duracion * i) / frecuencias.length))
    g.gain.setValueAtTime(volumen, ctx.currentTime)
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + duracion)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + duracion)
  }
  return {
    arrancar() {
      if (ctx) return
      try { ctx = crearContexto() } catch { ctx = null }
    },
    parar() {
      motor?.osc.stop()
      motor = null
      ctx?.close?.()
      ctx = null
    },
    alternar() { prendido = !prendido; if (!prendido && motor) motor.gain.gain.value = 0; return prendido },
    get prendido() { return prendido },
    /** Cada cuadro: el motor a su frecuencia, o los cascos a su ritmo. */
    actualizar(v, velocidad, dt) {
      if (!ctx) return
      const s = sonidoDe(v, velocidad)
      if (v.traccion === 'motor') {
        if (!motor) {
          const osc = ctx.createOscillator()
          const filtro = ctx.createBiquadFilter()
          const gain = ctx.createGain()
          osc.type = 'sawtooth'
          filtro.type = 'lowpass'
          filtro.frequency.value = 420
          osc.connect(filtro).connect(gain).connect(ctx.destination)
          osc.start()
          motor = { osc, gain }
        }
        motor.osc.frequency.value = s.frecuencia
        motor.gain.gain.value = prendido ? s.ganancia : 0
        return
      }
      if (motor) { motor.osc.stop(); motor = null }
      if (!prendido || !s.cascosPorSegundo) return
      tiempoCasco += dt
      if (tiempoCasco < 1 / s.cascosPorSegundo) return
      tiempoCasco = 0
      const fuente = ctx.createBufferSource()
      const filtro = ctx.createBiquadFilter()
      const gain = ctx.createGain()
      fuente.buffer = ruido()
      filtro.type = 'bandpass'
      filtro.frequency.value = 900 + Math.random() * 400
      gain.gain.value = s.ganancia
      fuente.connect(filtro).connect(gain).connect(ctx.destination)
      fuente.start()
    },
    /** La bocina: la corneta de dos tonos del Ford T, la del V8, o un relincho si es de tiro. */
    bocina(v) {
      if (!ctx || !prendido) return
      if (v.id === 'ford-t') tono('square', [330, 420, 520, 420], 0.7, 0.12)
      else if (v.traccion === 'motor') tono('sawtooth', [440, 554], 0.45, 0.1)
      else tono('sawtooth', [880, 980, 820, 700, 560], 0.8, 0.06)
    },
  }
}

export function crearModoManejar({ camera, lienzo, ventana = globalThis, cam, escena, coords, suelo, casas, hitos = () => undefined, puentes = tramosDePuentes(), pisos = () => [], hoja = null, U = null, epoca, pedirCuadro, cambiarEpoca = () => {}, alCambiar = () => {}, sonido = crearSonido() }) {
  let activo = false
  let estado = null
  let vehiculo = null
  let malla = null
  let vista = 'afuera'
  let rejilla = null
  let superficie = null
  let paso = null
  let pisada = null
  let pisosPuestos = null
  let alzas = null // lo que cada rueda ya subió de la calle al piso del hito
  let epocaDeRejilla = null
  let hitosDeRejilla
  let antes = null
  const teclas = new Set()
  const documento = lienzo.ownerDocument
  const mando = documento?.getElementById('mando-pie')
  let palanca = null
  let chocaHuella = null
  /** La huella del vehículo (sus medidas y su rumbo; sin rumbo, el del estado) contra las casas de la época. */
  const chocaEn = (x, z, rumbo = estado?.rumbo ?? 0) => chocaHuella(x, z, rumbo)
  /** Si la huella pisa una casa (otra época, otro vehículo), lo corre a la calle libre más cercana. */
  function reubicar() {
    if (estado && chocaEn(estado.x, estado.z)) estado = { ...estado, ...puntoDeEntrada({ ...estado, dist: 0 }, chocaEn), velocidad: 0 }
  }

  /** Saca el vehículo de la escena y suelta sus geometrías (los materiales son de toda la flota: quedan). */
  function sacarVehiculo() {
    if (!malla) return
    escena.remove(malla)
    malla.traverse((o) => o.geometry?.dispose())
    malla = null
  }
  function ponerVehiculo(v) {
    sacarVehiculo()
    vehiculo = v
    chocaHuella = chocaVehiculo(v, (x, z, radio) => choca(rejilla, x, z, radio) || superficie.cierra(x, z, radio))
    reubicar()
    malla = crearVehiculo(v)
    escena.add(malla)
    alCambiar(true, v)
  }
  function armarRejilla() {
    epocaDeRejilla = epoca()
    hitosDeRejilla = hitos()
    rejilla = rejillaDeCasas(casas(), epocaDeRejilla, coords.aMundo, hitosDeRejilla)
    pisosPuestos = pisos()
    pisada = crearPisada({ puentes, pisos: pisosPuestos, epoca: epocaDeRejilla, aMundo: coords.aMundo, suelo, hoja, U })
    superficie = pisada.superficie
    paso = pasoPeatonal(rejilla, superficie)
    reubicar()
  }
  /** Pone el vehículo sobre sus ruedas, tras `dt` segundos y `metros` andados, y la cámara con él. Sin `dt`, ya están en su piso. */
  function aplicar(dt = Infinity, metros = 0) {
    const ruedas = ruedasDe(vehiculo, estado)
    alzas = ruedas.map(({ x, z }, i) => acercarAlza(alzas?.[i] ?? 0, pisada.alzaEn(x, z), dt, metros))
    const { y, cabeceo, ladeo } = apoyoDeRuedas(vehiculo, ruedas.map((rueda, i) => superficie.alturaDeRueda(rueda, estado) + alzas[i]))
    malla.position.set(estado.x, y, estado.z)
    malla.rotation.set(cabeceo, -estado.rumbo, ladeo, 'YXZ') // primero el rumbo; la inclinación, en sus propios ejes
    malla.visible = vista === 'afuera'
    const { ojo, mira } = camaraDeCoche(estado, vista, () => y, vehiculo)
    camera.position.set(ojo.x, ojo.y, ojo.z)
    camera.lookAt(mira.x, mira.y, mira.z)
    camera.updateMatrixWorld()
  }

  ventana.addEventListener('keydown', (e) => {
    // los campos, los diálogos y Espacio sobre un botón con foco son de ellos (el mismo criterio que a pie y en avión)
    if (!activo || teclaAjena(e) || e.ctrlKey || e.metaKey || e.altKey) return
    const propia = () => { e.preventDefault(); e.stopImmediatePropagation() }
    if (e.code === 'Escape') { propia(); salir(); return }
    if (e.code in AÑO) { propia(); if (!e.repeat) cambiarEpoca(AÑO[e.code]); return }
    if (e.code === 'KeyV') { propia(); if (!e.repeat) vista = vista === 'afuera' ? 'cabina' : 'afuera'; pedirCuadro(3); return }
    if (e.code === 'KeyB') { propia(); if (!e.repeat) sonido.bocina(vehiculo); return }
    if (e.code === 'KeyO') { propia(); if (!e.repeat) sonido.alternar(); return }
    if (e.code === 'KeyN') { propia(); if (!e.repeat) ponerVehiculo(otroVehiculo(vehiculo.id, epoca())); return }
    if (!TECLAS.has(e.code)) return
    propia()
    teclas.add(e.code)
  }, { capture: true })
  ventana.addEventListener('keyup', (e) => { teclas.delete(e.code) }, { capture: true })
  function centrar() {
    if (!palanca) return
    palanca = null
    dibujarPalanca(mando)
  }
  function limpiar() {
    teclas.clear()
    centrar()
  }
  ventana.addEventListener('blur', limpiar)
  documento?.addEventListener('visibilitychange', () => { if (documento.hidden) limpiar() })

  function mover(e) {
    if (palanca?.id !== e.pointerId) return
    moverPalanca(mando, palanca, e)
    pedirCuadro(3)
  }
  function soltar(e) {
    if (palanca?.id === e.pointerId) centrar()
  }
  for (const zona of [lienzo, mando].filter(Boolean)) {
    zona.addEventListener('pointerdown', e => {
      if (!activo || palanca || (zona === lienzo && e.pointerType !== 'touch')) return
      // en el lienzo, sin zona muerta: una corrección de pocos píxeles también gira
      palanca = { id: e.pointerId, ...iniciarPalanca(e, zona === mando ? mando : null, 0) }
      zona.setPointerCapture?.(e.pointerId)
      mover(e)
    })
    zona.addEventListener('pointermove', mover)
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) zona.addEventListener(fin, soltar)
  }

  /** Sube al vehículo de la época, en la calle libre más cercana a donde mira el mapa. → false sin las casas. */
  function entrar() {
    if (activo) return true
    if (!casas()) return false
    estado = null
    armarRejilla()
    const rumbo = -cam.now.yaw
    ponerVehiculo(vehiculoDeEpoca(epoca()))
    const p = puntoDeEntrada(cam.now, (x, z) => chocaEn(x, z, rumbo))
    estado = { x: p.x, z: p.z, rumbo, velocidad: 0 }
    antes = { near: camera.near, fov: camera.fov }
    camera.near = 0.2
    camera.fov = FOV
    camera.updateProjectionMatrix()
    cam.pausar(true)
    sonido.arrancar()
    activo = true
    if (mando) {
      mando.setAttribute('aria-label', 'Dirección del vehículo')
      mando.hidden = false
    }
    aplicar()
    pedirCuadro(3)
    return true
  }

  function salir() {
    if (!activo) return
    activo = false
    limpiar()
    if (mando) mando.hidden = true
    sacarVehiculo()
    sonido.parar()
    camera.near = antes.near
    camera.fov = antes.fov
    camera.updateProjectionMatrix()
    cam.pausar(false)
    alCambiar(false, null)
    pedirCuadro(3)
  }

  function update(dt) {
    if (!activo) return false
    if (epoca() !== epocaDeRejilla) {
      armarRejilla()
      const deLaEpoca = vehiculoDeEpoca(epoca())
      if (deLaEpoca.desde > vehiculo.desde || vehiculo.desde > epoca()) ponerVehiculo(deLaEpoca) // Q/E: el de ese año
    } else if (hitos() !== hitosDeRejilla || pisos() !== pisosPuestos) armarRejilla()
    const dedo = palanca?.vector
    const entrada = dedo ? { acelera: dedo.adelante, girar: dedo.lado } : entradaDeManejo(teclas)
    const desde = estado
    estado = pasoEnCoche(estado, entrada, dt, vehiculo, { choca: chocaEn })
    sonido.actualizar(vehiculo, estado.velocidad, dt)
    aplicar(dt, Math.hypot(estado.x - desde.x, estado.z - desde.z))
    return true
  }

  return {
    entrar, salir, update,
    get activo() { return activo },
    get pasoPeatonal() { return activo ? paso : null },
    get estado() { return estado && { ...estado } },
    get vehiculo() { return vehiculo },
    get vista() { return vista },
    /** km/h, para el cartel. */
    get kmh() { return estado ? Math.round(Math.abs(estado.velocidad) * 3.6) : 0 },
  }
}
