/**
 * La lámina de hojas del arbolado cercano: dos ramilletes dibujados por código (sin fotos), uno de hoja ancha y
 * otro de hoja compuesta. Canales: tono a lo largo del limbo, tono de cada hoja, pliegue a los lados del nervio y
 * distancia al borde (0,5 es el filo). Lógica pura, salvo `texturaDeHojas`.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three'

export const LADO_HOJAS = 256
export const VARIEDADES = 2
const HOJAS_POR_TAREA = 24
const FILO_PX = 5 // cuántos píxeles tarda la distancia en ir del filo a 0 o a 1
const MARGEN = 0.94 // del semilado: la hoja que no cabe no se dibuja
export const BORDE_HOJAS = 0.9 // del semilado: más afuera la celda está vacía

export function sorteo(semilla) {
  return () => ((semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0) / 4294967296)
}

/** Una hoja lanceolada que nace en (x, y) con rumbo `a`; en unidades de celda (−1…1). */
function hoja(datos, celda, { x, y, a, largo, ancho, tono }) {
  const mitad = LADO_HOJAS / 2, c = Math.cos(a), s = Math.sin(a)
  const px = (v) => (v + 1) * mitad
  const puntas = [x, x + largo * c].map(px), alturas = [y, y + largo * s].map(px)
  const extra = ancho * mitad + FILO_PX
  const rango = ([p, q]) => [Math.max(0, Math.floor(Math.min(p, q) - extra)), Math.min(LADO_HOJAS - 1, Math.ceil(Math.max(p, q) + extra))]
  const [[x0, x1], [y0, y1]] = [rango(puntas), rango(alturas)]
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const u = (i + 0.5) / mitad - 1 - x, v = (j + 0.5) / mitad - 1 - y
    const t = (u * c + v * s) / largo, lado = v * c - u * s
    // más ancha cerca del pecíolo y en punta al final
    const dentro = Math.max(0, Math.min(1, t))
    const fuera = Math.max(0, -t, t - 1) * largo
    if (Math.abs(lado) + fuera > ancho + FILO_PX / mitad) continue // ahí no llega ni el borde
    const media = ancho * Math.sin(Math.PI * dentro ** 0.78) ** 0.85
    const filo = 0.5 + ((media - Math.abs(lado) - fuera) * mitad) / (2 * FILO_PX)
    const o = (j * LADO_HOJAS * VARIEDADES + celda * LADO_HOJAS + i) * 4
    const alfa = Math.round(255 * Math.max(0, Math.min(1, filo)))
    if (alfa >= 128) {
      const nervio = Math.exp(-((lado / (0.09 * ancho)) ** 2))
      const venas = 0.5 + 0.5 * Math.cos(46 * (t + 0.9 * Math.abs(lado) / largo))
      datos[o] = 255 * (0.42 + 0.17 * dentro + 0.25 * nervio + 0.06 * venas)
      datos[o + 1] = 255 * tono
      datos[o + 2] = 255 * (0.5 + 0.5 * Math.max(-1, Math.min(1, lado / Math.max(media, 1e-4))))
      datos[o + 3] = Math.max(alfa, datos[o + 3])
    } else if (alfa > datos[o + 3]) {
      datos[o] = 120
      datos[o + 1] = 255 * tono
      datos[o + 2] = 128
      datos[o + 3] = alfa
    }
  }
}

const cabe = ({ x, y, a, largo, ancho }) =>
  Math.max(Math.abs(x + largo * Math.cos(a)), Math.abs(y + largo * Math.sin(a)), Math.abs(x), Math.abs(y)) + ancho < MARGEN

/** Ramitas desde el centro con hojas enfrentadas: pocas y anchas, o muchas y chicas. Cede el hilo cada tantas hojas. */
function* ramillete(datos, celda, { ramas, pares, largo, ancho, abre, semilla, alcance }) {
  const azar = sorteo(semilla)
  const hojas = []
  for (let r = 0; r < ramas; r++) {
    const rumbo = ((r + 0.55 * (azar() - 0.5)) * 2 * Math.PI) / ramas
    const curva = (azar() - 0.5) * 0.8, fin = alcance * (0.78 + 0.22 * azar())
    for (let k = 0; k < pares; k++) {
      const t = (k + 0.7) / pares, a = rumbo + curva * t
      const x = fin * t * Math.cos(a), y = fin * t * Math.sin(a)
      for (const lado of [-1, 1]) {
        hojas.push({
          x, y, a: a + lado * (abre - 0.35 * t) + 0.3 * (azar() - 0.5),
          largo: largo * (0.78 + 0.4 * azar()) * (1 - 0.3 * t), ancho: ancho * (0.85 + 0.3 * azar()), tono: azar(),
        })
      }
    }
    hojas.push({ x: fin * Math.cos(rumbo + curva), y: fin * Math.sin(rumbo + curva), a: rumbo + curva, largo: 0.75 * largo, ancho: 0.85 * ancho, tono: azar() })
  }
  for (const [k, h] of hojas.filter(cabe).entries()) {
    if (k && k % HOJAS_POR_TAREA === 0) yield
    hoja(datos, celda, h)
  }
}

/** Corre entero un generador de tareas por trozos y devuelve su resultado. */
function deUnaVez(pasos) {
  let paso
  do paso = pasos.next(); while (!paso.done)
  return paso.value
}

/** { ancho, alto, datos } de la lámina entera, con una celda por variedad. */
export const dibujarHojas = () => deUnaVez(dibujando())

function* dibujando() {
  const ancho = LADO_HOJAS * VARIEDADES, alto = LADO_HOJAS
  const datos = new Uint8Array(ancho * alto * 4)
  new Uint32Array(datos.buffer).fill(0x00808078) // tono 120, hoja y pliegue a medias, sin cubrir
  yield* ramillete(datos, 0, { ramas: 8, pares: 5, largo: 0.35, ancho: 0.072, abre: 0.95, alcance: 0.72, semilla: 1874 })
  yield
  yield* ramillete(datos, 1, { ramas: 10, pares: 10, largo: 0.18, ancho: 0.04, abre: 1.2, alcance: 0.84, semilla: 1936 })
  return { ancho, alto, datos }
}

/** Qué parte de la celda `v` queda cubierta (distancia ≥ 0,5). */
export function cobertura({ ancho, alto, datos }, v) {
  const lado = ancho / VARIEDADES
  let llenos = 0
  for (let y = 0; y < alto; y++) for (let x = v * lado; x < (v + 1) * lado; x++) if (datos[(y * ancho + x) * 4 + 3] >= 128) llenos++
  return llenos / (lado * alto)
}

function mitad({ ancho, alto, datos }) {
  const w = ancho / 2, h = alto / 2, salida = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) {
    const o = (2 * y * ancho + 2 * x) * 4 + k
    salida[(y * w + x) * 4 + k] = (datos[o] + datos[o + 4] + datos[o + ancho * 4] + datos[o + ancho * 4 + 4] + 2) >> 2
  }
  return { ancho: w, alto: h, datos: salida }
}

/** Corre la distancia de la celda `v` hasta que cubra `meta`: al promediar, las hojas finas se perderían. */
function conservar(nivel, v, meta) {
  const { ancho, alto, datos } = nivel, lado = ancho / VARIEDADES
  const cuantos = new Uint32Array(256)
  for (let y = 0; y < alto; y++) for (let x = v * lado; x < (v + 1) * lado; x++) cuantos[datos[(y * ancho + x) * 4 + 3]]++
  let corte = 255
  for (let faltan = meta * lado * alto; corte > 0 && (faltan -= cuantos[corte]) > 0;) corte--
  for (let y = 0; y < alto; y++) for (let x = v * lado; x < (v + 1) * lado; x++) {
    const o = (y * ancho + x) * 4 + 3
    datos[o] = Math.max(0, Math.min(255, datos[o] + 128 - corte))
  }
}

/** La lámina y sus reducciones, todas con la misma densidad de hojas. */
export const nivelesDeHojas = (base) => deUnaVez(reduciendo(base))

function* reduciendo(base) {
  const metas = Array.from({ length: VARIEDADES }, (_, v) => cobertura(base, v))
  const niveles = [base]
  for (let crudo = base; crudo.alto > 1;) {
    crudo = mitad(crudo)
    const nivel = { ...crudo, datos: crudo.datos.slice() }
    metas.forEach((meta, v) => conservar(nivel, v, meta))
    niveles.push(nivel)
    if (nivel.alto > LADO_HOJAS / 8) yield
  }
  return niveles.map(({ ancho, alto, datos }) => ({ width: ancho, height: alto, data: datos }))
}

/** La textura. Cede el hilo entre trozos: se arma mientras la cámara camina. */
export async function texturaDeHojas() {
  function* todo() {
    const base = yield* dibujando()
    yield
    return yield* reduciendo(base)
  }
  const pasos = todo()
  let paso
  while (!(paso = pasos.next()).done) await new Promise((seguir) => setTimeout(seguir))
  const mipmaps = paso.value
  const textura = new DataTexture(mipmaps[0].data, mipmaps[0].width, mipmaps[0].height)
  Object.assign(textura, { mipmaps, generateMipmaps: false, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 4, needsUpdate: true })
  return textura
}
