/**
 * Las líneas de tranvía eléctrico de 1911 (#274): la red que dibuja en rojo el plano de Razetti, cuya leyenda dice
 * «Tranvías Eléctricos». Los dos rieles siguen los ejes calzados de Razetti.
 * La distancia entre caras interiores corresponde a la red electrificada por J. G. White.
 * El servicio de caballos de 1889 conserva su representación esquemática.
 */
import { EJES } from './tranvias-vias.js'
import { ALTO_SUELO_M, LADO_MAXIMO_M, aMetrosDelMarco } from './trazado-suelo.js'
import { METRO } from './marco.js'

/** Ancho gráfico para ejes sin medida, incluidos los de tracción animal. */
export const ANCHO_FRANJA_M = 1.5
export const HIERRO = 0x5e5850 // TONO.PIEDRA_OSCURA de src/hitos/piezas.js (los datos no cargan las piezas)
const INGLETE_MAXIMO = 2 // en un quiebre cerrado, la junta no se alarga más del doble del medio ancho
const TROZOS_DE_MAS = 64 // cuántos trozos más que los del largo se prueban para que las diagonales quepan en el lado
const PASO_CODO = Math.PI / 9 // en el codo de un giro cerrado, el riel exterior avanza en pasos de 20° como máximo
const distancia = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1])
/** La normal unitaria (a la izquierda) del tramo p→q. */
const normalDe = ([x0, y0], [x1, y1]) => {
  const n = Math.hypot(x1 - x0, y1 - y0)
  return [-(y1 - y0) / n, (x1 - x0) / n]
}
/** El coseno de la mitad del giro entre dos tramos, dadas sus normales. */
const cosenoMedioGiro = (na, nb) => Math.hypot(na[0] + nb[0], na[1] + nb[1]) / 2

const P11 = 'plano de Razetti de 1911 (https://maps.princeton.edu/catalog/princeton-05741v14j)'
const P89 = 'plano de Mestre de 1889 (https://commons.wikimedia.org/wiki/File:Plano_topografico_de_la_ciudad_de_Caracas,_levantado_en_1889_vajo_la_direccion_-_del_general_don_Vicente_S._Mestre_-_btv1b53027837n.jpg)'
const P36 = 'plano DCN de 1936 (https://archive.org/details/WCWdb_18053)'
const MORRISON = 'Allen Morrison, «Los tranvías de Caracas» (copia de 2025): https://web.archive.org/web/2025/http://www.tramz.com/ve/cs/css.html'

/**
 * La franja de `ancho` metros a lo largo de un eje (píxeles del mosaico), en triángulos de metros del marco. En cada
 * quiebre los dos tramos comparten la junta (inglete), así que la losa no levanta pared por dentro; cada tramo se parte
 * a lo largo en trozos cuyos triángulos no tienen ningún lado (tampoco la diagonal) de más de `lado` metros, para que
 * cada vértice tome su cota del relieve. Dos triángulos por
 * trozo: la franja no pasa por la triangulación general, que con una tira tan angosta haría astillas.
 * `antes` y `despues`: el punto vecino del eje de la franja que llega o que sigue. Con él, las dos cortan su extremo
 * por el mismo inglete y no queda una cuña entre ellas.
 */
export function franjaDeEje(marco, eje, ancho = ANCHO_FRANJA_M, lado = LADO_MAXIMO_M, { antes, despues } = {}) {
  if (eje.length < 2) throw new Error(`franjaDeEje: un eje necesita al menos dos puntos (vino ${eje.length})`)
  const medio = ancho / 2 / METRO // en píxeles
  const normales = eje.slice(1).map((p, i) => normalDe(eje[i], p))
  const aMetros = aMetrosDelMarco(marco)
  const juntas = eje.map((p, i) => {
    const na = normales[i - 1] ?? (antes ? normalDe(antes, p) : normales[0])
    const nb = normales[i] ?? (despues ? normalDe(p, despues) : normales.at(-1))
    const [bx, by] = [na[0] + nb[0], na[1] + nb[1]]
    const coseno = cosenoMedioGiro(na, nb)
    const escala = medio / Math.max(coseno, 1 / INGLETE_MAXIMO)
    const [ux, uy] = coseno ? [bx / (2 * coseno), by / (2 * coseno)] : na
    return [aMetros([p[0] + ux * escala, p[1] + uy * escala]), aMetros([p[0] - ux * escala, p[1] - uy * escala])]
  })
  const ancha = juntas.find(([i, d]) => distancia(i, d) >= lado)
  if (ancha) throw new Error(`franjaDeEje: la franja es más ancha (${distancia(...ancha).toFixed(2)} m en una junta) que el lado máximo (${lado} m)`)
  const entre = ([a0, b0], [a1, b1], t) => [a0 + (a1 - a0) * t, b0 + (b1 - b0) * t]
  return juntas.slice(1).flatMap(([i1, d1], k) => {
    const [i0, d0] = juntas[k]
    const trozos = (n) => Array.from({ length: n }, (_, j) => {
      const [ia, ib, da, db] = [entre(i0, i1, j / n), entre(i0, i1, (j + 1) / n), entre(d0, d1, j / n), entre(d0, d1, (j + 1) / n)]
      return [[ia, ib, db], [ia, db, da]]
    }).flat()
    // el largo del tramo da los trozos mínimos; la diagonal de cada trozo es más larga que su lado, así que se agregan
    // trozos hasta que todos los lados caben (la diagonal tiende al ancho de la junta, que ya es menor que el lado)
    const minimo = Math.max(1, Math.ceil(Math.max(distancia(i0, i1), distancia(d0, d1)) / lado))
    const cabe = (tris) => tris.every((t) => t.every((v, i) => distancia(v, t[(i + 1) % 3]) <= lado))
    const n = Array.from({ length: TROZOS_DE_MAS }, (_, extra) => minimo + extra).find((m) => cabe(trozos(m)))
    if (n === undefined) throw new Error(`franjaDeEje: el tramo ${k} no cabe en trozos de ${lado} m`)
    return trozos(n)
  })
}

// Cilento (2021) documenta una trocha de 1,067 m para la red eléctrica de Caracas.
// La cabeza del riel se representa con una cinta de 7 cm; la fuente no da su perfil.
const TROCHA_ELECTRICA_M = 1.067
const CABEZA_RIEL_M = 0.07
export const rielesElectricos = (marco, eje) => rielesDeTrocha(marco, eje, TROCHA_ELECTRICA_M)

/**
 * Los dos rieles de cada vía a lo largo de un eje. Donde el giro es tan cerrado que franjaDeEje limitaría el
 * inglete, la junta acercaría los rieles al eje y estrecharía la trocha (#764): ahí el eje se parte, cada tramo lleva sus
 * rieles a la trocha entera y el riel de fuera del giro se cierra con un codo alrededor del vértice.
 */
export function rielesDeTrocha(marco, eje, trocha) {
  const cortes = eje.slice(1, -1).flatMap((p, k) =>
    cosenoMedioGiro(normalDe(eje[k], p), normalDe(p, eje[k + 2])) < 1 / INGLETE_MAXIMO ? [k + 1] : [])
  const tramos = [0, ...cortes].map((desde, k) => eje.slice(desde, (cortes[k] ?? eje.length - 1) + 1))
  return [...tramos.flatMap((tramo) => rielesDeTramo(marco, tramo, trocha)), ...cortes.flatMap((i) => codo(marco, eje[i - 1], eje[i], eje[i + 1], trocha))]
}

/** El riel de fuera del giro alrededor del vértice `p`, entre el corte del tramo que llega y el del que sale. */
function codo(marco, a, p, b, trocha) {
  const aMetros = aMetrosDelMarco(marco)
  const [na, nb] = [normalDe(a, p), normalDe(p, b)]
  const [da, db] = [[na[1], -na[0]], [nb[1], -nb[0]]] // las direcciones de los dos tramos
  // del lado de fuera, la normal del tramo que llega mira contra el tramo que sale
  const lado = na[0] * db[0] + na[1] * db[1] > 0 ? -1 : 1
  const inicio = Math.atan2(lado * na[1], lado * na[0])
  const giro = Math.acos(Math.max(-1, Math.min(1, na[0] * nb[0] + na[1] * nb[1])))
  // el sentido que pasa por fuera: la mitad del codo apunta como la diferencia de las direcciones
  const mitad = [da[0] - db[0], da[1] - db[1]]
  const sentido = Math.cos(inicio + giro / 2) * mitad[0] + Math.sin(inicio + giro / 2) * mitad[1] >= 0 ? 1 : -1
  const pasos = Math.max(1, Math.ceil(giro / PASO_CODO))
  const [r0, r1] = [trocha / 2 / METRO, (trocha / 2 + CABEZA_RIEL_M) / METRO]
  const en = (r, k) => {
    const angulo = inicio + sentido * giro * k / pasos
    return aMetros([p[0] + Math.cos(angulo) * r, p[1] + Math.sin(angulo) * r])
  }
  return Array.from({ length: pasos }, (_, k) => [[en(r0, k), en(r1, k), en(r1, k + 1)], [en(r0, k), en(r1, k + 1), en(r0, k + 1)]]).flat()
}

function rielesDeTramo(marco, eje, trocha) {
  const exterior = trocha + 2 * CABEZA_RIEL_M
  const franja = franjaDeEje(marco, eje, exterior)
  const fraccion = CABEZA_RIEL_M / exterior
  const interior = ([a, b], [c, d]) => [a + (c - a) * fraccion, b + (d - b) * fraccion]
  const rieles = []
  // Los dos triángulos de cada sección comparten la diagonal ia–db.
  for (let i = 0; i < franja.length; i += 2) {
    const [ia, ib, db] = franja[i]
    const da = franja[i + 1][2]
    const li = interior(ia, da), lf = interior(ib, db)
    const di = interior(da, ia), df = interior(db, ib)
    rieles.push([ia, ib, lf], [ia, lf, li], [di, df, db], [di, db, da])
  }
  return rieles
}

/**
 * Une en un solo eje los que comparten un extremo donde no llega nadie más (dos extremos en el mismo punto, en
 * cualquier sentido). Dibujados por separado, cada extremo corta los rieles en su propia normal y por fuera del giro el
 * riel queda abierto (#764); seguidos, la junta es un inglete (o un codo, si el giro es cerrado). Donde se juntan tres
 * o más extremos hay un desvío y no se une nada: ahí los rieles se separan.
 */
export function encadenar(ejes) {
  const clave = (p) => `${p[0]},${p[1]}`
  const enPunto = new Map()
  ejes.forEach((e, i) => [false, true].forEach((fin) => {
    const k = clave(fin ? e.at(-1) : e[0])
    enPunto.set(k, [...(enPunto.get(k) ?? []), { i, fin }])
  }))
  // el otro extremo que llega al extremo `fin` del eje i, si es el único y de otro eje
  const pareja = (i, fin) => {
    const v = enPunto.get(clave(fin ? ejes[i].at(-1) : ejes[i][0]))
    const otro = v.length === 2 ? v.find((x) => x.i !== i) : null
    return otro ?? null
  }
  const usados = new Set()
  return ejes.flatMap((eje, i) => {
    if (usados.has(i)) return []
    usados.add(i)
    let cadena = eje
    for (const haciaAdelante of [true, false]) {
      for (let o = pareja(i, haciaAdelante); o && !usados.has(o.i); ) {
        usados.add(o.i)
        const otro = ejes[o.i]
        // hacia adelante, el otro empieza donde acaba la cadena; hacia atrás, acaba donde ella empieza
        const orientado = o.fin === haciaAdelante ? [...otro].reverse() : otro
        cadena = haciaAdelante ? [...cadena, ...orientado.slice(1)] : [...orientado.slice(0, -1), ...cadena]
        o = pareja(o.i, !o.fin)
      }
    }
    return [cadena]
  })
}

/** El marco del hito: la Plaza Bolívar (el origen del mundo, src/coords.js), con el eje al este. */
export const MARCO_TRANVIAS = Object.freeze({ x: 8968.2, y: 6839, eje: Object.freeze([1, 0]) })

export const tranvias1911 = Object.freeze({
  // Nace y muere con la época de 1911 (índice 4; 5 es 1936): es la red de un plano, no la vida de las líneas.
  id: 'tranvias-1911', nombre: 'Líneas de tranvía eléctrico (1911)', ...MARCO_TRANVIAS, nace: 4, muere: 5,
  planta: [], transitable: true, // es suelo: no retira manzanas ni reserva nada, y se camina
  partes: [{
    tipo: 'suelo', soloCaraSuperior: true, alto: ALTO_SUELO_M, color: HIERRO,
    triangulos: encadenar(EJES['1911']).flatMap((eje) => rielesElectricos(MARCO_TRANVIAS, eje)),
  }],
  fuente: `Alfredo Cilento Sarli, 2021 (https://www.tribunadelinvestigador.com/ediciones/2021/1-2/art-5); ${P11} (la leyenda: «Tranvías Eléctricos», una línea roja continua; las líneas rojas sobre las calles, de la Estación Caracas, la Est. Palo Grande, el Matadero, La Pastora, el Hospital Vargas, San José, la Estación del F.C. Central, El Paraíso y El Portachuelo); ${MORRISON} (servicio eléctrico desde el 15-1-1907 y todas las líneas a las estaciones electrificadas en febrero de 1908; cierre el 13-8-1947); ${P89} (la leyenda no tiene signo de tranvía; el texto dice «cinco líneas de tranvías que van á los extremos de la ciudad»); ${P36} (las líneas de puntos rojos son linderos de parroquia, no tranvías)`,
  verificar: [
    'Los ejes salen de la línea roja del plano de 1911 leída por color y adelgazada a su eje (tools/geo/tranvias_1911.py); los huecos donde la línea pasa bajo una letra o pegada a un edificio rojo se leyeron a mano. Quedan donde los pone el calce del plano (6,9 m de residuo medio dejando uno fuera), salvo donde el eje caía en una manzana de 1911: ahí se corrió hasta 8 m hacia la calle o se cortó (docs/tranvias-georreferencia.json).',
    'La trocha de 1,067 m es la de la red eléctrica descrita por Alfredo Cilento Sarli. El perfil y la sección de los rieles son estimados.',
    'La red de 1936 y 1946 no se dibuja entera: el plano de 1936 no tiene tranvías (sus líneas de puntos rojos coinciden con los linderos de las parroquias del plano de 1911) y el de 1946 no deja leerlos. Que las líneas seguían en servicio sale de las fuentes escritas, no de un plano; se dibujan La Pastora y los recorridos identificables desde la plaza Bolívar por las esquinas descritas por Cilento (docs/tranvias-dcn.md).',
    'Qué empresa explotaba cada línea, sus nombres y la cochera de la avenida Este con la avenida Vollmer no se leen en el plano.',
  ],
})

export const tranvias = Object.freeze([tranvias1911])
