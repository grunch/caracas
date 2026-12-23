import { usaMipmaps, estimarVram } from '../../tools/rendimiento/movil-lib.mjs'
import { resumirGeometria } from '../../tools/rendimiento/rendimiento-lib.mjs'

// También instala __categoriaDe, que mide los pases del render por categoría.
export async function inventarioVram(pagina) {
  // a qué categoría pertenece cada pieza de la escena (#614): la usan el reparto de la geometría y el del cuadro
  await pagina.evaluate(() => {
    window.__categoriaDe = (pieza) => {
      const { casas, hitos, hitosSilencio, arboles, ciudad } = window.lab
      if (pieza === casas?.grupo) return 'casas'
      if (pieza === hitos) return 'hitos'
      if (pieza === hitosSilencio || pieza === window.lab.hitosSilencioLejos) return 'elSilencio'
      if (pieza === arboles) return 'arboles'
      if (pieza.isMesh && pieza.material === ciudad.material) return 'suelo'
      return pieza.name || 'otros'
    }
  })

  // lo que el sitio subió a la GPU, estimado (tools/rendimiento/movil-lib.mjs): las texturas que alcanzan la
  // escena (materiales, sus uniforms, las sombras), los uniforms de la ciudad y el acabado, y la geometría de la
  // escena. Lo que three.js guarda por su cuenta y no se alcanza desde ahí no se cuenta: `enRenderer` dice cuántas
  // texturas y geometrías tiene vivas three.js, para ver la diferencia.
  const halladas = await pagina.evaluate(() => {
    const { scene, renderer, ciudad, acabado } = window.lab
    const texturas = new Map(), datos = new Set(), atributos = [], visto = new Set()
    const buscar = (x, hondo) => {
      if (!x || typeof x !== 'object' || visto.has(x) || hondo < 0) return
      visto.add(x)
      if (x.isTexture) { texturas.set(x.uuid, x); return }
      if (x.isRenderTarget || x.isWebGLRenderTarget) { for (const t of x.textures ?? [x.texture]) buscar(t, 0); buscar(x.depthTexture, 0); return }
      if (x.isObject3D || x.isBufferGeometry || x.nodeType || ArrayBuffer.isView(x)) return
      for (const v of Array.isArray(x) ? x : Object.values(x)) buscar(v, hondo - 1)
    }
    // (con su nombre y la categoría de la pieza de la escena a la que pertenece: el reparto de `geometriaPorCategoria`)
    const anotar = (a, nombre, categoria) => {
      if (!a) return
      const fuente = a.isInterleavedBufferAttribute ? a.data : a
      if (datos.has(fuente)) return
      datos.add(fuente)
      atributos.push({ categoria, nombre, cuenta: fuente.count, porElemento: a.isInterleavedBufferAttribute ? fuente.stride : a.itemSize, bytesPorValor: fuente.array?.BYTES_PER_ELEMENT ?? fuente.bytesPorValor ?? null })
    }
    buscar(scene.background, 0)
    for (const pieza of scene.children) {
      const categoria = window.__categoriaDe(pieza)
      pieza.traverse((o) => {
        for (const m of [o.material].flat()) buscar(m, 4) // material → uniforms → { value } → [texturas]
        if (o.shadow?.map) buscar(o.shadow.map, 0)
        if (o.geometry) { for (const [nombre, a] of Object.entries(o.geometry.attributes)) anotar(a, nombre, categoria); anotar(o.geometry.index, 'index', categoria) }
        anotar(o.instanceMatrix, 'instanceMatrix', categoria); anotar(o.instanceColor, 'instanceColor', categoria)
      })
    }
    buscar(ciudad?.U, 3)
    buscar(acabado, 3)
    const lado = (img, eje) => (Array.isArray(img) ? img[0]?.[eje] : img?.[eje]) ?? 0
    return {
      texturas: [...texturas.values()].map((t) => ({
        ancho: lado(t.image, 'width'), alto: lado(t.image, 'height'),
        profundidad: Array.isArray(t.image) ? t.image.length : t.isDataArrayTexture || t.isData3DTexture ? t.image.depth : 1,
        formato: t.format, tipo: t.type, generaMipmaps: t.generateMipmaps, filtroMin: t.minFilter, deFramebuffer: Boolean(t.isFramebufferTexture),
      })),
      atributos,
      enRenderer: { texturas: renderer.info.memory.textures, geometrias: renderer.info.memory.geometries },
    }
  })
  return {
    ...estimarVram({ texturas: halladas.texturas.map((t) => ({ ...t, mipmaps: usaMipmaps(t) })), atributos: halladas.atributos }),
    // de quién es la geometría y en qué atributos se va (#614): casas, hitos, El Silencio, árboles, suelo
    geometriaPorCategoria: resumirGeometria(halladas.atributos),
    enRenderer: halladas.enRenderer,
  }
}
