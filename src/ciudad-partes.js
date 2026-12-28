/**
 * Lo que hace cada worker de casas (src/ciudad-trabajador.js, o la página si no hay workers): levantar sus baldosas
 * y mandarlas de a una (src/ciudad-pedido.js reparte el trabajo). Aparte de ciudad-pedido.js para que el worker no
 * cargue el reparto del pak, que es cosa de la página.
 */
import { prepararCasas, extruirCasas, paqueteDeGeometria, transferiblesDe } from './ciudad.js'
import { repartirEnBaldosas, ordenarPorVida, seVeEntre } from './baldosas.js'
import { crearCoords } from './coords.js'
import { suprimirTechos } from './hitos/suprimir.js'
import { perchasDeCasas } from './guacamayas/perchas-casas.js'

/**
 * Con `zonas` (las de supresión de los hitos, zonasDeSupresion en src/hitos/suprimir.js), primero suprime las casas
 * que recibió y manda `{ vida }`: la que les queda a esas casas, en su orden (#422, C1b: antes lo hacía la página con
 * el pak entero, una tarea larga al abrir). Cada casa se suprime sola, así que suprimir la parte da lo mismo que
 * suprimir el pak entero y repartirlo. Después, las baldosas de la parte, de a una: los mensajes
 * `{ baldosa: { id, pase, paquete, tramos, perchas } }` y, al terminar cada pase, `{ finDePase }`. Una baldosa sin nada que
 * levantar en un pase no se manda. Las baldosas son las que trae `baldosas` ([{ id, numeros }], de repartirDatos:
 * `datos` lleva solo esas casas y su halo) o, si no viene, la parte `parte` de `de` del pak entero (una de cada `de`,
 * por cercanía a la plaza). Con `soloBaldosas` (ids), de esas solo se levantan las nombradas: las demás casas quedan
 * de vecinas (el centro de la ciudad, que llega antes en su propio pak: src/ciudad-centro.js). Con `salvo`
 * (claves «id|pase»), esos pares no se levantan porque ya están en la escena (#663): sus casas siguen de vecinas, se
 * suprimen igual y el fin del pase se avisa como siempre. `perchas`: dónde se posan las guacamayas en esas casas.
 */
export function* partesDeCiudad({ datos: recibidos, plano, primera = null, baldosas = null, parte = 0, de = 1, zonas = null, soloBaldosas = null, salvo = null }) {
  let datos = recibidos
  if (zonas) {
    const vida = suprimirTechos(recibidos, zonas)
    yield { vida }
    datos = { ...recibidos, vida }
  }
  const preparado = prepararCasas(datos, crearCoords(plano))
  const todas = baldosas ?? repartirEnBaldosas(preparado.casas).filter((_, k) => k % de === parte)
  const mias = soloBaldosas ? todas.filter((b) => soloBaldosas.includes(b.id)) : todas
  const enLaPrimera = (t) => seVeEntre(t.nace, t.muere, primera, primera)
  const pases = primera === null ? [null] : [enLaPrimera, (t) => !enLaPrimera(t)]
  for (const [pase, quiere] of pases.entries()) {
    for (const { id, numeros } of mias) {
      if (salvo?.includes(`${id}|${pase}`)) continue
      const crudo = extruirCasas(preparado, { numeros, quiere })
      if (!crudo.indices.length) continue
      const { indices, tramos } = ordenarPorVida(crudo.indices, crudo.vidas)
      const paquete = paqueteDeGeometria({ ...crudo, indices })
      yield { baldosa: { id, pase, paquete, tramos, perchas: perchasDeCasas(paquete) } }
    }
    yield { finDePase: pase }
  }
}

/** Del lado del worker: atiende un pedido y contesta sus mensajes, `{ fin: true }` al terminar o `{ error }`. */
export function atenderPedido(pedido, responder) {
  try {
    for (const mensaje of partesDeCiudad(pedido)) {
      responder(mensaje, mensaje.baldosa ? transferiblesDe(mensaje.baldosa.paquete) : [])
    }
    responder({ fin: true })
  } catch (e) {
    responder({ error: e.message })
  }
}
