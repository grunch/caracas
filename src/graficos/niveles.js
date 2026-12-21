/** Detalle experimental de cercanía. La malla básica sigue a cargo del visor en los tres perfiles. */
import { seVeEntre } from '../baldosas.js'

const limite = (distanciaM, pixeles, cupo) => Object.freeze({ distanciaM, pixeles, cupo })

// Por categoría: alcance en metros, tamaño mínimo en pantalla y máximo de baldosas con detalle.
// Sin cupo en mínimo. No cambia los umbrales del visor clásico de src/calidad.js.
export const LIMITES_DETALLE = Object.freeze({
  completo: Object.freeze({
    friso: limite(120, 8, 4),
    teja: limite(180, 6, 4),
    madera: limite(75, 12, 3),
    pavimento: limite(90, 10, 3),
    follaje: limite(100, 10, 2),
  }),
  liviano: Object.freeze({
    friso: limite(60, 16, 2),
    teja: limite(90, 12, 2),
    madera: limite(35, 24, 1),
    pavimento: limite(45, 20, 1),
    follaje: limite(50, 20, 1),
  }),
  minimo: Object.freeze({}),
})

const clave = (id, pase) => JSON.stringify([id, pase])
const porPrioridad = (a, b) => a.prioridad - b.prioridad || (a.clave < b.clave ? -1 : a.clave > b.clave ? 1 : 0)

/**
 * La distancia al borde aproxima el tamaño de la pieza más cercana en la baldosa. 'metros' mide el
 * rasgo a distinguir, no la baldosa. Retener hasta un 20 % más lejos o un 20 % menos de píxeles.
 */
function evaluar(ficha, limite, ojo, focal, desde, hasta) {
  const { metros, nace = 0, muere = 0, tramos } = ficha.baldosa
  const { centro, radio = 0 } = ficha.baldosa.esfera ?? ficha.baldosa
  // Descartar la mayoría de las baldosas sin recorrer sus tramos ni calcular raíces.
  const x = ojo.x - centro[0], y = ojo.y - centro[1], z = ojo.z - centro[2]
  const alCentro2 = x * x + y * y + z * z
  const alcance = radio + limite.distanciaM * (ficha.dentro ? 1.2 : 1)
  if (alCentro2 > alcance * alcance) return false
  const d = Math.max(0, Math.sqrt(alCentro2) - radio)
  const px = metros * focal / Math.max(.01, d)
  if (!(px >= limite.pixeles * (ficha.dentro ? .8 : 1))) return false
  const viva = tramos ? tramos.some(t => seVeEntre(t.nace, t.muere, desde, hasta)) : seVeEntre(nace, muere, desde, hasta)
  if (!viva) return false
  // Dentro del cupo se favorece a quien ya está, para no alternar entre dos vecinas casi equidistantes.
  ficha.prioridad = d * (ficha.dentro ? .9 : 1)
  return true
}

/**
 * Una ficha por categoría y baldosa (id, pase). 'cambiar(baldosa, activa, textura)' monta o retira
 * el detalle y pide un cuadro. La referencia al atlas pertenece al gestor hasta después de retirarlo.
 * Las categorías sin atlas se aplican sin esperar. Perfil y piloto son los efectivos al arrancar.
 */
export function crearNiveles({ perfil, texturas, cambiar, detalleColonial = false }) {
  const grupos = new Map(Object.entries(LIMITES_DETALLE[perfil] ?? LIMITES_DETALLE.minimo)
    .map(([categoria, limite]) => [categoria, { limite, fichas: new Map(), candidatas: [] }]))

  function agregar(baldosa) {
    const { id, pase = 0, categoria, piloto } = baldosa
    const grupo = grupos.get(categoria)
    if (!grupo || (piloto && detalleColonial)) return
    const llave = clave(id, pase)
    if (grupo.fichas.has(llave)) return
    grupo.fichas.set(llave, { clave: llave, baldosa, dentro: false, activa: false, pedido: null, prioridad: 0 })
  }

  function activar(ficha, textura) {
    ficha.activa = true
    cambiar(ficha.baldosa, true, textura)
  }

  function entrar(ficha) {
    ficha.dentro = true
    if (!ficha.baldosa.textura) return activar(ficha, null)
    const pedido = texturas.adquirir(ficha.baldosa.textura, { perfil })
    ficha.pedido = pedido
    pedido.lista.then(textura => {
      // La ola o la cámara pudieron sacar la baldosa e incluso volver a pedirla.
      if (ficha.pedido !== pedido) return
      if (textura) return activar(ficha, textura)
      // El gestor entrega null ante un fallo. Solo reintentar al salir y volver a entrar.
      ficha.pedido = null
      pedido.liberar()
    })
  }

  function salir(ficha, aplazar = false) {
    ficha.dentro = false
    const { activa, pedido } = ficha
    ficha.activa = false
    ficha.pedido = null
    if (activa) cambiar(ficha.baldosa, false, null)
    if (pedido && aplazar) porDevolver.push(pedido)
    else pedido?.liberar()
  }

  function quitar(id, pase = 0, categoria) {
    if (categoria === undefined) {
      for (const nombre of grupos.keys()) quitar(id, pase, nombre)
      return
    }
    const grupo = grupos.get(categoria)
    const llave = clave(id, pase)
    const ficha = grupo?.fichas.get(llave)
    if (!ficha) return
    grupo.fichas.delete(llave)
    salir(ficha)
  }

  // Si el mismo atlas pasa de una baldosa a otra en este cuadro, nunca llega a cero referencias.
  const porDevolver = []
  function actualizar({ camara, altoPx, epocas = [0, 0] }) {
    const focal = altoPx * (camara.zoom ?? 1) / (2 * Math.tan(camara.fov * Math.PI / 360))
    for (const { limite, fichas, candidatas } of grupos.values()) {
      for (const ficha of fichas.values()) {
        if (evaluar(ficha, limite, camara.position, focal, epocas[0], epocas[1])) candidatas.push(ficha)
        else if (ficha.dentro) salir(ficha, true)
      }
      if (candidatas.length > limite.cupo) candidatas.sort(porPrioridad)
      for (let i = limite.cupo; i < candidatas.length; i++) {
        if (candidatas[i].dentro) salir(candidatas[i], true)
      }
      for (let i = 0; i < Math.min(candidatas.length, limite.cupo); i++) {
        if (!candidatas[i].dentro) entrar(candidatas[i])
      }
      candidatas.length = 0
    }
    for (const pedido of porDevolver) pedido.liberar()
    porDevolver.length = 0
  }

  function estado() {
    let registradas = 0, activas = 0, pendientes = 0
    for (const { fichas } of grupos.values()) {
      registradas += fichas.size
      for (const ficha of fichas.values()) {
        if (ficha.activa) activas++
        else if (ficha.pedido) pendientes++
      }
    }
    return { registradas, activas, pendientes }
  }

  function liberar() {
    for (const { fichas } of grupos.values()) {
      for (const ficha of fichas.values()) salir(ficha)
      fichas.clear()
    }
    grupos.clear()
  }

  return { agregar, quitar, actualizar, estado, liberar }
}
