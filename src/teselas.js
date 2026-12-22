/**
 * Teselas finas del plano (plano/f/<i>-<j>.webp, 3072 px): de cerca, el shader usa las cuatro que
 * rodean lo que se mira en vez de la textura de 8192, que no alcanza para leer los rótulos.
 */
export const RANURAS = 4
const EN_CACHE = 8
// una tesela en camino se corta cuando el destino queda a más de una tesela de ella: las del bloque están, a lo sumo, a
// media, así que ir y venir por un borde no corta nada
const LEJOS_EN_TESELAS = 1

/** En un equipo liviano o mínimo alcanza el plano de 4096: las teselas de 3072 px suman cientos de MB de VRAM. */
export function usarTeselasFinas({ laminas, maxTextura, liviano = false, minimo = false }) {
  return !liviano && !minimo && laminas.tesela <= maxTextura
}

/** En color estable solo el corte de 1936 usa el dibujo base en sueloColor. Al fundir se conservan ambas hojas. */
export function mostrarDetalleDelPlano({ color, epoca, planos, transicion }) {
  return color < 1 || planos || transicion || epoca === 5
}

/** Las columnas (o filas) del par más cercano al punto: la suya y la vecina hacia el borde más próximo. */
function par(pos, largo, tesela, cuantas) {
  const p = Math.min(largo - 1, Math.max(0, pos))
  const k = Math.floor(p / tesela)
  if (cuantas === 1) return [0]
  let vecina = p - k * tesela < tesela / 2 ? k - 1 : k + 1
  if (vecina < 0 || vecina >= cuantas) vecina = k === 0 ? 1 : k - 1
  return [Math.min(k, vecina), Math.max(k, vecina)]
}

/** Nombres "<i>-<j>" del bloque de (hasta) 2×2 teselas alrededor del píxel (px, py) del plano. */
export function teselasCercanas(px, py, { ancho, alto, tesela, cols, rows }) {
  const columnas = par(px, ancho, tesela, cols)
  const filas = par(py, alto, tesela, rows)
  return filas.flatMap((j) => columnas.map((i) => `${i}-${j}`))
}

/** [x0, y0, x1, y1] de la tesela en coordenadas de la hoja normalizadas (0–1, y hacia abajo). */
export function rectTesela(nombre, { ancho, alto, tesela }) {
  const [i, j] = nombre.split('-').map(Number)
  return [(i * tesela) / ancho, (j * tesela) / alto, Math.min((i + 1) * tesela, ancho) / ancho, Math.min((j + 1) * tesela, alto) / alto]
}

/**
 * Mantiene cargadas las teselas que tocan y las pone en las ranuras del shader
 * (U.uFino[k], U.uFinoRect[k], U.uFinoOn[k]). Se muestran las que rodean la vista y se piden las del destino: de un
 * vuelo no se bajan las del camino, y las que venían para otro destino se cortan (#663; cada una pesa más de 1 MB).
 * `cargar(url, señal)` devuelve una promesa de textura y corta la descarga si se aborta la señal;
 * `respaldo()`, la textura viva que ocupa las ranuras inactivas (el shader muestrea todas, y una
 * textura liberada que siguiera ahí la volvería a subir three.js y se perdería esa memoria).
 */
export function crearTeselasFinas({ laminas, cargar, U, pedirCuadro, respaldo }) {
  const cache = new Map() // nombre → { textura, pedida, uso }
  let reloj = 0

  function pedir(nombre) {
    let e = cache.get(nombre)
    if (!e) {
      e = { textura: null, uso: 0, corte: new AbortController() }
      // un pedido cuya entrada ya fue expulsada (o reemplazada) no toca el caché: si trae textura, se libera
      const vigente = () => cache.get(nombre) === e
      e.pedida = cargar(`plano/f/${nombre}.webp`, e.corte.signal)
        .then((t) => {
          if (!vigente()) return t.dispose()
          e.textura = t
          pedirCuadro(3)
        })
        .catch(() => { if (vigente()) cache.delete(nombre) })
      cache.set(nombre, e)
    }
    e.uso = ++reloj
    return e
  }

  /** Corta las que siguen en camino y ya no hacen falta: lejos de `destino`, o todas si allá no se usan. */
  function cortarLejanas({ px, py, activo }) {
    const { tesela } = laminas
    const aTeselas = (pos, k) => Math.max(k * tesela - pos, pos - (k + 1) * tesela, 0) / tesela
    for (const [nombre, e] of cache) {
      if (e.textura) continue
      const [i, j] = nombre.split('-').map(Number)
      if (activo && Math.max(aTeselas(px, i), aTeselas(py, j)) <= LEJOS_EN_TESELAS) continue
      cache.delete(nombre)
      e.corte.abort()
    }
  }

  function descartarViejas(enUso) {
    const limite = enUso.size ? EN_CACHE : 0
    const sobrantes = [...cache.entries()].filter(([n]) => !enUso.has(n)).sort((a, b) => a[1].uso - b[1].uso)
    while (cache.size > limite && sobrantes.length) {
      const [nombre, e] = sobrantes.shift()
      e.textura?.dispose()
      cache.delete(nombre)
      if (!e.textura) e.corte.abort()
    }
  }

  /**
   * px, py: píxel del plano que se mira; activo: si la cámara está lo bastante cerca. `destino`: lo mismo, de adonde va
   * la vista (si no viene, está quieta).
   */
  function update(px, py, activo, destino = { px, py, activo }) {
    cortarLejanas(destino)
    const pedidas = destino.activo ? teselasCercanas(destino.px, destino.py, laminas) : []
    pedidas.forEach(pedir)
    const nombres = activo ? teselasCercanas(px, py, laminas) : []
    for (let k = 0; k < RANURAS; k++) {
      const nombre = nombres[k]
      const e = cache.get(nombre)
      const lista = Boolean(e?.textura)
      if (lista) e.uso = ++reloj
      U.uFinoOn.value[k] = lista ? 1 : 0
      U.uFino.value[k] = lista ? e.textura : respaldo()
      if (lista) U.uFinoRect.value[k].fromArray(rectTesela(nombre, laminas))
    }
    descartarViejas(new Set([...nombres, ...pedidas]))
  }

  return { update, get cargadas() { return [...cache.keys()] } }
}
