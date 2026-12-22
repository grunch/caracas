/**
 * Levantar las casas fuera del hilo de la página, por baldosas (src/baldosas.js): `pedirCiudad` reparte el
 * trabajo entre uno o más workers (src/ciudad-trabajador.js); cada uno levanta sus baldosas y las manda de a
 * una, con su geometría transferida sin copia. Con `primera` (la época con que abre el sitio), cada worker
 * hace dos pases: primero lo que se ve en esa época, después el resto.
 * Si no hay worker, o uno falla, su parte se levanta acá mismo, cediendo el hilo entre baldosa y baldosa.
 */
import { crearCoords } from './coords.js'

const cederElHilo = () => new Promise((ok) => setTimeout(ok))

/**
 * Del lado de la página. `crearTrabajador()`: un worker nuevo (null: sin workers, todo en este hilo);
 * `cuantos`: entre cuántos se reparte. `alLlegar(baldosa)` recibe cada baldosa; `alTerminarPase(pase)` avisa
 * cuando todas las partes terminaron ese pase. La promesa se cumple cuando llegó la ciudad entera y falla si
 * los datos no sirven. `avisar` recibe el motivo cuando una parte se levanta en este hilo (o cuando no llegó el
 * módulo que reparte el pak: `cargarReparto`).
 * Con `zonas` (las de supresión de los hitos), cada parte suprime sus casas antes de levantarlas (src/ciudad-partes.js)
 * y `alSuprimir(vida)` recibe, una vez, la vida del pak entero con los hitos puestos, apenas la mandaron todas las
 * partes (antes de que terminen de levantar); la promesa se cumple con `{ vida }` (sin zonas, con `{}`). Las casas sin
 * huella no se levantan, pero van a la parte 0 para que las suprima (src/ciudad-reparto.js): chocan al caminar.
 * Con `soloBaldosas` (ids), solo se levantan esas (src/ciudad-partes.js). `yaEstan()`: las claves «id|pase» de las
 * baldosas que ya están en la escena; se pregunta al mandar cada parte, que no las levanta otra vez (#663).
 * `soltarTrabajador(t)` recibe el worker que terminó bien, para otro pedido (src/trabajador-unico.js); por omisión se
 * termina. El que falla se termina siempre.
 */
export function pedirCiudad({
  datos, plano, primera = null, conFrentes = false, cuantos = 1, crearTrabajador = null, zonas = null, soloBaldosas = null, yaEstan = () => [],
  alLlegar, alTerminarPase = () => {}, alSuprimir = () => {}, avisar = (m) => console.warn(m), ceder = cederElHilo,
  soltarTrabajador = (t) => t.terminate(),
  cargarReparto = () => import('./ciudad-reparto.js'),
  // lo que levanta las casas en este hilo (sin workers, o si uno falla) llega aparte: con él, la extrusión entera y la
  // supresión de techos, que con workers no hacen falta en la página (#422, C1b)
  cargarPartes = () => import('./ciudad-partes.js'),
}) {
  const de = crearTrabajador ? Math.max(1, cuantos) : 1
  const terminaron = new Map() // pase → cuántas partes lo terminaron
  const finDePase = (pase) => {
    terminaron.set(pase, (terminaron.get(pase) ?? 0) + 1)
    if (terminaron.get(pase) === de) alTerminarPase(pase)
  }
  // la vida de todo el pak con los hitos puestos: cada parte escribe la de sus casas (las del halo, repetidas, dan igual)
  const vida = zonas ? (datos.vida ? Uint32Array.from(datos.vida) : new Uint32Array(datos.techos.length / 4)) : null
  let faltanVidas = de
  const recibirVida = (suya, numeros) => {
    if (numeros) numeros.forEach((t, k) => { vida[t] = suya[k] })
    else vida.set(suya)
    if (--faltanVidas === 0) alSuprimir(vida)
  }

  function unaParte({ datos: suyos, baldosas = null, parte = 0, numeros = null }) {
    const pedido = { ...(baldosas ? { datos: suyos, plano, primera, baldosas } : { datos, plano, primera, parte, de }), ...(zonas ? { zonas } : {}), ...(soloBaldosas ? { soloBaldosas } : {}) }
    const salvo = yaEstan()
    if (conFrentes) pedido.conFrentes = true
    if (salvo.length) pedido.salvo = salvo
    const llegaron = new Set() // lo que esta parte ya entregó: si el worker se cae a medias, no se repite
    const pasesHechos = new Set()
    let vidaHecha = false
    const recibir = (mensaje) => {
      if (mensaje.vida) {
        if (!vidaHecha) { vidaHecha = true; recibirVida(mensaje.vida, baldosas ? numeros : null) }
      } else if (mensaje.baldosa) {
        const clave = `${mensaje.baldosa.id}|${mensaje.baldosa.pase}`
        if (!llegaron.has(clave)) { llegaron.add(clave); alLlegar(mensaje.baldosa) }
      } else if (mensaje.finDePase !== undefined && !pasesHechos.has(mensaje.finDePase)) {
        pasesHechos.add(mensaje.finDePase)
        finDePase(mensaje.finDePase)
      }
    }
    const aMano = async (motivo) => {
      if (motivo) avisar(`ciudad: las casas se levantan en el hilo de la página (${motivo})`)
      const { partesDeCiudad } = await cargarPartes()
      for (const mensaje of partesDeCiudad(pedido)) {
        recibir(mensaje)
        await ceder() // entre baldosa y baldosa, la página atiende a quien la toca
      }
    }
    if (!crearTrabajador) return aMano(null)
    return new Promise((listo, mal) => {
      let trabajador
      const respaldo = (motivo) => {
        trabajador?.terminate()
        aMano(motivo).then(listo, mal)
      }
      try {
        trabajador = crearTrabajador()
      } catch (e) {
        respaldo(e.message)
        return
      }
      trabajador.onmessage = ({ data }) => {
        if (data.fin) { soltarTrabajador(trabajador); listo() }
        // un error del worker al levantar es de los datos: en este hilo fallaría igual
        else if (data.error) { trabajador.terminate(); mal(new Error(data.error)) }
        else recibir(data)
      }
      // el worker no cargó o se cayó (un navegador sin workers de módulo, una política que los bloquea)
      trabajador.onerror = (e) => { e.preventDefault?.(); respaldo(e.message || 'el worker no arrancó') }
      trabajador.postMessage(pedido)
    })
  }
  const fin = () => (vida ? { vida } : {})
  return (async () => {
    if (de === 1) return unaParte({ datos }).then(fin)
    // cada worker recibe solo sus baldosas y el halo de sus vecinas, no el pak entero (src/ciudad-reparto.js); las
    // partes se arman de a una y entre una y otra la página respira. El módulo llega aparte (no hace falta al abrir);
    // si no llega, cada worker recibe el pak entero y se queda con su parte, como antes
    const reparto = await cargarReparto().then(({ crearReparto }) => crearReparto(datos, crearCoords(plano), de), (e) => {
      avisar(`ciudad: cada worker recibe el pak entero (${e.message})`)
      return { parte: (parte) => ({ datos, parte }) }
    })
    const enCamino = []
    for (let parte = 0; parte < de; parte++) {
      await ceder()
      const enviada = unaParte(reparto.parte(parte))
      enviada.catch(() => {}) // si falla mientras se arman las demás, lo dice Promise.all (sin aviso de rechazo suelto)
      enCamino.push(enviada)
    }
    await Promise.all(enCamino)
    return fin()
  })()
}
