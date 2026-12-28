/**
 * Por dónde vuelan las guacamayas: las que cruzan delante de la cámara, las que despegan de una percha y las que llegan a
 * otra. Las rutas se trazan una vez, en el mundo, según lo que se ve al salir: entran por un borde de la vista y salen por
 * otro, siempre con aire debajo. Lógica pura.
 */
import { crearRuta, haciaRumbo, largoDe, mas, metrosHasta, resta, sobreElSuelo, unitario, vuelta } from './rutas.js'

const DE_LADO_M = [34, 95] // a qué distancia de la cámara cruzan de lado: de cerca se ve el plumaje; de lejos, la bandada
const A_LO_LARGO_M = [20, 42] // y las que pasan junto a la cámara y siguen por donde ella mira, o vienen hacia ella
const A_LO_LARGO = 0.45 // qué parte de las bandadas pasa así
const LIBRE_M = 9 // lo más cerca que pasa la primera de la cámara: su bandada la sigue a los lados
const AIRE_M = [10.5, 17] // metros libres sobre el terreno, por encima de las casas y los árboles: menos, si la cámara está baja
const AIRE_AL_POSARSE_M = 11
const MARGEN_M = 9 // de la orilla de la vista a donde empieza y termina un cruce
const LARGO_MAXIMO_M = 240 // a pie la vista no termina: más lejos ya son unos puntos
const PASO_M = 10
const GIRO_M = 32 // en cuántos metros dan la vuelta
const APROXIMACION_M = 30 // desde dónde empieza a frenar la que se va a posar

/** Lo que ve la cámara: el ojo, sus tres ejes, la tangente de medio ángulo vertical y la proporción de la ventana. */
export function vistaDe({ ojo, hacia, tan, aspecto }) {
  const f = unitario(resta(hacia, ojo))
  const r = Math.hypot(f[0], f[2]) > 1e-6 ? unitario([-f[2], 0, f[0]]) : [1, 0, 0]
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  return { ojo, f, r, u, tan, aspecto }
}

const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Si el punto se ve, con `margen` metros de más por cada lado. */
export function enCampo({ ojo, f, r, u, tan, aspecto }, p, margen = 0) {
  const d = resta(p, ojo), z = punto(d, f)
  return z > -margen && Math.abs(punto(d, r)) < z * tan * aspecto + margen && Math.abs(punto(d, u)) < z * tan + margen
}

/** A cuántos metros de `c`, yendo hacia `d`, se sale de la vista. */
function hastaSalir(vista, c, d) {
  let l = 16
  while (l < LARGO_MAXIMO_M && enCampo(vista, mas(c, d, l), MARGEN_M)) l *= 1.12
  return l + MARGEN_M
}

/** Los metros libres que dejan debajo: con la cámara casi a ras de los techos, volando más alto no se verían. */
const aireDe = ({ ojo: [x, y, z] }, suelo) => Math.min(AIRE_M[1], Math.max(AIRE_M[0], 0.6 * (y - suelo(x, z))))

/** Un punto a la vista por donde pasar, a tantos metros y con `aire` debajo; mejor al centro o abajo, donde ningún panel las tapa. */
function puntoDePaso(vista, suelo, azar, aire, [cerca, lejos]) {
  const { ojo } = vista, ancho = vista.tan * vista.aspecto, encima = ojo[1] - suelo(ojo[0], ojo[2]) - aire
  for (let k = 0; k < 30; k++) {
    const d = mas(mas(vista.f, vista.r, (azar() - 0.5) * 0.7 * ancho), vista.u, (azar() * (k < 14 && encima > 0 ? 0.8 : 1.4) - 0.5) * vista.tan)
    // mirando hacia abajo, hasta donde les alcanza el aire; hacia arriba (a pie), de ahí en adelante
    const alLimite = encima / -d[1], metros = cerca + (lejos - cerca) * azar() ** 1.5
    if (encima < 0 && (d[1] <= 0 || alLimite > lejos * 1.2)) continue
    const p = mas(ojo, d, encima < 0 ? Math.max(metros, alLimite) : d[1] < 0 ? Math.min(metros, alLimite) : metros)
    if (largoDe(resta(p, ojo)) > LIBRE_M && p[1] - suelo(p[0], p[2]) >= aire - 0.5) return p
  }
  const [x, , z] = mas(ojo, vista.f, cerca)
  return [x, suelo(x, z) + aire, z]
}

/** Desde `c`, los puntos de una vuelta suave (`rumboEn(s)`) hasta salir de la vista: `signo` 1, hacia adelante; −1, por donde se viene. */
function brazo(vista, c, rumboEn, signo) {
  const puntos = []
  let p = c, fuera = 0
  for (let s = PASO_M / 2; fuera < 2 && s < LARGO_MAXIMO_M; s += PASO_M) {
    p = mas(p, haciaRumbo(rumboEn(signo * s)), signo * PASO_M)
    puntos.push(p)
    if (!enCampo(vista, p, MARGEN_M)) fuera++
  }
  return puntos
}

const alguno = (azar) => (azar() < 0.5 ? -1 : 1)
/** Lo más cerca que pasa de la cámara un camino que va por esos puntos. */
const roce = (puntos, { ojo }) => Math.min(...puntos.map((p) => largoDe(resta(p, ojo))))

/** Hacia dónde van al pasar por el medio: de lado a lado, o a lo largo de la vista (casi de frente o de espaldas). */
function rumboDePaso(vista, azar, aLoLargo) {
  const [rx, , rz] = vista.r, media = azar() < 0.5 ? Math.PI : 0
  if (aLoLargo) return Math.atan2(rz, -rx) + media + (0.12 + 0.4 * azar()) * alguno(azar)
  // en una ventana angosta, más sesgadas, para que no pasen en un segundo
  const sesgoMaximo = Math.PI / 2 - Math.atan(vista.tan * vista.aspecto) - 0.2
  return Math.atan2(rx, rz) + media + (vista.aspecto < 1 ? 0.6 + 0.4 * azar() : azar()) * sesgoMaximo * alguno(azar)
}

/**
 * Una ruta que cruza la vista, con una vuelta amplia por el medio: al inclinarse muestran el envés de las alas o el lomo.
 * De varias posibles, la primera que se ve un buen rato, entra y sale por los bordes y no se acerca demasiado a la cámara.
 * `tamano`: cuánto más grandes se dibujan (tamanoA, src/guacamayas/cielo.js); con las distancias a la par, se ven igual.
 */
export function rutaDeCruce({ vista, suelo, azar, tamano = 1 }) {
  const aire = aireDe(vista, suelo)
  let mejor = null
  for (let k = 0, aLoLargo = azar() < A_LO_LARGO; k < 16; k++) {
    if (k === 10) aLoLargo = false
    const c = puntoDePaso(vista, suelo, azar, aire, (aLoLargo ? A_LO_LARGO_M : DE_LADO_M).map((m) => m * tamano))
    const rumbo = rumboDePaso(vista, azar, aLoLargo), dobla = (aLoLargo ? 0.15 + 0.35 * azar() : 0.3 + 0.55 * azar()) * alguno(azar)
    const rumboEn = (s) => rumbo + dobla * Math.tanh(s / GIRO_M)
    const [antes, despues] = [brazo(vista, c, rumboEn, -1), brazo(vista, c, rumboEn, 1)]
    const roza = roce([...antes, c, ...despues], vista) / tamano
    const largo = Math.max(antes.length, despues.length) * PASO_M
    const falta = Math.max(0, LIBRE_M - roza) * 1e3 + Math.max(0, 90 - PASO_M * (antes.length + despues.length)) + Math.max(0, largo - 170)
    if (!mejor || falta < mejor.falta) mejor = { falta, antes, c, despues }
    if (falta === 0) break
  }
  const sube = (azar() - 0.4) * 0.06, medio = mejor.antes.length
  const puntos = [...mejor.antes.reverse(), mejor.c, ...mejor.despues].map(([x, y, z], i) => [x, y + sube * PASO_M * (i - medio) + 0.8 * Math.sin(i * 0.9), z])
  return crearRuta(sobreElSuelo(puntos, suelo, aire))
}

/** Una salida de `desde`: arranca hacia `rumbo`, sube y va doblando hasta `dobla` radianes. */
function salida(desde, rumbo, dobla, suelo) {
  const [metros, alturas] = [[17, 21, 26, 36, 60, 90, 120], [5.5, 9.5, 12.5, 15, 17, 18, 19]]
  let p = desde
  const puntos = metros.map((largo, k) => {
    p = mas(p, haciaRumbo(rumbo + dobla * Math.min(1, k / 3)), largo)
    return [p[0], desde[1] + alturas[k], p[2]]
  })
  return crearRuta([puntos[0], ...sobreElSuelo(puntos.slice(1), suelo, AIRE_AL_POSARSE_M)])
}

/**
 * La que toman al despegar: salen hacia donde miran y doblan para irse; `huye`: lejos de quien las espantó. Si así rozan la
 * cámara, prueban otras vueltas, también hacia el otro lado, y toman la que pasa más lejos de ella.
 */
export function rutaDeSalida({ desde, rumbo, vista, suelo, azar, huye = false }) {
  const fuera = resta(desde, vista.ojo)
  const hacia = huye ? Math.atan2(fuera[0], fuera[2]) : Math.atan2(vista.r[0], vista.r[2]) + (punto(vista.r, haciaRumbo(rumbo)) < 0 ? Math.PI : 0)
  let mejor = null
  for (let k = 0; k < 8 && !(mejor?.roza >= LIBRE_M); k++) {
    const dobla = vuelta(hacia + (k % 4 > 1 ? Math.PI : 0) + (azar() - 0.5) * (0.7 + 0.2 * k) - rumbo)
    const ruta = salida(desde, rumbo, Math.max(-1.9, Math.min(1.9, dobla)), suelo), roza = roce(ruta.muestras, vista)
    if (!mejor || roza > mejor.roza) mejor = { ruta, roza }
  }
  return mejor.ruta
}

/**
 * La que lleva a una percha: `rumbos`, hacia dónde puede quedar mirando la que se pose. Viene de fuera de la vista, sin rozar
 * la cámara, y pasa por el punto desde donde se empieza a frenar. Devuelve { ruta, frena (metros hasta ese punto), rumbo } o
 * null si no hay cómo.
 */
export function rutaDeLlegada({ hasta, rumbos, vista, suelo, azar }) {
  let mejor = null
  for (const base of rumbos) {
    for (let k = 0; k < 4; k++) {
      const rumbo = base + (azar() - 0.5) * 0.9, d = haciaRumbo(rumbo), viene = haciaRumbo(rumbo + (azar() - 0.5) * 1.1)
      const a = mas(mas(hasta, d, -APROXIMACION_M), [0, 1, 0], 7)
      const lejos = Math.max(45, hastaSalir(vista, a, mas([0, 0, 0], viene, -1)))
      const inicio = mas(mas(a, viene, -lejos), [0, 1, 0], 9)
      if (enCampo(vista, inicio, 2) || (mejor && lejos >= mejor.lejos)) continue
      const puntos = [inicio, mas(mas(a, viene, -lejos * 0.5), [0, 1, 0], 6), a, mas(mas(hasta, d, 12), [0, 1, 0], 6), mas(mas(hasta, d, 60), [0, 1, 0], 14), mas(mas(hasta, d, 150), [0, 1, 0], 18)]
      const ruta = crearRuta(sobreElSuelo(puntos, suelo, AIRE_AL_POSARSE_M)), frena = metrosHasta(ruta, 2)
      const baja = [1 / 3, 2 / 3].map((t) => mas(a, resta(hasta, a), t)) // de ahí en adelante ya no sigue la ruta: va a la percha
      if (roce([...ruta.muestras.filter((_, i) => ruta.s[i] <= frena), ...baja], vista) < LIBRE_M) continue
      mejor = { ruta, rumbo, frena, lejos }
    }
  }
  return mejor
}
