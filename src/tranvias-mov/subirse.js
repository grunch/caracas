/**
 * Subirse al tranvía desde el modo a pie (src/a-pie-modo.js). Junto al coche se ofrece subir; junto a la vía, pararlo; y
 * más lejos se dice a cuánto queda. A bordo la vista va pegada al coche, en uno de sus puestos libres. Se maneja con la
 * tecla E o con los botones del aviso, que también sirven con el dedo.
 */
import './subirse.css'
import { ALCANCE_M, distanciaAlCoche, ojosEn, puestoMasCercano, puestoOpuesto, puntoDeBajada } from './abordo.js'
import { PUESTOS } from './modelo/datos.js'
import { tranviasAPie } from './puerta.js'

const JUNTO_A_LA_VIA_M = 9
const SE_AVISA_HASTA_M = 400
const AVISO_S = 4
const OTRO_PUESTO = Object.freeze({ KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 })
const FLECHAS = '↑↗→↘↓↙←↖'

const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** La flecha hacia un punto, vista por quien mira hacia `rumbo` (0 al norte, en sentido del reloj). */
const flecha = ({ x, z, rumbo }, p) => FLECHAS[(Math.round(vuelta(Math.atan2(p.x - x, -(p.z - z)) - rumbo) / (Math.PI / 4)) + 8) % 8]
const aDecenas = (m) => Math.max(10, Math.round(m / 10) * 10)

function crearAviso(documento, { alAccionar, alCambiarPuesto }) {
  if (!documento?.createElement) return () => {}
  const caja = documento.createElement('div')
  caja.id = 'subirse'
  caja.hidden = true
  caja.innerHTML = '<p role="status"></p><button type="button" class="panel on"><kbd>E</kbd> <span></span></button>'
    + '<button type="button" class="panel"><kbd>A</kbd> <kbd>D</kbd> <span>Otro puesto</span></button>'
  const [texto] = caja.getElementsByTagName('p')
  const [accion, puesto] = caja.getElementsByTagName('button')
  const rotulo = accion.getElementsByTagName('span')[0]
  // sin quedarse con el foco: el espacio y las flechas son de quien camina
  for (const [boton, hacer] of [[accion, alAccionar], [puesto, alCambiarPuesto]]) {
    boton.addEventListener('pointerdown', (e) => e.preventDefault())
    boton.addEventListener('click', hacer)
  }
  documento.body.append(caja)
  let puesta = ''
  return ({ dice, boton, abordo }) => {
    const clave = `${dice}|${boton}|${abordo}`
    if (clave === puesta) return
    puesta = clave
    caja.hidden = !dice && !boton
    texto.hidden = !dice
    texto.textContent = dice
    accion.hidden = !boton
    rotulo.textContent = boton
    puesto.hidden = !abordo
  }
}

/** `libre(x, z)`: si ahí se puede estar de pie. */
export function crearSubirse({ documento = null, libre, pedirCuadro = () => {} }) {
  let oferta = null // 'subir', 'llamar', 'viene', 'ir' o nada
  let candidato = null
  let viaje = null // { ruta, puesto, rumbo }: a bordo
  let bajada = null
  let texto = ''
  let hastaAviso = 0
  let aqui = null
  const reloj = () => (globalThis.performance?.now() ?? 0) / 1000
  const aviso = crearAviso(documento, { alAccionar: accionar, alCambiarPuesto: () => otroPuesto(1) })
  const BOTON = { subir: 'Subir al tranvía', llamar: 'Parar el tranvía aquí' }

  function mostrar() {
    aviso({ dice: texto, boton: viaje ? 'Bajar' : BOTON[oferta] ?? '', abordo: Boolean(viaje) })
  }

  function bajar() {
    const marco = tranviasAPie()?.marcoDe(viaje.ruta)
    if (!marco) return // ya no está: lo resuelve el cuadro que sigue
    const p = puntoDeBajada(marco, viaje.puesto, libre)
    if (!p) {
      texto = 'Aquí no hay dónde pisar: baja un poco más adelante'
      hastaAviso = reloj() + AVISO_S
      return
    }
    bajada = p
    soltar()
  }

  function soltar() {
    if (viaje) tranviasAPie()?.llevar(null)
    viaje = oferta = candidato = null
    texto = ''
  }

  function subir() {
    const marco = tranviasAPie()?.marcoDe(candidato)
    if (!marco) return
    viaje = { ruta: candidato, puesto: puestoMasCercano(marco, aqui), rumbo: marco.rumbo, recien: true }
    texto = ''
    tranviasAPie().llevar(candidato)
  }

  function otroPuesto(paso) {
    if (!viaje) return
    viaje = { ...viaje, puesto: (viaje.puesto + paso + PUESTOS.length) % PUESTOS.length }
    pedirCuadro(3)
  }

  function accionar() {
    if (viaje) bajar()
    else if (oferta === 'subir') subir()
    else if (oferta === 'llamar') tranviasAPie()?.llamar(aqui)
    else return false
    mostrar()
    pedirCuadro(3)
    return true
  }

  /** Una tecla del modo a pie; true si es de aquí. */
  function tecla({ code, repeat }) {
    if (code === 'KeyE') return repeat ? Boolean(viaje || oferta) : accionar() !== false
    if (!viaje || !OTRO_PUESTO[code]) return false
    if (!repeat) otroPuesto(OTRO_PUESTO[code])
    return true
  }

  function ofrecer(capa) {
    const coches = (capa?.coches(aqui) ?? []).map(({ ruta, marco }) => ({ ruta, dist: distanciaAlCoche(marco, aqui) })).sort((a, b) => a.dist - b.dist)
    candidato = coches[0]?.dist <= ALCANCE_M ? coches[0].ruta : null
    texto = ''
    if (candidato) { oferta = 'subir'; return }
    const via = capa?.viaCerca(aqui)
    oferta = !via || via.dist > SE_AVISA_HASTA_M ? null : via.falta !== null ? 'viene' : via.dist <= JUNTO_A_LA_VIA_M ? 'llamar' : 'ir'
    if (oferta === 'viene') texto = via.falta > 12 ? `El tranvía viene: está a ${aDecenas(via.falta)} m` : 'El tranvía está llegando'
    if (oferta === 'ir') texto = `${flecha(aqui, via)} La vía del tranvía pasa a ${aDecenas(via.dist)} m`
  }

  /**
   * Un cuadro. `estado`: el de quien camina. A bordo devuelve { ojos, giro, mira }: dónde van los ojos, cuánto giró el
   * coche y, al subir o al voltearse el respaldo, hacia dónde mira el puesto. Al bajar, { bajada } o { perdido } si el coche ya no está.
   */
  function update(estado) {
    aqui = estado
    const capa = tranviasAPie()
    if (!viaje) {
      const salio = bajada
      bajada = null
      ofrecer(capa)
      mostrar()
      return salio ? { bajada: salio } : null
    }
    const marco = capa?.marcoDe(viaje.ruta)
    if (!marco) {
      soltar()
      mostrar()
      return { perdido: true }
    }
    if (texto && reloj() > hastaAviso) texto = ''
    const gira = vuelta(marco.rumbo - viaje.rumbo)
    const invierte = Math.abs(gira) > Math.PI / 2
    const puesto = invierte ? puestoOpuesto(viaje.puesto) : viaje.puesto
    // en los bancos del medio el respaldo se pasa de lado y quien va sentado se da vuelta con él
    const mira = viaje.recien || (invierte && PUESTOS[puesto].mira === PUESTOS[viaje.puesto].mira)
    viaje = { ruta: viaje.ruta, puesto, rumbo: marco.rumbo }
    mostrar()
    return {
      ojos: ojosEn(marco, puesto),
      giro: invierte ? vuelta(gira - Math.PI) : gira,
      mira: mira ? marco.rumbo + (PUESTOS[puesto].mira > 0 ? Math.PI / 2 : -Math.PI / 2) : null,
    }
  }

  function salir() {
    soltar()
    bajada = null
    mostrar()
  }

  return { tecla, update, salir, get abordo() { return Boolean(viaje) }, get puesto() { return viaje?.puesto ?? null }, get oferta() { return oferta }, get texto() { return texto } }
}
