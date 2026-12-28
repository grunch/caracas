/**
 * La vida de las guacamayas alrededor de la cámara: parejas posadas en los tejados y las copas, bandadas que cruzan, unas
 * que despegan y otras que se posan. Lógica pura con estado: `avanzar` la mueve y `aves` dice qué se dibuja.
 *
 * El cielo no trabaja para nadie: sale una bandada cada tanto mientras se use el mapa y, tras un rato de vista quieta,
 * ninguna más (el sitio dibuja bajo demanda, specs/10). Las posadas de cada percha son siempre las mismas; si se van o llegan
 * otras, se recuerda hasta que la cámara se aleja.
 */
import { ESPECIES } from './esqueleto-datos.js'
import { gestoPosada, suave } from './aleteo.js'
import { enRuta, largoDe, mas, resta, vuelta } from './rutas.js'
import { enCampo, rutaDeCruce, rutaDeLlegada, rutaDeSalida } from './trazado.js'
import { aveDe, cuerpoPosado, despegar, lugaresDeBandada, mover, posar, seguirDeLargo, yaSePoso } from './bandada.js'
import { especieDe, lugaresEn, mismaEpoca, posadasEn, puntoDePosada, rumboDePosada, viveEn } from './perchas.js'

const SE_VEN_A_M = 300 // más lejos, una posada no llega a un par de píxeles
const SE_ESPANTAN_A_M = 4 // están hechas a la gente
const HUYEN_S = 0.3 // y de lo que viene rápido (la avioneta), cuando le falta esto para llegar
const REVISAR_S = 0.3
const PRIMERA_S = 1.1
const ENTRE_BANDADAS_S = [5, 12]
const CAMARA_EN_VIAJE = 14 // m/s: mientras el mapa vuela a otro lado no sale ninguna; se vería pasar de largo
const CAMARA_MAXIMA = 170 // m/s, un poco más que la avioneta a fondo: por encima, la vista saltó o vuela a otro lado
const SE_NOTA_A_M = 120 // hasta dónde vale la pena que una pareja despegue o se pose
const CALMA_CORTA_S = 8 // si el equipo no llega: el sitio dibuja con menos píxeles mientras algo se mueve (src/resolucion.js)
const ADELANTO_S = 4 // en la avioneta o a pie, la ruta se traza donde se va a estar
const SE_CORRIO_M = 0.05 // si la percha se movió más que esto, las que venían ya no se posan ahí
const SIGUEN_M = 70 // las que al terminar su ruta todavía se ven, siguen derecho y se desvanecen
const CRUCERO = [12.2, 14.2] // m/s, estimado (specs/18-guacamayas.md)

/**
 * Cuánto se agranda un ave a `metros` de la cámara, para que de lejos se siga viendo un ave y no una mota: 1 de cerca, 1,6
 * desde 160 m. Con la cámara muy por encima de la ciudad (`altura`) no hay nada con qué comparar, y crece bastante más.
 */
export const tamanoA = (metros, altura = 0) => 1 + 0.6 * suave(25, 160, metros) + 1.6 * suave(150, 650, altura)

const anclaDe = (percha) => percha.ancla ?? [percha.x, percha.z] // donde mira la ola su casa (o el árbol)

export function crearCielo({ perchero, suelo, azar = Math.random, tope = { vuelo: 12, posadas: 56 }, bandadas: maximo = 2, calma = 60 }) {
  let bandadas = [], cercanas = [], lista = []
  let t = 0, tGestos = 0, sinMover = 0, proxima = PRIMERA_S, faltaRevisar = 0, ojoAntes = null, cuenta = 0
  let rapidez = [0, 0, 0], viaje = 0, altura = 0 // de la cámara: su velocidad, qué tan rápido va la vista, y su alto sobre el terreno
  const cambiadas = new Map() // percha.id → { percha, aves }: las que se vaciaron o recibieron a otras

  const entre = ([a, b]) => a + (b - a) * azar()
  const volando = () => bandadas.reduce((n, b) => n + b.aves.length, 0)
  const ocupantes = (percha) => cambiadas.get(percha.id)?.aves ?? (percha.conAves ? posadasEn(percha) : [])
  const escalaDe = (especie, metros) => ESPECIES[especie].escala * tamanoA(metros, altura)

  /** Las perchas de alrededor que se ven en pie, con sus aves ya puestas en su punto. */
  function revisar(vista, { epocaEn, enPie }) {
    const [x, , z] = vista.ojo
    for (const [id, { percha }] of cambiadas) if (Math.hypot(percha.x - x, percha.z - z) > SE_VEN_A_M * 1.3) cambiadas.delete(id)
    let caben = tope.posadas * 3 // también las que quedan a la espalda: se dibujan las que se ven (posadas)
    cercanas = perchero.cerca(x, z, SE_VEN_A_M).flatMap((percha) => {
      const [ax, az] = anclaDe(percha), epoca = epocaEn(ax, az)
      if (!viveEn(percha, epoca) || !enPie(ax, az)) return []
      const aves = ocupantes(percha).slice(0, Math.max(caben, 0)).map((ave) => ({ ...ave, p: puntoDePosada(percha, ave, { epoca, suelo }), rumbo: rumboDePosada(percha, ave, epoca) }))
      caben -= aves.length
      // a la más cercana; vacía, al medio de la percha
      const metros = Math.min(...(aves.length ? aves.map((ave) => ave.p) : [puntoDePosada(percha, { t: 0.5 }, { epoca, suelo })]).map((p) => largoDe(resta(p, vista.ojo))))
      return [{ percha, epoca, aves, metros }]
    })
    faltaRevisar = REVISAR_S
  }

  function nueva(ruta, aves) {
    // agrandadas, a su velocidad parecerían lentas
    const b = { id: ++cuenta, ruta, velocidad: entre(CRUCERO) * (0.85 + 0.15 * aves[0].tamano), t0: t, aves, visto: false, fuera: 0 }
    bandadas = [...bandadas, b]
    return b
  }

  /** Una bandada recién formada, de una misma especie y a veces con una distinta; la primera, de la más común. */
  function formar(cuantas, abre) {
    const especie = cuenta === 0 ? 0 : especieDe(azar()), otra = especie === 0 && azar() < 0.15 ? especieDe(0.78 + 0.22 * azar()) : especie
    return lugaresDeBandada(cuantas, azar, abre).map((lugar, k) => {
      const suya = k === cuantas - 1 ? otra : especie
      return aveDe({ id: `v${cuenta + 1}-${k}`, especie: suya, azar: azar(), lugar, escala: ESPECIES[suya].escala })
    })
  }
  const tamanoDeBandada = () => { const r = cuenta === 0 ? 0.6 : azar(); return r < 0.45 ? 2 : r < 0.55 ? 3 : r < 0.8 ? 4 : r < 0.9 ? 5 : 6 }

  /** Las aves de una percha se van: `huye`, porque alguien se acercó demasiado. */
  function salen({ percha, aves }, vista, huye) {
    const metros = largoDe(resta(aves[0].p, vista.ojo)), lugares = lugaresDeBandada(aves.length, azar, tamanoA(metros, altura))
    // de un frente, siempre hacia la calle: del otro lado sube el tejado
    const hacia = (ave) => (percha.tipo === 'frente' && Math.cos(ave.rumbo - percha.rumbo) > 0 ? ave.rumbo + Math.PI : ave.rumbo)
    const ruta = rutaDeSalida({ desde: aves[0].p, rumbo: hacia(aves[0]), vista, suelo, azar, huye })
    const b = nueva(ruta, aves.map((ave, k) => ({ ...aveDe({ ...ave, lugar: lugares[k], escala: ESPECIES[ave.especie].escala }), tamano: tamanoA(metros, altura) })))
    b.t0 = t + 2.1
    b.aves.forEach((a, k) => {
      const { p, rumbo } = aves[k]
      const posado = cuerpoPosado({ agarre: p, rumbo, inclina: percha.inclina, escala: escalaDe(a.especie, metros) })
      despegar(b, a, { t0: t + k * 0.13, percha, rumbo, hacia: hacia(aves[k]), posado })
    })
    cambiadas.set(percha.id, { percha, aves: [] })
    faltaRevisar = 0
  }

  /**
   * Se van las que tienen a alguien encima y las de una casa que se hunde con la época. Va antes de `revisar`, que a estas
   * últimas ya no las cuenta: si no, desaparecerían sin volar. Por eso, las que se dibujaban salen aunque no quepan en
   * `tope.vuelo`: ya tenían su lugar entre las que se dibujan.
   */
  function espantar(vista, epocaEn) {
    const susto = Math.max(SE_ESPANTAN_A_M, largoDe(rapidez) * HUYEN_S), seDibujaba = ({ id }) => lista.some((a) => a.malla === 'posada' && a.id === id)
    for (const c of cercanas.filter(({ aves }) => aves.length)) {
      const seHunde = !viveEn(c.percha, epocaEn(...anclaDe(c.percha)))
      if (!seHunde && c.aves.every(({ p }) => largoDe(resta(p, vista.ojo)) >= susto)) continue
      const caben = volando() + c.aves.length <= tope.vuelo
      const aves = caben ? c.aves : seHunde ? c.aves.filter(seDibujaba) : []
      if (aves.length) salen({ ...c, aves }, vista, !seHunde)
      else if (seHunde) faltaRevisar = 0
    }
  }

  /** Las que venían a posarse siguen de largo si con la época su casa se hunde o cambia de alto. */
  function desviar(epocaEn) {
    for (const [b, a] of bandadas.flatMap((b) => b.aves.filter((ave) => ave.llega).map((ave) => [b, ave]))) {
      const { percha, puesto, agarre } = a.llega, epoca = epocaEn(...anclaDe(percha))
      if (viveEn(percha, epoca) && largoDe(resta(puntoDePosada(percha, { t: puesto }, { epoca, suelo }), agarre)) < SE_CORRIO_M) continue
      seguirDeLargo(b, a, t)
      cambiadas.set(percha.id, { percha, aves: cambiadas.get(percha.id)?.aves ?? [] })
    }
  }

  /** Una bandada llega de fuera de la vista y se posa en la percha libre. Devuelve si hubo cómo. */
  function llegan({ percha, epoca, metros }, vista) {
    const aves = formar(Math.min(azar() < 0.7 ? 2 : 4, tope.vuelo - volando()), tamanoA(metros, altura))
    const puestos = lugaresEn(percha, aves.length, azar() * 100)
    const en = (k) => puntoDePosada(percha, { t: puestos[k] }, { epoca, suelo })
    const plan = rutaDeLlegada({ hasta: en(0), rumbos: percha.tipo === 'frente' ? [percha.rumbo] : [percha.rumbo, percha.rumbo + Math.PI], vista, suelo, azar })
    if (!plan) return false
    const b = nueva(plan.ruta, aves.map((a) => ({ ...a, tamano: tamanoA(metros, altura) })))
    b.aves.slice(0, puestos.length).forEach((a, k) => {
      const rumbo = percha.tipo === 'copa' ? plan.rumbo : percha.rumbo + (Math.cos(plan.rumbo - percha.rumbo) < 0 ? Math.PI : 0)
      const agarre = en(k), posado = cuerpoPosado({ agarre, rumbo, inclina: percha.inclina, escala: escalaDe(a.especie, metros) })
      posar(b, a, { t0: b.t0 + (plan.frena - a.lugar[0]) / b.velocidad + k * 0.12, percha, rumbo, agarre, posado, puesto: puestos[k] })
    })
    cambiadas.set(percha.id, { percha, aves: [], esperan: true })
    return true
  }

  /** Le toca salir a otra: despega una pareja que se ve, llega una a posarse o cruza una de borde a borde. */
  function otra(vista, recorre) {
    const aLaVista = cercanas.filter(({ percha, metros }) => metros > 14 && metros < SE_NOTA_A_M && enCampo(vista, [percha.x, vista.ojo[1] + (vista.f[1] * metros), percha.z], 40))
    const caben = tope.vuelo - volando(), r = azar()
    const conAves = aLaVista.filter((c) => c.aves.length && c.aves.length <= caben && enCampo(vista, c.aves[0].p))
    const libres = aLaVista.filter((c) => !c.aves.length && !cambiadas.get(c.percha.id)?.esperan && enCampo(vista, puntoDePosada(c.percha, { t: 0.5 }, { epoca: c.epoca, suelo })))
    const una = (de) => de[Math.floor(azar() * Math.min(de.length, 4))] // de las más cercanas
    if (conAves.length && r < 0.3) return salen(una(conAves), vista, false)
    if (libres.length && r < 0.72 && llegan(una(libres), vista)) return undefined
    const desde = recorre ? { ...vista, ojo: mas(vista.ojo, rapidez, ADELANTO_S) } : vista
    const ruta = rutaDeCruce({ vista: desde, suelo, azar, tamano: tamanoA(0, altura) }), metros = largoDe(resta(enRuta(ruta, ruta.largo / 2).p, desde.ojo))
    return nueva(ruta, formar(Math.min(tamanoDeBandada(), tope.vuelo - volando()), tamanoA(metros, altura)).map((a) => ({ ...a, tamano: tamanoA(metros, altura) })))
  }

  /** Mueve cada bandada; las que se posaron pasan a su percha y las que ya no se ven se sueltan. Devuelve lo que se dibuja. */
  function volar(dt, vista) {
    const dibujadas = []
    for (const b of bandadas) {
      let seVe = false
      for (const a of b.aves.filter((ave) => yaSePoso(ave, t))) {
        const { percha, rumbo, puesto } = a.llega
        const previas = cambiadas.get(percha.id)?.aves ?? []
        cambiadas.set(percha.id, { percha, aves: [...previas, { id: a.id, t: puesto, especie: a.especie, azar: a.azar, gira: vuelta(rumbo - percha.rumbo) }] })
        faltaRevisar = 0
      }
      b.aves = b.aves.filter((ave) => !yaSePoso(ave, t))
      for (const a of b.aves) {
        const d = mover(b, a, t, dt), metros = largoDe(resta(d.p, vista.ojo))
        a.tamano += (tamanoA(metros, altura) - a.tamano) * (1 - Math.exp(-dt * 1.5))
        seVe ||= enCampo(vista, d.p, 4)
        const pasada = b.velocidad * (t - b.t0) - b.ruta.largo
        dibujadas.push({ id: a.id, malla: 'vuelo', especie: a.especie, azar: a.azar, ...d, escala: ESPECIES[a.especie].escala * a.tamano, velo: 1 - suave(SIGUEN_M * 0.3, SIGUEN_M, pasada), metros })
      }
      b.visto ||= seVe
      b.fuera = seVe ? 0 : b.fuera + dt
    }
    const sigue = (b) => b.aves.length && !(b.fuera > (b.visto ? 1.5 : 30)) && b.velocidad * (t - b.t0) < b.ruta.largo + SIGUEN_M
    // la percha adonde venía una que se suelta a medio camino vuelve a quedar libre
    for (const { llega } of bandadas.filter((b) => !sigue(b)).flatMap((b) => b.aves)) {
      if (llega && cambiadas.get(llega.percha.id)?.esperan) cambiadas.set(llega.percha.id, { percha: llega.percha, aves: [] })
    }
    bandadas = bandadas.filter(sigue)
    return dibujadas
  }

  /**
   * Las posadas que se ven: quietas en su percha, con la cabeza de un lado a otro. Las más cercanas, en los lugares que dejan
   * las que hay `enElAire`: a esas no se las corta nunca.
   */
  const posadas = (vista, enElAire = 0) => cercanas.flatMap(({ percha, aves }) => aves.filter((ave) => enCampo(vista, ave.p, 3)).map((ave) => {
    const metros = largoDe(resta(ave.p, vista.ojo)), gesto = gestoPosada(tGestos + ave.azar * 300, ave.azar * 97)
    return {
      id: ave.id, malla: 'posada', especie: ave.especie, azar: ave.azar, p: ave.p, rumbo: ave.rumbo, cabeceo: 0, alabeo: 0, metros,
      escala: escalaDe(ave.especie, metros), velo: 1 - suave(SE_VEN_A_M * 0.8, SE_VEN_A_M, metros),
      pose: { ...gesto, inclina: gesto.inclina + percha.inclina, carga: 0, semillaCopa: percha.semillaCopa ?? 0, altoCopa: percha.altoCopa ?? 0 },
    }
  })).slice(0, Math.min(tope.posadas, tope.vuelo + tope.posadas - enElAire))

  return {
    /**
     * Pasan `dt` segundos. `epocaEn(x, z)` y `enPie(x, z)`: la época de ese punto (src/guacamayas/perchas.js) y si la ciudad ya
     * se levantó ahí; `vuelan`: si puede haber aves en el aire; `gestos`: si las posadas se mueven; `movida`: si la cámara se
     * movió desde la última vez; `recorre`: si se va a pie, en carro o en la avioneta; `holgado`: si al equipo le sobra para
     * dibujarlas.
     */
    avanzar(dt, vista, { epocaEn, enPie, vuelan, gestos = vuelan, movida = false, recorre = false, holgado = true }) {
      t += dt
      if (gestos) tGestos += dt
      sinMover = movida ? 0 : sinMover + dt
      const corrio = ojoAntes ? resta(vista.ojo, ojoAntes) : [0, 0, 0], k = 1 - Math.exp(-dt * 3), va = dt > 0 ? largoDe(corrio) / dt : 0
      viaje += (Math.min(va, CAMARA_MAXIMA) - viaje) * k
      rapidez = va > CAMARA_MAXIMA || dt <= 0 ? [0, 0, 0] : rapidez.map((v, e) => v + (corrio[e] / dt - v) * k)
      ojoAntes = [...vista.ojo]
      altura = vista.ojo[1] - suelo(vista.ojo[0], vista.ojo[2])
      faltaRevisar -= dt
      if (vuelan) { espantar(vista, epocaEn); desviar(epocaEn) }
      // mientras pasa la ola de otra época las casas crecen y bajan de un cuadro a otro, y las posadas con ellas
      if (cercanas.some(({ percha, epoca }) => !mismaEpoca(epoca, epocaEn(...anclaDe(percha))))) faltaRevisar = 0
      if (faltaRevisar <= 0 || largoDe(corrio) > 5) revisar(vista, { epocaEn, enPie })
      if (!vuelan) {
        if (bandadas.length) { bandadas = []; cambiadas.clear(); revisar(vista, { epocaEn, enPie }) }
        lista = posadas(vista)
        return
      }
      proxima -= dt
      const viaja = !recorre && viaje > CAMARA_EN_VIAJE
      if (proxima <= 0 && sinMover < (holgado ? calma : Math.min(calma, CALMA_CORTA_S)) && !viaja && bandadas.length < maximo && tope.vuelo - volando() >= 2 && enPie(vista.ojo[0] + vista.f[0] * 60, vista.ojo[2] + vista.f[2] * 60)) {
        otra(vista, recorre)
        proxima = entre(ENTRE_BANDADAS_S)
      }
      if (faltaRevisar <= 0) revisar(vista, { epocaEn, enPie })
      const enElAire = volar(dt, vista)
      if (faltaRevisar <= 0) revisar(vista, { epocaEn, enPie })
      lista = [...enElAire, ...posadas(vista, enElAire.length)]
    },
    /** Lo que se dibuja: { id, malla: 'vuelo' | 'posada', especie, azar, p, rumbo, cabeceo, alabeo, escala, velo, metros, pose }. */
    aves: () => lista,
    /** Que salga una bandada ya, aunque la vista lleve rato quieta (window.lab, las pruebas). */
    apurar() { proxima = 0; sinMover = 0 },
    get bandadas() { return bandadas.length },
  }
}
