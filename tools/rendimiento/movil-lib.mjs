/**
 * La parte pura de `--movil` en tests/e2e/medir-rendimiento.mjs (#422, Fase D1): el teléfono que se emula y la
 * VRAM estimada de lo que el sitio subió a la GPU. Sin efectos.
 *
 * El teléfono es el que pide #422 (390 × 844 a 3×). Su lado corto, menor de 600, hace que el sitio se ponga
 * liviano solo (src/calidad.js), como en un teléfono de verdad. La red y la CPU son el perfil «mobileSlow4G»
 * de Lighthouse con su frenado por DevTools (latencia × 3,75 y ancho de banda × 0,9 sobre RTT 150 ms,
 * 1,6 Mbps de bajada y 750 kbps de subida, CPU 4 veces más lenta):
 * https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/trace/lantern/simulation/Constants.ts
 * Una emulación no es un teléfono: ni la GPU ni la memoria cambian, y eso lo mide D2 en equipos reales.
 */
import {
  RGBAFormat, RGBFormat, RedFormat, RGFormat, DepthFormat, DepthStencilFormat, UnsignedByteType, ByteType,
  HalfFloatType, FloatType, UnsignedShortType, ShortType, UnsignedIntType, IntType, UnsignedInt248Type,
  NearestMipmapNearestFilter, NearestMipmapLinearFilter, LinearMipmapNearestFilter, LinearMipmapLinearFilter,
} from 'three'

const AJUSTE_LATENCIA = 3.75
const AJUSTE_ANCHO_DE_BANDA = 0.9

export const PERFIL_MOVIL = Object.freeze({
  ventana: Object.freeze([390, 844]),
  dpr: 3,
  cpu: 4,
  red: Object.freeze({ latenciaMs: 150 * AJUSTE_LATENCIA, bajadaKbps: 1.6 * 1024 * AJUSTE_ANCHO_DE_BANDA, subidaKbps: 750 * AJUSTE_ANCHO_DE_BANDA }),
})

const VENTANA_ESCRITORIO = Object.freeze([1280, 800])

/** Las opciones de `browser.newContext` de Playwright: el teléfono táctil con `--movil`, si no la ventana de siempre. */
export function opcionesDeContexto(movil) {
  if (!movil) return { viewport: { width: VENTANA_ESCRITORIO[0], height: VENTANA_ESCRITORIO[1] } }
  const [width, height] = PERFIL_MOVIL.ventana
  return { viewport: { width, height }, deviceScaleFactor: PERFIL_MOVIL.dpr, isMobile: true, hasTouch: true }
}

export const ventanaDe = (movil) => [...(movil ? PERFIL_MOVIL.ventana : VENTANA_ESCRITORIO)]

/** Los parámetros de `Network.emulateNetworkConditions` (DevTools): kbps a bytes por segundo, como Lighthouse. */
export function condicionesDeRed({ latenciaMs, bajadaKbps, subidaKbps }) {
  const aBytes = (kbps) => (kbps * 1024) / 8
  return { offline: false, latency: latenciaMs, downloadThroughput: aBytes(bajadaKbps), uploadThroughput: aBytes(subidaKbps) }
}

const FILTROS_CON_MIPMAPS = new Set([NearestMipmapNearestFilter, NearestMipmapLinearFilter, LinearMipmapNearestFilter, LinearMipmapLinearFilter])

/**
 * ¿La textura lleva su cadena de mipmaps en la GPU? Como three.js (`getMipLevels` de WebGLTextures): siempre que
 * la genere, sea cual sea el filtro; una textura de framebuffer que no la genera, si su filtro de reducción la usa.
 */
export const usaMipmaps = ({ generaMipmaps, filtroMin, deFramebuffer = false }) =>
  Boolean(generaMipmaps) || (Boolean(deFramebuffer) && FILTROS_CON_MIPMAPS.has(filtroMin))

const CANALES = new Map([[RGBAFormat, 4], [RGBFormat, 3], [RGFormat, 2], [RedFormat, 1], [DepthFormat, 1], [DepthStencilFormat, 1]])
const BYTES_POR_COMPONENTE = new Map([
  [UnsignedByteType, 1], [ByteType, 1], [HalfFloatType, 2], [UnsignedShortType, 2], [ShortType, 2],
  [FloatType, 4], [UnsignedIntType, 4], [IntType, 4], [UnsignedInt248Type, 4],
])
const BYTES_SUPUESTOS = 4

/**
 * Lo que ocupa en la GPU una textura (`formato` y `tipo`, las constantes de three.js), con sus capas y su
 * cadena de mipmaps. Es una estimación: RGB de 8 bits se cuenta como 4 bytes por texel (lo que reserva el
 * driver no se ve desde WebGL) y un formato o tipo que no conoce, también; las dos quedan `supuesta`.
 */
export function bytesDeTextura({ ancho, alto, profundidad = 1, formato, tipo, mipmaps = false }) {
  const canales = CANALES.get(formato)
  const porComponente = BYTES_POR_COMPONENTE.get(tipo)
  const rgb8 = formato === RGBFormat && porComponente === 1
  const supuesta = rgb8 || canales === undefined || porComponente === undefined
  const porTexel = supuesta ? BYTES_SUPUESTOS : canales * porComponente
  let texeles = 0
  if (ancho > 0 && alto > 0) {
    // cada nivel es la mitad del anterior, sin bajar de 1 en ningún lado, hasta 1 × 1
    for (let a = ancho, h = alto; ; a = Math.max(1, Math.floor(a / 2)), h = Math.max(1, Math.floor(h / 2))) {
      texeles += a * h
      if (!mipmaps || (a === 1 && h === 1)) break
    }
  }
  return { bytes: texeles * profundidad * porTexel, supuesta: texeles > 0 && supuesta }
}

/**
 * Lo que ocupa un atributo de geometría en la GPU: `cuenta` × `porElemento` × `bytesPorValor`. Las geometrías
 * fijas sueltan su arreglo al subirlo (src/ciudad-geometria.js) y con él se va el tipo: entonces se suponen
 * 4 bytes por valor (Float32, una cota) y queda `supuesta`.
 */
export function bytesDeAtributo({ cuenta, porElemento, bytesPorValor }) {
  const supuesta = !bytesPorValor
  return { bytes: cuenta * porElemento * (bytesPorValor || BYTES_SUPUESTOS), supuesta }
}

const MB = 1048576
const enMB = (bytes) => +(bytes / MB).toFixed(1)

/** La VRAM estimada de las texturas y la geometría encontradas, en MB, y cuántas de cada una son supuestas. */
export function estimarVram({ texturas, atributos }) {
  const ts = texturas.map(bytesDeTextura)
  const as = atributos.map(bytesDeAtributo)
  const suma = (xs) => xs.reduce((s, x) => s + x.bytes, 0)
  return {
    texturasMB: enMB(suma(ts)), geometriaMB: enMB(suma(as)), totalMB: enMB(suma(ts) + suma(as)),
    texturas: ts.length, texturasSupuestas: ts.filter((t) => t.supuesta).length,
    atributos: as.length, atributosSupuestos: as.filter((a) => a.supuesta).length,
  }
}
