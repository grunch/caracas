import { LinearFilter, Texture } from 'three'

// Atlas de datos RGBA8, tres columnas por dos filas. Origen arriba a la izquierda.
// R: variación de tono, G: rugosidad, B: altura local, A: máscara de desgaste.
const celdas = ['friso', 'teja', 'madera', 'pavimento', 'follaje']

/** Extremos UV en el centro de los texeles externos para que la interpolación no cruce de celda. */
export function regionAtlas(id, { width, height }) {
  const i = celdas.indexOf(id)
  const lado = width / 3
  if (i < 0 || !Number.isInteger(lado) || lado < 2 || height !== lado * 2) return null
  const x = i % 3 * lado
  const y = Math.floor(i / 3) * lado
  return [(x + 0.5) / width, (y + 0.5) / height, (x + lado - 0.5) / width, (y + lado - 0.5) / height]
}

async function cargarAtlas(url, signal) {
  const respuesta = await fetch(url, { signal })
  if (!respuesta.ok) throw new Error(`Atlas: HTTP ${respuesta.status}`)
  const imagen = await createImageBitmap(await respuesta.blob(), {
    premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'none',
  })
  if (!regionAtlas(celdas[0], imagen)) {
    imagen.close()
    throw new Error('Atlas: se esperaban seis celdas cuadradas')
  }
  const textura = new Texture(imagen)
  textura.flipY = false
  textura.generateMipmaps = false
  textura.minFilter = LinearFilter
  textura.needsUpdate = true
  return textura
}

function descartar(textura) {
  textura.dispose()
  textura.image?.close?.()
}

/**
 * Una clave por URL y resolución. El consumidor retira la textura de sus uniformes antes de liberar.
 * Una carga inyectada entrega una textura RGBA8 de propiedad exclusiva del gestor.
 */
export function crearGestorTexturas({ cargar = cargarAtlas } = {}) {
  const cache = new Map()

  async function pedir(clave, entrada) {
    let textura
    try {
      textura = await cargar(clave, entrada.corte.signal)
    } catch {
      // El render conserva el material base. La próxima adquisición podrá reintentar.
    }
    if (cache.get(clave) !== entrada) {
      if (textura) descartar(textura)
      return
    }
    if (textura) entrada.textura = textura
    else cache.delete(clave)
    for (const resolver of entrada.usos) resolver(textura ?? null)
  }

  function adquirir(clave, { cerca = true, perfil = 'completo' } = {}) {
    if (!cerca || perfil === 'minimo' || !clave) return { lista: Promise.resolve(null), liberar() {} }

    let entrada = cache.get(clave)
    const nueva = !entrada
    if (nueva) {
      entrada = { usos: new Set(), corte: new AbortController(), textura: null }
      cache.set(clave, entrada)
    }

    let resolver
    const lista = new Promise(resolve => { resolver = resolve })
    entrada.usos.add(resolver)
    if (entrada.textura) resolver(entrada.textura)
    if (nueva) pedir(clave, entrada)

    function liberar() {
      if (!entrada.usos.delete(resolver)) return
      resolver(null)
      if (entrada.usos.size || cache.get(clave) !== entrada) return
      cache.delete(clave)
      if (entrada.textura) descartar(entrada.textura)
      else entrada.corte.abort()
    }
    return { lista, liberar }
  }

  function estado() {
    let texturas = 0, referencias = 0, bytesGPU = 0
    for (const { usos, textura } of cache.values()) {
      referencias += usos.size
      if (!textura) continue
      texturas++
      const { width, height } = textura.image
      bytesGPU += width * height * 4
      if (textura.generateMipmaps) {
        for (let w=width,h=height; w>1 || h>1;) {
          w = Math.max(1,w>>1)
          h = Math.max(1,h>>1)
          bytesGPU += w*h*4
        }
      }
    }
    return { texturas, referencias, pendientes: cache.size - texturas, bytesGPU }
  }

  return { adquirir, estado }
}
