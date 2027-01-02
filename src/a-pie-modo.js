/**
 * El modo a pie (T60): primera persona por las calles de la época elegida. La cuenta está en src/a-pie.js; acá,
 * la cámara, el teclado, el ratón y los dedos. Mientras dura, la cámara del mapa (src/camara.js) queda en pausa
 * y conserva su vista: al salir se vuelve a ella. `casas()`: las partes de ciudad.pak (o null si no llegaron);
 * `epoca()`: la época que rige (src/epocas.js; 99 sin línea de tiempo). `puentes`: los tramos de los puentes
 * (src/puentes-andar.js): sus tableros se pisan a la altura de la rasante y su cauce no se cruza (#600). `pisos()`: los
 * de los hitos (src/hitos/pisos.js, o vacío si no llegaron). Los ojos van a OJOS_M de lo que se ve bajo los pies: el piso
 * del hito o, en la calle, el suelo con la malla que lo dibuja (`hoja` y `U`), que se aparta decímetros del relieve.
 */
import { dibujarPalanca, iniciarPalanca, moverPalanca } from './mando.js'
import { RADIO_M, VELOCIDAD, choca, entradaDeTeclas, pasoAPie, pasoPeatonal, puntoDeEntrada, rejillaDeCasas, teclaAjena } from './a-pie.js'
import { tramosDePuentes } from './puentes-andar.js'
import { acercarAlza, crearPisada } from './pisada.js'
import { crearSubirse } from './tranvias-mov/subirse.js'

const OJOS_M = 1.6 // los de una persona de 1,70 m
const NEAR_M = 0.1
const FOV = 60
const MIRAR_POR_PX = 0.004
const MIRADA_MAX = 1.2
const PASO_AL_COCHE_S = 0.55 // lo que tarda la vista en ir de la calle al asiento, o al revés
const MEDIA_VUELTA_S = 2 // y en voltearse con el respaldo, al final de la línea
const TECLAS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'Space'])

export function crearModoAPie({ camera, lienzo, ventana = globalThis, cam, coords, suelo, casas, hitos = () => [], puentes = tramosDePuentes(), pisos = () => [], hoja = null, U = null, epoca, pedirCuadro, movimientoReducido, alCambiar = () => {} }) {
  const documento = lienzo.ownerDocument
  const mando = documento?.getElementById('mando-pie')
  const preferencia = documento?.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  const reducir = movimientoReducido ?? (() => preferencia?.matches)
  let fase = 0, intensidad = 0, arranque = 0
  let activo = false
  let estado = null
  let rejilla = null
  let superficie = null
  let paso = null
  let epocaDeRejilla = null
  let hitosDeRejilla = null
  let pisada = null
  let pisosPuestos = null
  let alza = 0 // lo que la vista ya subió del suelo al piso del hito
  let antes = null
  let asiento = null // a bordo del tranvía: dónde van los ojos
  let puestoAntes = null
  let salto = null // de dónde viene la vista al subir, bajar o cambiar de puesto: { x, y, z, giro, queda, dura }
  const teclas = new Set()
  const punteros = new Map() // pointerId → { tipo: 'mirar' | 'joystick', inicio, ultimo }

  // las casas y los hitos de la época, y el cauce abierto de sus puentes
  const chocaEn = (x, z) => choca(rejilla, x, z) || superficie.cierra(x, z, RADIO_M)
  const tranvia = crearSubirse({ documento, libre: (x, z) => !chocaEn(x, z), pedirCuadro })
  function armarRejilla() {
    epocaDeRejilla = epoca()
    hitosDeRejilla = hitos()
    // con las plantas de los hitos: lo visible choca (T33j.7b, I1772-013)
    rejilla = rejillaDeCasas(casas(), epocaDeRejilla, coords.aMundo, hitosDeRejilla)
    pisosPuestos = pisos()
    pisada = crearPisada({ puentes, pisos: pisosPuestos, epoca: epocaDeRejilla, aMundo: coords.aMundo, suelo, hoja, U })
    superficie = pisada.superficie
    paso = pasoPeatonal(rejilla, superficie)
  }
  /** Cambió la época con el paseo en curso: si ahora hay una casa o un cauce donde estaba, sale a donde se pisa. */
  function rearmarRejilla() {
    armarRejilla()
    if (!asiento) despejar()
  }
  function despejar() {
    if (!chocaEn(estado.x, estado.z)) return
    const p = puntoDeEntrada({ x: estado.x, z: estado.z, dist: 0 }, chocaEn)
    estado = { ...estado, x: p.x, z: p.z }
    fase = intensidad = arranque = 0
  }
  function aplicar() {
    // Los dos ojos se desplazan juntos con la mirada. Nunca se modifica la trayectoria.
    const lateral = Math.sin(fase) * 0.012 * intensidad
    const k = porSoltar()
    const rumbo = estado.rumbo + k * (salto?.giro ?? 0)
    const pie = ojos()
    const x = pie.x + lateral * Math.cos(rumbo) + k * (salto?.x ?? 0)
    const z = pie.z + lateral * Math.sin(rumbo) + k * (salto?.z ?? 0)
    const y = pie.y + Math.sin(2 * fase) * 0.016 * intensidad + k * (salto?.y ?? 0)
    const c = Math.cos(estado.mirada)
    camera.position.set(x, y, z)
    camera.lookAt(x + Math.sin(rumbo) * c, y + Math.sin(estado.mirada), z - Math.cos(rumbo) * c)
    camera.updateMatrixWorld()
  }
  /** Cuánto falta (1…0) para que la vista termine de llegar. */
  function porSoltar() {
    const parte = salto ? salto.queda / salto.dura : 0
    return parte * parte * (3 - 2 * parte)
  }
  const ojos = () => asiento ?? { x: estado.x, y: superficie.alturaEn(estado.x, estado.z) + alza + OJOS_M, z: estado.z }
  /** La vista pasa a otro lugar sin corte: guarda de dónde viene y lo va soltando. */
  function saltar(desde, rumboAntes, dura = PASO_AL_COCHE_S) {
    const a = ojos()
    const giro = Math.atan2(Math.sin(rumboAntes - estado.rumbo), Math.cos(rumboAntes - estado.rumbo))
    salto = reducir() ? null : { x: desde.x - a.x, y: desde.y - a.y, z: desde.z - a.z, giro, queda: dura, dura }
  }
  /** El tranvía en este cuadro; true si se va a bordo. */
  function viajar(dt) {
    // de donde está la vista de verdad, aunque venga a mitad de otro cambio
    const [desde, rumboAntes, eraABordo] = [camera.position.clone(), estado.rumbo + porSoltar() * (salto?.giro ?? 0), Boolean(asiento)]
    if (salto) salto = salto.queda > dt ? { ...salto, queda: salto.queda - dt } : null
    const v = tranvia.update(estado)
    if (!v) return false
    if (v.ojos) {
      const cambia = v.mira !== null || tranvia.puesto !== puestoAntes
      puestoAntes = tranvia.puesto
      asiento = v.ojos
      estado = { ...estado, x: v.ojos.x, z: v.ojos.z, rumbo: v.mira ?? estado.rumbo + v.giro, ...(v.mira === null ? {} : { mirada: 0 }) }
      if (cambia) saltar(desde, rumboAntes, v.mira !== null && eraABordo ? MEDIA_VUELTA_S : PASO_AL_COCHE_S)
      fase = intensidad = arranque = 0
      return true
    }
    asiento = puestoAntes = null
    if (v.bajada) estado = { ...estado, ...v.bajada }
    despejar() // también al bajar: entre la tecla y este cuadro pudo llegar la planta de un hito
    alza = pisada.alzaEn(estado.x, estado.z)
    saltar(desde, rumboAntes)
    return false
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
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (tranvia.tecla(e)) { e.preventDefault(); e.stopImmediatePropagation(); return }
    if (!TECLAS.has(e.code)) return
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
    dibujarPalanca(mando)
    if (activo) pedirCuadro(2)
  }
  ventana.addEventListener('blur', limpiar)
  documento?.addEventListener('visibilitychange', () => { if (documento.hidden) limpiar() })

  function mover(e) {
    const p = activo && punteros.get(e.pointerId)
    if (!p) return
    if (p.tipo === 'mirar') {
      mirar(e.clientX - p.ultimo.x, e.clientY - p.ultimo.y)
      p.ultimo = { x: e.clientX, y: e.clientY }
    } else moverPalanca(mando, p, e)
    pedirCuadro(3)
  }
  function soltar(e) {
    if (punteros.get(e.pointerId)?.tipo === 'joystick') dibujarPalanca(mando)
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
      punteros.set(e.pointerId, { tipo, ...iniciarPalanca(e, disco ? mando : null) })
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
    alza = pisada.alzaEn(estado.x, estado.z)
    antes = { near: camera.near, fov: camera.fov }
    camera.near = NEAR_M
    camera.fov = FOV
    camera.updateProjectionMatrix()
    cam.pausar(true)
    activo = true
    if (mando) {
      mando.setAttribute('aria-label', 'Dirección de la caminata')
      mando.hidden = false
    }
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
    tranvia.salir()
    asiento = salto = puestoAntes = null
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
    if (epoca() !== epocaDeRejilla || hitos() !== hitosDeRejilla || pisos() !== pisosPuestos) rearmarRejilla() // cambió la época o llegaron las plantas y los pisos
    if (viajar(Math.min(dt, 0.1))) {
      aplicar()
      return true
    }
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
      // Avances de hasta medio radio para no saltar el borde del cauce al correr con pocos cuadros por segundo.
      const n = Math.max(1, Math.ceil(tiempo * (entrada.corre ? VELOCIDAD.corre : VELOCIDAD.paso) / (RADIO_M / 2)))
      for (let i = 0; i < n; i++) estado = pasoAPie(estado, entrada, tiempo / n, { choca: chocaEn })
    }
    const metros = Math.hypot(estado.x - antes.x, estado.z - antes.z)
    fase += Math.PI * metros / (entrada.corre ? 1.55 : 0.72)
    const objetivo = Math.min(1, metros / (dt || 1))
    const cambio = dt / 0.14
    intensidad = reducir() ? 0 : intensidad + Math.max(-cambio, Math.min(cambio, objetivo - intensidad))
    const meta = pisada.alzaEn(estado.x, estado.z)
    alza = acercarAlza(alza, meta, dt)
    const sube = alza !== meta
    aplicar()
    return anda || intensidad > 0 || sube || Boolean(salto)
  }

  return {
    entrar, salir, update,
    get activo() { return activo },
    get pasoPeatonal() { return activo ? paso : null },
    get estado() { return estado && { ...estado } },
    get enTranvia() { return tranvia.abordo },
  }
}
