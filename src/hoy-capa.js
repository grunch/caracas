/**
 * Las texturas de «lo de hoy» (H): la de lejos (2048) al encender; la de cerca (8192, unos 272 MiB en la GPU con sus
 * mipmaps) solo mientras la vista la aprovecha (#663). El shader (src/shader/hoy.js) empieza a mezclarla por debajo
 * de 3,5 texeles suyos por píxel: ahí se pide, y se suelta algo más lejos y tras un rato, para que ir y venir cerca
 * del borde no la baje ni la suba otra vez. Llega con `import()` la primera vez que se enciende.
 */
import { HOY_CERCA, HOY_LEJOS, LADO_CERCA, texturasHoy } from './hoy.js'

export const ENTRAR_TEXELES = 3.5
export const SALIR_TEXELES = 4 // en una pantalla de 800 px de alto, la vista más lejana del mapa (9 km) da 5,4
export const SOLTAR_MS = 30000

/**
 * Cuántos texeles de la de cerca caben en un píxel donde el suelo se ve más de cerca: el borde de abajo de la
 * pantalla, o lo que queda justo bajo la cámara si entra en ella. `dist`: metros de la cámara a lo que mira; `pitch`:
 * su inclinación en radianes; `fov`: grados; `altoPx`: alto del lienzo; `anchoHoja`: metros que cubre la textura.
 */
export function texelesMasCercanos({ dist, pitch = Math.PI / 2, fov, altoPx, anchoHoja }) {
  const medio = (fov * Math.PI) / 360
  const metrosPorPixel = (2 * dist * Math.tan(medio)) / altoPx
  const abajo = Math.sin(Math.min(Math.PI / 2, pitch + medio))
  return (metrosPorPixel * Math.sin(pitch) * Math.cos(medio)) / (abajo * abajo) / (anchoHoja / LADO_CERCA)
}

/**
 * `cargar(url, señal)`: la promesa de la textura; `maxTextura` y `liviano` dicen si el equipo admite la de 8192
 * (texturasHoy, src/hoy.js).
 * `activar(prendida)` enciende o apaga la capa; `mirar(vista)`, en cada cuadro, decide si hace falta la de cerca.
 */
export function crearCapaHoy({ U, cargar, maxTextura, liviano, anchoHoja, pedirCuadro, avisar = (m) => console.warn(m) }) {
  const conCerca = texturasHoy({ maxTextura, liviano }).includes(HOY_CERCA)
  const respaldo = U.tHoyCerca.value // la de 1×1 del material, que no se libera
  let prendida = false
  let lejosPedida = false
  let cerca = null // { corte, textura }: lo que está pedido o puesto
  let fallo = false // la última bajada falló: no se insiste hasta alejarse o apagar
  let reloj = null

  function pedirLejos() {
    if (lejosPedida) return
    lejosPedida = true
    cargar(HOY_LEJOS).then((t) => {
      U.uHoyLejosRes.value.set(t.image.width, t.image.height)
      U.tHoyLejos.value = t
      pedirCuadro(3)
    }).catch((e) => { lejosPedida = false; avisar(`hoy: ${e.message}`) })
  }

  function pedirCerca() {
    const esta = cerca = { corte: new AbortController(), textura: null }
    cargar(HOY_CERCA, esta.corte.signal).then((t) => {
      if (cerca !== esta) return t.dispose() // se soltó mientras se decodificaba
      esta.textura = t
      U.uHoyCercaRes.value.set(t.image.width, t.image.height)
      U.tHoyCerca.value = t
      U.uHoyCercaOn.value = 1
      pedirCuadro(3)
    }).catch((e) => {
      if (cerca !== esta) return // la cortamos nosotros
      cerca = null
      fallo = true
      avisar(`hoy de cerca: ${e.message}`)
    })
  }

  function soltar() {
    reloj = null
    const esta = cerca
    cerca = null
    if (!esta) return
    esta.corte.abort()
    if (!esta.textura) return
    U.uHoyCercaOn.value = 0
    U.tHoyCerca.value = respaldo
    esta.textura.dispose()
    pedirCuadro(3)
  }

  const quedarse = () => { clearTimeout(reloj); reloj = null }
  const soltarLuego = () => { if (cerca) reloj ??= setTimeout(soltar, SOLTAR_MS) }

  return {
    activar(si) {
      prendida = si
      if (si) return pedirLejos()
      fallo = false
      if (cerca && !cerca.textura) { quedarse(); soltar() } else soltarLuego()
    },
    mirar(vista) {
      if (!prendida || !conCerca) return
      const texeles = texelesMasCercanos({ ...vista, anchoHoja })
      if (texeles <= ENTRAR_TEXELES) {
        quedarse()
        if (!cerca && !fallo) pedirCerca()
      } else if (texeles > SALIR_TEXELES) {
        fallo = false
        soltarLuego()
      }
    },
  }
}
