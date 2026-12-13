/**
 * El centro de la ciudad primero (src/ciudad-centro.js): si el release trae el pak del centro y el pak entero
 * todavía no llegó, se levantan sus cuatro baldosas ya; el resto llega con el pak entero. Sus mallas son las
 * mismas que saldrían del pak entero (lo comprueba tools/empacar-centro.mjs), así que el pak entero no levanta las
 * que ya están (`yaEstan`, src/ciudad-pedido.js) y las que coincidan en el camino se descartan al llegar
 * (src/main.js). Si el pak del centro no está o algo falla, no pasa nada: la ciudad entera llega igual.
 *
 * `cargarCentro()`: el pak del centro ya decodificado (rechaza si no hay: un release viejo da 404, y Vite sirve
 * index.html por lo que no existe); `yaEstaLaEntera()`: ¿llegó el pak entero?; `levantar(datos)`: levanta las
 * baldosas del centro. Devuelve si se levantó.
 */
export async function levantarCentro({ cargarCentro, yaEstaLaEntera, levantar, avisar = () => {} }) {
  let datos
  try {
    datos = await cargarCentro()
  } catch {
    return false // un release sin pak del centro: lo normal hasta que se regeneren los datos
  }
  if (!datos || yaEstaLaEntera()) return false
  try {
    await levantar(datos)
    return true
  } catch (e) {
    avisar(`ciudad: el centro no se pudo levantar antes (${e.message}); llega con la ciudad entera`)
    return false
  }
}
