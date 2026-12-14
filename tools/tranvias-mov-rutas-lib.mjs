/**
 * Lógica pura de las rutas de los tranvías en movimiento (#735): une los tramos sueltos de los ejes ya leídos
 * (src/hitos/datos/tranvias-vias*.js) en polilíneas continuas, sin inventar tramos. Sin efectos: la usa
 * tools/tranvias-mov-rutas.mjs. Todo en píxeles del mosaico de 1936; las medidas, en metros (`metro`).
 */

const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const iguales = (a, b) => a[0] === b[0] && a[1] === b[1]
const redondear = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d

/** El largo de una polilínea, en sus unidades. */
export const largoPx = (via) => via.slice(1).reduce((s, p, i) => s + distancia(via[i], p), 0)

/**
 * Une tramos por sus puntas: empieza por el más largo y va pegando el vecino cuya punta queda a ≤ `toleranciaM`
 * metros de un extremo de la cadena. Si varios candidatos empatan, gana el más cercano; si dos puntas distintas
 * del mismo tramo quedan dentro de la tolerancia del mismo extremo, no se pega (empalme ambiguo). Devuelve las
 * polilíneas de más a menos largo, cada una `{ puntos, fuentes, empalmes, largoM }`. El `indice` de un empalme es
 * el del punto anterior al hueco, o el del punto compartido si no hay hueco (`separacionM` 0).
 */
export function unirTramos(tramos, { toleranciaM, metro }) {
  if (!(toleranciaM > 0) || !(metro > 0)) throw new Error('unirTramos: toleranciaM y metro tienen que ser > 0')
  const piezas = tramos.map((puntos, i) => ({
    i,
    puntos: puntos.map((p) => [...p]),
    fuente: `tramo ${i}`,
    usado: false,
    largo: largoPx(puntos),
  }))
  const cadenas = []
  for (const semilla of [...piezas].sort((a, b) => b.largo - a.largo)) {
    if (semilla.usado) continue
    semilla.usado = true
    let puntos = semilla.puntos.map((p) => [...p])
    const fuentes = [semilla.fuente]
    let empalmes = []
    let crecio = true
    while (crecio) {
      crecio = false
      let mejor = null
      for (const p of piezas) {
        if (p.usado) continue
        const cands = [
          { sep: distancia(puntos.at(-1), p.puntos[0]) * metro, lado: 'fin', rev: false },
          { sep: distancia(puntos.at(-1), p.puntos.at(-1)) * metro, lado: 'fin', rev: true },
          { sep: distancia(puntos[0], p.puntos.at(-1)) * metro, lado: 'ini', rev: false },
          { sep: distancia(puntos[0], p.puntos[0]) * metro, lado: 'ini', rev: true },
        ].filter((c) => c.sep <= toleranciaM)
        // dos formas de pegar el mismo tramo al mismo extremo: ambiguo, se salta
        if (['fin', 'ini'].some((lado) => cands.filter((c) => c.lado === lado).length >= 2)) continue
        for (const c of cands) {
          if (!mejor || c.sep < mejor.sep || (c.sep === mejor.sep && p.largo > mejor.p.largo)) {
            mejor = { ...c, p }
          }
        }
      }
      if (!mejor) break
      mejor.p.usado = true
      const add = mejor.rev ? [...mejor.p.puntos].reverse() : mejor.p.puntos
      const sep = redondear(mejor.sep)
      if (mejor.lado === 'fin') {
        empalmes = [...empalmes, { indice: puntos.length - 1, separacionM: sep, otraPuntaM: null }]
        puntos = [...puntos, ...(iguales(puntos.at(-1), add[0]) ? add.slice(1) : add.map((q) => [...q]))]
      } else {
        const delante = iguales(add.at(-1), puntos[0]) ? add.slice(0, -1) : add.map((q) => [...q])
        empalmes = [
          ...empalmes.map((e) => ({ ...e, indice: e.indice + delante.length })), // lo de antes se corre
          { indice: add.length - 1, separacionM: sep, otraPuntaM: null },
        ]
        puntos = [...delante, ...puntos]
      }
      fuentes.push(mejor.p.fuente)
      crecio = true
    }
    cadenas.push({
      puntos,
      fuentes,
      empalmes,
      largoM: redondear(largoPx(puntos) * metro),
    })
  }
  return cadenas.sort((a, b) => b.largoM - a.largoM)
}

/** Rumbo geográfico aproximado del vector (dx, dy) del mosaico (y hacia abajo): N/S/E/O y compuestos. */
export function rumboDe(dx, dy) {
  const a = Math.atan2(dy, dx) // 0 = este, +π/2 = sur
  const deg = ((a * 180) / Math.PI + 360) % 360
  const nombres = [
    [22.5, 'este'], [67.5, 'sureste'], [112.5, 'sur'], [157.5, 'suroeste'],
    [202.5, 'oeste'], [247.5, 'noroeste'], [292.5, 'norte'], [337.5, 'noreste'], [360, 'este'],
  ]
  return nombres.find(([hasta]) => deg <= hasta)[1]
}

/** Orienta la polilínea para que el extremo más cercano a `origen` quede al inicio. */
export function orientarHacia(puntos, origen) {
  const d0 = distancia(puntos[0], origen)
  const d1 = distancia(puntos.at(-1), origen)
  return d0 <= d1 ? puntos.map((p) => [...p]) : [...puntos].reverse().map((p) => [...p])
}

/** Como `orientarHacia`, para una cadena de `unirTramos`: al darle la vuelta, los empalmes siguen a sus puntos. */
export function orientarCadena({ puntos, empalmes }, origen) {
  const orientados = orientarHacia(puntos, origen)
  if (iguales(orientados[0], puntos[0])) return { puntos: orientados, empalmes }
  const ultimo = puntos.length - 1
  return {
    puntos: orientados,
    empalmes: empalmes.map((e) => ({ ...e, indice: ultimo - e.indice - (e.separacionM > 0 ? 1 : 0) })),
  }
}
