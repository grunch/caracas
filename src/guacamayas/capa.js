/**
 * La capa de las guacamayas (specs/18-guacamayas.md): lleva lo que decide src/guacamayas/cielo.js a cuatro mallas instanciadas
 * (en vuelo y posada, de cerca y de lejos), y pide cuadros solo mientras alguna se mueve a la vista y la pestaña se ve.
 *
 * - `quieto` (?capture, ?vitrina, ?quieto), «reducir movimiento» y el render por software (los E2E): las posadas, quietas; en
 *   el aire, solo las que ponga `fijar`. En calidad mínima la capa no se pide (src/main.js).
 * - No arrojan sombra: el mapa de sombras se rehace solo cuando cambia la ciudad (src/acabado.js), no a cada aletazo.
 *
 * Llega con un import() desde src/main.js: no entra en el JS de entrada.
 */
import { DataTexture, FloatType, Group, Matrix4, Mesh, NearestFilter, RGBAFormat, Vector3 } from 'three'
import { frenteAqui } from '../epocas.js'
import { cargarGuacamaya, MALLAS } from './malla.js'
import { crearMaterialGuacamayas } from './material.js'
import { crearCielo } from './cielo.js'
import { crearPerchero, leerPerchas, perchaDeCasa, perchasDeArboles } from './perchas.js'
import { enCampo, vistaDe } from './trazado.js'
import { escribirPosada, escribirVuelo, marcoDe, TEXELES_POR_FILA } from './postura.js'
import { gestoPosada, poseDeVuelo } from './aleteo.js'
import { ESPECIES } from './esqueleto-datos.js'

const TOPES = Object.freeze({ completo: { vuelo: 12, posadas: 56 }, liviano: { vuelo: 6, posadas: 20 } })
const CALMA_S = Object.freeze({ completo: 60, liviano: 30 }) // con la vista quieta, hasta cuándo salen bandadas
const GESTOS_S = 16 // y hasta cuándo se mueven las posadas (lo mismo que src/habitantes.js)
const GESTOS_CORTOS_S = 4 // si el equipo no llega
const GESTOS_A_M = 90 // más lejos, un giro de cabeza no se nota
const LARGO_M = 0.9
const PIXELES_DE_CERCA = 110 // la malla con cada pluma, desde este largo en pantalla
const PLUMA_POR_PLUMA = 8 // cuántas así, como mucho
const PEDIDO_MAXIMO_S = 0.1 // un cuadro que tardó más no hace saltar a nadie
const HINCHADA_M = 60 // lo que cada casa se atrasa en la ola (src/shader/vertice.js)
const SEGUIDO_MS = 5 // lo que se leen perchas sin soltar el hilo

export const topesDe = (liviano) => TOPES[liviano ? 'liviano' : 'completo']
const filasDe = (liviano) => topesDe(liviano).vuelo + topesDe(liviano).posadas

const cederElHilo = () => new Promise((ok) => setTimeout(ok))

/** Pasa cada lista por `leer`, soltando el hilo cada SEGUIDO_MS: todas las de la ciudad juntas son un tirón en un teléfono. */
export async function leerDeAPoco(listas, leer, { ceder = cederElHilo, ahora = () => performance.now() } = {}) {
  let desde = ahora()
  for (const lista of listas) {
    leer(lista)
    if (ahora() - desde < SEGUIDO_MS) continue
    await ceder()
    desde = ahora()
  }
}

/** Baja los archivos del ave, arma la capa y lee `perchas`, las listas de todas las baldosas. Lo demás, como crearCapaGuacamayas. */
export async function cargarCapaGuacamayas({ perchas, ...opciones }) {
  const recursos = await cargarGuacamaya({ cuantas: filasDe(opciones.liviano), anisotropia: opciones.liviano ? 2 : 4 })
  const capa = crearCapaGuacamayas({ ...opciones, recursos })
  await leerDeAPoco(perchas, capa.perchas)
  return capa
}

/**
 * `U`: los uniforms de la ciudad; `suelo(x, z)`: la altura del terreno dibujado; `altoPx()`: el alto del lienzo en píxeles;
 * `reducirMovimiento()` y `pestañaVisible()` se miran en cada cuadro; `reloj()`, en segundos.
 */
export function crearCapaGuacamayas({
  recursos, U, suelo, pedirCuadro = () => {}, altoPx = () => 900, liviano = false, quieto = false, porSoftware = false,
  reducirMovimiento = () => false, pestañaVisible = () => true, reloj = () => performance.now() / 1000, azar = Math.random,
}) {
  const nivel = liviano ? 'liviano' : 'completo', filas = filasDe(liviano)
  const huesos = new DataTexture(new Float32Array(filas * TEXELES_POR_FILA * 4), TEXELES_POR_FILA, filas, RGBAFormat, FloatType)
  huesos.minFilter = huesos.magFilter = NearestFilter
  const material = crearMaterialGuacamayas({ U, huesos, color: recursos.color, detalle: recursos.detalle })
  const grupo = new Group()
  grupo.name = 'guacamayas'
  const mallas = Object.fromEntries(MALLAS.map((nombre) => {
    const malla = new Mesh(recursos.geometrias[nombre], material)
    Object.assign(malla, { name: nombre, frustumCulled: false, visible: false, matrixAutoUpdate: false })
    grupo.add(malla)
    return [nombre, malla]
  }))
  const perchero = crearPerchero(), arbolesLeidos = new Set()
  const cielo = crearCielo({ perchero, suelo, azar, tope: TOPES[nivel], bandadas: liviano ? 1 : 2, calma: CALMA_S[nivel] })
  const camaraAntes = new Matrix4(), delante = new Vector3()
  let antes = reloj(), sinMover = 0, fijadas = null, dibujadas = [], firma = '', lenteAntes = '', cuadrosPedidos = 0

  const epocaEn = (x, z) => ({ de: U.uEpocaDe.value, a: U.uEpocaA.value, frente: frenteAqui({ ola: U.uOlaEpoca.value, ancho: U.uAnchoOla.value }, Math.hypot(x, z)) })
  const enPie = (x, z) => U.uOla.value >= Math.hypot(x, z) + HINCHADA_M + U.uAnchoOla.value
  const pedir = () => { cuadrosPedidos++; pedirCuadro(2) }

  function vistaDeCamara(camara) {
    camara.updateMatrixWorld()
    camara.getWorldDirection(delante)
    const { x, y, z } = camara.position
    return vistaDe({ ojo: [x, y, z], hacia: [x + delante.x, y + delante.y, z + delante.z], tan: Math.tan((camara.fov * Math.PI) / 360) / camara.zoom, aspecto: camara.aspect })
  }

  /** Reparte las aves entre las mallas y escribe sus huesos: las más cercanas primero, hasta donde haya filas. */
  function dibujar(aves, vista) {
    const cuentas = Object.fromEntries(MALLAS.map((n) => [n, 0]))
    const porPixel = altoPx() / (2 * vista.tan)
    let deCerca = 0
    dibujadas = aves.slice(0, filas).map((ave, fila) => {
      const grande = (ave.escala * LARGO_M * porPixel) / Math.max(ave.metros, 0.1) > PIXELES_DE_CERCA && deCerca < PLUMA_POR_PLUMA
      if (grande) deCerca++
      const nombre = `${ave.malla}${grande ? 0 : 1}`
      const escribir = ave.malla === 'vuelo' ? escribirVuelo : escribirPosada
      escribir(huesos.image.data, fila, marcoDe(ave), ave.pose)
      mallas[nombre].geometry.attributes.aAve.setXYZW(cuentas[nombre]++, fila, ave.especie, ave.velo, ave.azar)
      return { ...ave, fila }
    })
    huesos.needsUpdate = true
    for (const [nombre, malla] of Object.entries(mallas)) {
      malla.visible = cuentas[nombre] > 0
      malla.geometry.instanceCount = cuentas[nombre]
      malla.geometry.attributes.aAve.needsUpdate = true
    }
  }

  /** Un ave puesta a mano: lo que no diga, de una guacamaya cualquiera en crucero o parada en una cumbrera. */
  function completar({ malla, especie = 0, fase = 0.1, opciones = {}, inclina = 0.47, semilla = 1, pose = {}, ...resto }, k) {
    const suya = malla === 'vuelo' ? poseDeVuelo(fase, opciones) : { ...gestoPosada(0, semilla), inclina, carga: 0 }
    return { id: `fija${k}`, malla, especie, rumbo: 0, cabeceo: 0, alabeo: 0, escala: ESPECIES[especie].escala, velo: 1, azar: 0.5, ...resto, pose: { ...suya, ...pose } }
  }

  /**
   * Un cuadro del bucle. `camara`: la de la vista; `recorre`: a pie, en carro o en la avioneta; `arboles`: las capas de árboles
   * que haya; `holgado`: si el equipo dibuja con todos los píxeles aunque la vista se mueva.
   */
  function actualizar({ camara, recorre = false, arboles = [], holgado = true }) {
    for (const a of arboles) if (a && !arbolesLeidos.has(a)) { arbolesLeidos.add(a); perchero.agregar(perchasDeArboles(a.userData.grupos)) }
    const ahora = reloj(), dt = Math.min(Math.max(ahora - antes, 0), PEDIDO_MAXIMO_S)
    antes = ahora
    const vista = vistaDeCamara(camara), movida = !camaraAntes.equals(camara.matrixWorld)
    camaraAntes.copy(camara.matrixWorld)
    // cuántos píxeles mide un ave también depende de la ventana y del ángulo de la cámara
    const lente = [altoPx(), camara.fov, camara.zoom, camara.aspect].join(), otraLente = lente !== lenteAntes
    lenteAntes = lente
    sinMover = movida ? 0 : sinMover + dt
    const visible = pestañaVisible(), vuelan = visible && !quieto && !porSoftware && !reducirMovimiento()
    const gestos = vuelan && sinMover < (holgado ? GESTOS_S : GESTOS_CORTOS_S)
    if (!fijadas) cielo.avanzar(dt, vista, { epocaEn, enPie, vuelan, gestos, movida, recorre, holgado })
    const todas = fijadas ?? cielo.aves()
    const seVen = todas.map((a) => (a.metros === undefined ? { ...a, metros: Math.hypot(...a.p.map((v, e) => v - vista.ojo[e])) } : a))
      .filter((a) => a.velo > 0.01 && enCampo(vista, a.p, 1.5 * a.escala)).sort((a, b) => a.metros - b.metros)
    const seMueven = !fijadas && seVen.some((a) => (a.malla === 'vuelo' ? vuelan : gestos && a.metros < GESTOS_A_M))
    const nueva = seVen.map((a) => `${a.id}@${a.p[1].toFixed(2)}`).join() // con el alto: el relieve puede llegar después que ellas
    if (seMueven || movida || otraLente || nueva !== firma) dibujar(seVen, vista)
    if (visible && (seMueven || nueva !== firma)) pedir()
    firma = nueva
  }

  return {
    grupo, huesos, actualizar,
    /** Las perchas de una baldosa de casas (perchasDeCasas, en el worker). */
    perchas: (lista) => perchero.agregar(leerPerchas(lista).map(perchaDeCasa)),
    /** Pone estas aves, quietas, en vez de las que haya ({ malla, especie, p, rumbo, fase… }); null las suelta. Para las capturas. */
    fijar(aves) { fijadas = aves?.map(completar) ?? null; firma = '·' },
    /** Que salga una bandada ya. */
    apurar: () => cielo.apurar(),
    /** Lo que ven los E2E (window.lab.guacamayas). */
    estado: () => ({ perchas: { ...perchero.cuantas }, bandadas: cielo.bandadas, cuadrosPedidos, aves: dibujadas.map(({ id, malla, especie, p, rumbo, metros, fila, escala }) => ({ id, malla, especie, p, rumbo, metros, fila, escala })) }),
  }
}
