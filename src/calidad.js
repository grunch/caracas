/**
 * El nivel de calidad del equipo (specs/02, Arranque). Liviano: texturas de hasta 4096, sombras de 2048 y
 * menos píxeles por punto de pantalla.
 */

const LADO_CORTO_TELEFONO = 600
const TEXTURA_COMPLETA = 8192
const MEMORIA_MINIMA_GB = 4
const MEMORIA_MINIMO_GB = 2
const PIXELES = Object.freeze({ completo: 2, liviano: 1.5, minimo: 1 })
const ANISOTROPIA_LIVIANA = 2
const LADO_PROVISORIO = 256

/**
 * ¿Va en modo liviano? `?liviano` lo fuerza y `?pesado` lo impide; si no, un teléfono (lado corto de la
 * pantalla < 600), una GPU que no llega a texturas de 8192 o menos de 4 GB de memoria (sin el dato, que
 * Safari y Firefox no dan, cuenta como suficiente).
 */
export function esLiviano({ params, maxTextura, pantalla, memoria }) {
  if (params.has('liviano')) return true
  if (params.has('pesado')) return false
  return maxTextura < TEXTURA_COMPLETA || Math.min(pantalla.ancho, pantalla.alto) < LADO_CORTO_TELEFONO ||
    (memoria ?? MEMORIA_MINIMA_GB) < MEMORIA_MINIMA_GB
}

/**
 * ¿Va en el nivel mínimo? Por debajo del liviano, para equipos que no llegan: además de lo del liviano, sin
 * sombras, un píxel por punto y un solo worker. `?minimo` lo fuerza y `?pesado` lo impide; si no, un equipo
 * que declara 2 GB de memoria o menos.
 */
export function esMinimo({ params, memoria }) {
  if (params.has('minimo')) return true
  if (params.has('pesado')) return false
  return (memoria ?? Infinity) <= MEMORIA_MINIMO_GB
}

/**
 * Qué GPU pedirle al navegador al crear el contexto: la dedicada ('high-performance') solo si el equipo va a
 * calidad completa; un teléfono o un equipo liviano no gana nada y gasta batería (#614, fase 4.1). Se decide
 * antes de tener el contexto: lo que dice la GPU (maxTextura) todavía no se sabe y no cuenta. `perdidas`: los
 * contextos WebGL que ya perdió esta pestaña (src/contexto-perdido.js).
 */
export function preferenciaDeEnergia({ params, pantalla, memoria, perdidas = 0 }) {
  const baja = perdidas > 0 || esMinimo({ params, memoria }) || esLiviano({ params, maxTextura: Infinity, pantalla, memoria })
  return baja ? 'default' : 'high-performance'
}

const TRABAJADORES = Object.freeze({ completo: 4, liviano: 2 })

/**
 * Entre cuántos workers se reparte levantar las casas (src/ciudad-pedido.js): uno menos que los núcleos, para
 * que la página siga viva, hasta 4 (cada uno lee el pak entero: más workers es más memoria) o 2 en un equipo
 * liviano. Sin el dato de los núcleos, 2. Con el render por software (el CI, los E2E), uno solo: ahí dibujar
 * ya se lleva los núcleos.
 */
export function cuantosTrabajadores({ nucleos, liviano, software = false, minimo = false }) {
  if (software || minimo) return 1
  const tope = liviano ? TRABAJADORES.liviano : TRABAJADORES.completo
  return Math.max(1, Math.min(tope, (Number.isFinite(nucleos) && nucleos > 0 ? nucleos : 3) - 1))
}

/** Píxeles de render por punto de pantalla: en un teléfono de 3×, dibujar a 3 es lo que más cuesta. */
export function proporcionDePixeles({ dpr, liviano, captura = false, minimo = false }) {
  return captura ? 1 : Math.min(dpr, minimo ? PIXELES.minimo : liviano ? PIXELES.liviano : PIXELES.completo)
}

/** Muestras anisotrópicas de las texturas: acotadas en equipos livianos y desactivadas en el mínimo. */
export function anisotropiaMaxima({ maxAnisotropia, liviano = false, minimo = false }) {
  if (minimo) return 1
  return Math.max(1, liviano ? Math.min(ANISOTROPIA_LIVIANA, maxAnisotropia) : maxAnisotropia)
}

/** Tamaño de la cuadrícula provisoria mientras llega `plano/primero.webp`, conservando la proporción de la hoja. */
export function dimensionesProvisorias({ ancho, alto, lado = LADO_PROVISORIO }) {
  return { ancho: lado, alto: Math.max(1, Math.round((lado * alto) / ancho)) }
}

/**
 * Los umbrales de detalle que dependen del nivel de calidad, todos acá (#614, fase 1.6): quien dibuja los lee de
 * esta tabla en vez de traer su propio número por nivel.
 * - `pixelesDeArbol`: cuánto tiene que medir en pantalla un árbol de 10 m para dibujarse entero (90 triángulos)
 *   y no con la copa simple (20), src/arboles.js. Un teléfono tiene menos GPU por píxel: el entero llega menos lejos.
 * - `paresContacto`: pares de muestras de profundidad para sombrear un rincón en color (cero en mínimo).
 * - `sombraArbolesM`: hasta qué distancia de la cámara los árboles tiran sombra (src/acabado.js). En liviano el
 *   mapa es de 2048 sobre hasta 14 km y más lejos la sombra de un árbol mide un texel (#422 B2); en completo, de
 *   4096, y desde el valle eran casi un tercio del pase de sombras sin que se viera (#614, 1.2).
 * - `sombraConstruidoM`: lo mismo para las baldosas de casas. Desde el valle (7 km) la sombra de una casa de 6 m
 *   mide dos texeles y menos de un píxel (#614, 1.2). Los hitos no llevan alcance: sin su sombra la ciudad lejana
 *   queda plana (probado con 4.500 m para casas e hitos: a 5 km se notaba).
 * - `hitosEnterosM` y `hitosReducidosM`: hasta qué distancia de la cámara una baldosa de El Silencio se dibuja con
 *   su juego entero y desde cuál con el reducido (src/hitos/detalle.js); en medio se queda con el que tenía. En
 *   liviano el entero llega menos lejos (menos píxeles, menos GPU).
 * El nivel mínimo no dibuja sombras (src/luz.js): sus alcances son los del liviano y no se usan.
 */
export const DETALLE = Object.freeze({
  completo: Object.freeze({ pixelesDeArbol: 24, paresContacto: 8, sombraArbolesM: 3000, sombraConstruidoM: 6000, hitosEnterosM: 900, hitosReducidosM: 1000 }),
  liviano: Object.freeze({ pixelesDeArbol: 48, paresContacto: 4, sombraArbolesM: 1200, sombraConstruidoM: 2000, hitosEnterosM: 350, hitosReducidosM: 420 }),
  minimo: Object.freeze({ pixelesDeArbol: 72, paresContacto: 0, sombraArbolesM: 1200, sombraConstruidoM: 2000, hitosEnterosM: 350, hitosReducidosM: 420 }),
})

/** 'completo', 'liviano' o 'minimo': el mínimo manda sobre el liviano. */
export const nivelDeCalidad = ({ liviano = false, minimo = false } = {}) => (minimo ? 'minimo' : liviano ? 'liviano' : 'completo')

/** Los umbrales de detalle (DETALLE) del nivel de `{ liviano, minimo }`. */
export const detalleDe = (nivel) => DETALLE[nivelDeCalidad(nivel)]
