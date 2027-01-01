/**
 * La geometría de las casas para three.js, a partir del paquete que arma src/ciudad.js (paqueteDeGeometria):
 * en la página, con lo que llega del worker, o directo cuando no hay worker.
 */
import { BufferGeometry, BufferAttribute, Sphere, Vector3 } from 'three'
import { ATRIBUTOS, extruirTechos, paqueteDeGeometria } from './ciudad.js'

/**
 * Para onUpload: el arreglo ya está en la GPU y three.js no lo vuelve a leer (`count` queda guardado aparte).
 * Queda `bytesPorValor`, lo único del arreglo que hace falta para estimar lo que ocupa allá (--movil, #422 D1).
 */
function soltarArreglo() {
  if (this.array) this.bytesPorValor = this.array.BYTES_PER_ELEMENT
  this.array = null
}

// Los paquetes de casas entregan un búfer transferible por atributo e índice
// (transferiblesDe). Tras la copia de WebGL ya no se lee. Liberar ahora el
// almacén evita retener toda la ciudad hasta la próxima recolección de V8.
// No usar en hitos, cuyas baldosas comparten vistas de los mismos índices.
function soltarPaquete() {
  const a = this.array
  soltarArreglo.call(this)
  if (a && a.byteLength === a.buffer.byteLength) a.buffer.transfer?.(0)
}

/**
 * Registra en cualquier geometría que sus atributos e índice suelten su arreglo de JS apenas queden en la GPU.
 * `conservar`: nombres de atributos (o `'index'`) que deben seguir legibles en JS.
 */
export function soltarArreglosAlSubir(geometria, { conservar = [] } = {}) {
  const guardados = new Set(conservar)
  for (const [nombre, atributo] of Object.entries(geometria.attributes)) {
    if (!guardados.has(nombre)) atributo.onUpload(soltarArreglo)
  }
  if (geometria.index && !guardados.has('index')) geometria.index.onUpload(soltarArreglo)
  return geometria
}

/** Lo único de `ciudad.pak` que leen los modos a pie y manejar una vez armadas las casas; el resto se libera. */
export function datosParaColision({ vertices, techos, vida }) {
  return vida ? { vertices, techos, vida } : { vertices, techos }
}

/**
 * `soltar`: que cada atributo suelte su arreglo de JS al subirlo a la GPU (la geometría queda solo allá: no
 * se puede clonar ni leer después; si el contexto de WebGL se pierde, la página se recarga).
 */
/**
 * Una esfera del mundo, en las unidades de la malla de su baldosa: la posición viaja en pasos desde un origen
 * (src/posicion-compacta.js) y three.js lleva la esfera al mundo con la matriz de la malla.
 */
export function esferaDeMalla({ centro, radio }, origen = [0, 0, 0], paso = 1) {
  return new Sphere(new Vector3(...centro.map((c, e) => (c - origen[e]) / paso)), radio / paso)
}

/** Pone en la malla el origen y el paso de su paquete: con eso su matriz lleva los enteros al mundo. */
export function colocarMalla(malla, { origen = [0, 0, 0], paso = 1 }) {
  malla.position.set(...origen)
  malla.scale.setScalar(paso)
  malla.updateMatrixWorld()
  return malla
}

export function geometriaDePaquete({ atributos, indices, esfera, origen = [0, 0, 0], paso = 1 }, { soltar = false } = {}) {
  const g = new BufferGeometry()
  for (const [nombre, { n, normalizado }] of Object.entries(ATRIBUTOS)) {
    g.setAttribute(nombre, new BufferAttribute(atributos[nombre], n, Boolean(normalizado)))
  }
  g.setIndex(new BufferAttribute(indices, 1))
  if (soltar) {
    for (const a of Object.values(g.attributes)) a.onUpload(soltarPaquete)
    g.index.onUpload(soltarPaquete)
  }
  // la esfera ya viene calculada: recorrer millones de vértices en la página es una tarea larga
  g.boundingSphere = esferaDeMalla(esfera, origen, paso)
  return g
}

/** La ciudad entera de una vez, en este hilo (los tests, y el respaldo si no hay worker). */
export const geometriaCiudad = (datos, coords) => geometriaDePaquete(paqueteDeGeometria(extruirTechos(datos, coords)))
