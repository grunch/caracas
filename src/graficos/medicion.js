import { bytesDeAtributo, bytesDeTextura, usaMipmaps } from '../../tools/rendimiento/movil-lib.mjs'
import { crearPanelDeMedicion } from '../medir-panel.js'

const cuenta = () => ({ llamadas: 0, triangulos: 0 })
const fila = () => ({ ...cuenta(), geometrias: 0, texturas: 0, atributos: 0, bytesEstimados: 0, supuestos: 0 })

function categoriaDe(objeto) {
  for (let o = objeto; o; o = o.parent) {
    if (o.userData?.categoria) return o.userData.categoria
    if (/^(casas|arboles|hitos)\b/.test(o.name)) return o.name.split(' ')[0]
    if (o.name === 'Piloto de detalle colonial') return 'balcones'
  }
  return 'resto'
}

function estimar(t) {
  const img = Array.isArray(t.image) ? t.image[0] : t.image
  const profundidad = Array.isArray(t.image) ? t.image.length : img?.depth ?? 1
  const mipmaps = usaMipmaps({ generaMipmaps: t.generateMipmaps, filtroMin: t.minFilter, deFramebuffer: t.isFramebufferTexture })
  return bytesDeTextura({ ancho: img?.width, alto: img?.height, profundidad, mipmaps, formato: t.format, tipo: t.type })
}

// Cada objeto se factura una sola vez aunque se repita en sombras o en varias categorías.
function inventario(dibujos, categorias, total, renderer) {
  const recursos = new Map()
  for (const [nombre, objetos] of dibujos) {
    const ver = (id, tipo, coste) => {
      if (!id) return
      const previo = recursos.get(id)
      if (!previo) recursos.set(id, { nombre, tipo, coste })
      else if (previo.nombre !== nombre) previo.nombre = 'compartidos'
    }
    const atributo = a => {
      if (!a) return
      const fuente = a.isInterleavedBufferAttribute ? a.data : a
      ver(fuente, 'atributos', bytesDeAtributo({ cuenta: fuente.count, porElemento: fuente.stride ?? a.itemSize,
        bytesPorValor: fuente.array?.BYTES_PER_ELEMENT ?? fuente.bytesPorValor }))
    }
    const textura = t => {
      if (Array.isArray(t)) { for (const dato of t) if (dato?.isTexture) textura(dato) }
      else if (t?.isTexture) ver(t, 'texturas', estimar(t))
    }
    for (const o of objetos) {
      if (o.isTexture) textura(o)
      else if (o.isMaterial) {
        for (const t of Object.values(o)) textura(t)
        // Three guarda aquí los uniformes añadidos por onBeforeCompile, incluida la ciudad.
        const uniformes = renderer.properties?.get(o)?.uniforms ?? o.uniforms
        for (const u of Object.values(uniformes ?? {})) textura(u?.value)
      } else if (o.isBufferGeometry) {
        ver(o, 'geometrias')
        for (const a of Object.values(o.attributes)) atributo(a)
        atributo(o.index)
      } else {
        atributo(o.instanceMatrix)
        atributo(o.instanceColor)
      }
    }
  }
  for (const { nombre, tipo, coste } of recursos.values()) {
    for (const f of [total, categorias[nombre] ??= fila()]) {
      f[tipo]++
      f.bytesEstimados += coste?.bytes ?? 0
      if (coste?.supuesta) f.supuestos++
    }
  }
}

export function instrumentar({ renderer, scene, camera, acabado, laboratorio = () => null }) {
  const original = renderer.renderBufferDirect
  const dibujos = new Map()
  let pases, contadores
  function iniciar() {
    pases = { escena: cuenta(), sombra: cuenta(), acabado: cuenta() }
    contadores = new Map()
    dibujos.clear()
  }
  iniciar()
  renderer.renderBufferDirect = function (cam, escena, geometria, material, objeto, grupo) {
    const info = renderer.info.render
    const { calls, triangles } = info
    const salida = original.call(this, cam, escena, geometria, material, objeto, grupo)
    if (calls === info.calls) return salida
    const lab = laboratorio()
    const pase = !escena ? 'sombra' : escena !== scene && escena !== lab?.escena ? 'acabado'
      : cam === camera || cam === lab?.camara ? 'escena' : 'sombra'
    const nombre = pase === 'acabado' ? 'acabado' : categoriaDe(objeto)
    if (!dibujos.has(nombre)) {
      dibujos.set(nombre, new Set())
      contadores.set(nombre, cuenta())
    }
    dibujos.get(nombre).add(geometria).add(material).add(objeto)
    for (const fila of [pases[pase], contadores.get(nombre)]) {
      fila.llamadas += info.calls - calls
      fila.triangulos += info.triangles - triangles
    }
    return salida
  }
  function leer() {
    const total = fila()
    const categorias = Object.fromEntries([...contadores].map(([nombre, c]) => [nombre, { ...fila(), ...c }]))
    for (const c of contadores.values()) {
      total.llamadas += c.llamadas
      total.triangulos += c.triangulos
    }
    // El mapa puede seguir vivo en los cuadros que reutilizan la sombra.
    const lab = laboratorio()
    const mapa = lab ? lab.escena.children.find(o => o.isDirectionalLight)?.shadow?.map : acabado?.mapaDeSombras
    if (mapa) {
      const sombras = new Set([...(mapa.textures ?? [mapa.texture]), mapa.depthTexture].filter(Boolean))
      dibujos.set('sombra', sombras)
    }
    inventario(dibujos, categorias, total, renderer)
    return { pases: structuredClone(pases), categorias, total }
  }
  return { iniciar, leer }
}

export function medir(opciones) {
  const detalle = instrumentar(opciones)
  const panel = crearPanelDeMedicion({ ...opciones, desglose: detalle.leer })
  return { ...detalle, ...panel }
}
