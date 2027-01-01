/**
 * El plano de cada época sobre la hoja (plano/epocas.json, tools/planos-epocas.mjs): cada plano viejo
 * calzado es una textura con alfa que cubre solo su recorte de la hoja de 1936. El shader
 * (src/shader/plano.js) recibe el de la época "de" y el de la época "a" de la ola y los funde con su
 * frente; fuera de cada plano (alfa 0), y en 1936, se ve el plano de 1936.
 */

/**
 * El plano calzado de la época `año`: el suyo; antes del primero (1578: Pimentel es un esquema, no se
 * puede calzar) el más antiguo, que es lo más cercano en el tiempo; si no (1936), null: el de 1936.
 */
export function planoDeEpoca(año, planos) {
  if (año === undefined || !planos?.length) return null
  const exacto = planos.find((p) => p.año === año)
  if (exacto) return exacto
  const primero = planos.reduce((a, b) => (b.año < a.año ? b : a))
  return año < primero.año ? primero : null
}

/** [x0, y0, x1, y1] del recorte (píxeles de la hoja) en coordenadas de la hoja normalizadas, y hacia abajo. */
export const rectHoja = ([x0, y0, x1, y1], { ancho, alto }) => [x0 / ancho, y0 / alto, x1 / ancho, y1 / alto]

const HOLGURA = 1.5 // un texel puede ocupar hasta un píxel y medio antes de pasar al nivel siguiente (como src/plano-niveles.js)

/**
 * El índice del nivel de `niveles` que pide la vista (#614, fase 2.3): `dist` metros de la cámara a lo que
 * mira, `altoPx` píxeles de alto del lienzo, `fov` grados; `ladoM`, los metros que cubre el plano por su lado
 * mayor. El chico alcanza mientras cada texel suyo ocupe poco más de un píxel. Nunca más de lo que admite la
 * GPU; en un equipo liviano, siempre el chico.
 */
export function nivelDePlano(niveles, { dist, altoPx, fov, ladoM, liviano = false, maxTextura = 8192 }) {
  if (liviano) return 0
  const metrosPorPixel = (2 * dist * Math.tan((fov * Math.PI) / 360)) / altoPx
  let nivel = 0
  while (nivel + 1 < niveles.length && niveles[nivel + 1].lado <= maxTextura && ladoM / niveles[nivel].lado > metrosPorPixel * HOLGURA) nivel++
  return nivel
}

/**
 * Las texturas de los planos de época: las baja la primera vez que hacen falta y guarda solo las de la ola
 * en curso (de, a) y la precargada; las demás se liberan. `cargar(url)` → promesa de textura; `vacio`, la
 * textura transparente de las ranuras sin plano (U.uPlanoDe/A, con su rectángulo en U.uPlanoDeRect/ARect).
 * Las épocas se nombran por el año de su plano (planoDeEpoca), null = 1936. Cada plano entra en su nivel
 * chico y sube solo cuando la vista lo pide (`pedirNivel`): el de 1946 a 8192 son 272 MB de GPU.
 */
export function crearPlanosDeEpoca({ planos, hoja, cargar, U, pedirCuadro, vacio, liviano, maxTextura }) {
  const porAño = new Map(planos.map((p) => [p.año, p]))
  const cache = new Map() // año → { textura, primero, mejor }
  let enUso = [null, null]
  let precargado = null

  function poner() {
    for (const [ranura, año] of [['De', enUso[0]], ['A', enUso[1]]]) {
      const textura = cache.get(año)?.textura
      U[`uPlano${ranura}`].value = textura ?? vacio
      if (textura) U[`uPlano${ranura}Rect`].value.fromArray(rectHoja(porAño.get(año).recorte, hoja))
    }
  }

  // un pedido cuya entrada ya fue descartada (o reemplazada) no toca el caché: si trae textura, se libera
  function traer(año, e, url) {
    const vigente = () => cache.get(año) === e
    return cargar(url).then((t) => {
      if (!vigente()) return t.dispose()
      const vieja = e.textura
      e.textura = t
      poner() // las ranuras dejan la vieja antes de liberarla
      vieja?.dispose()
      pedirCuadro(3)
    }).catch((err) => {
      console.warn(`plano de ${año}: ${err.message}`)
      if (vigente() && !e.textura) cache.delete(año) // sin nada que mostrar: la próxima vez se vuelve a pedir
    })
  }

  function pedir(año) {
    if (año === null || !porAño.has(año)) return null
    let e = cache.get(año)
    if (!e) {
      e = { textura: null, nivel: 0 }
      cache.set(año, e)
      e.primero = e.ultimo = traer(año, e, porAño.get(año).niveles[0].url)
    }
    return e
  }

  /** Sube el plano de `año` al nivel `nivel` si todavía no lo pidió; nunca baja. Va detrás del que esté en camino. */
  function subir(año, nivel) {
    const e = cache.get(año)
    if (!e || nivel <= e.nivel) return
    e.nivel = nivel
    const { url } = porAño.get(año).niveles[nivel]
    // (si mientras tanto pidieron uno más alto, este se saltea)
    e.ultimo = e.ultimo.then(() => (cache.get(año) === e && e.nivel === nivel ? traer(año, e, url) : null))
  }

  function descartar() {
    const quedan = new Set([...enUso, precargado])
    for (const [año, e] of cache) {
      if (quedan.has(año)) continue
      e.textura?.dispose()
      cache.delete(año)
    }
  }

  return {
    /** Precarga el plano (solo el nivel chico); resuelve cuando llegó o falló (nunca rechaza). */
    preparar(año) {
      precargado = año
      const e = pedir(año)
      descartar()
      return e ? e.primero : Promise.resolve()
    },
    /** La ola va de la época `de` a la `a`: sus planos a las ranuras, en el nivel chico (o el que ya tengan). */
    usar(de, a) {
      enUso = [de, a]
      pedir(de)
      pedir(a)
      poner()
      descartar()
    },
    /** Los planos en uso suben al nivel que pide la vista (`{ dist, altoPx, fov }`); para llamar en cada cuadro. */
    pedirNivel({ dist, altoPx, fov, soloRecorte1946 = false }) {
      for (const año of new Set(enUso)) {
        // En color sueloColor anula el dibujo de 1946. Conservar el
        // recorte chico para planoViejo. Al pedir tinta se amplía como siempre.
        if (año === 1946 && soloRecorte1946) continue
        const plano = porAño.get(año)
        if (!plano || !cache.has(año)) continue
        const [x0, y0, x1, y1] = plano.recorte
        const ladoM = Math.max(x1 - x0, y1 - y0) * (hoja.metro ?? 1)
        subir(año, nivelDePlano(plano.niveles, { dist, altoPx, fov, ladoM, liviano, maxTextura }))
      }
    },
    get cargados() { return [...cache.keys()] },
  }
}
