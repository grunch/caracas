/**
 * «Caracas, edificio por edificio» (edificios.html, T71): la lista de los edificios modelados y, al lado, el visor
 * como vitrina (src/vitrina.js). Al leer un edificio, el visor pasa a su año, levanta la ciudad y vuela hasta él.
 */
import { MARCAS } from './marcas-datos.js'
import { partesDeFichas } from './fichas-partes.js'
import { unirFichas } from './fichas.js'
import { HITOS_LIVIANOS } from './hitos/livianos.js'
import { normalizarMarcas } from './marcas.js'
import { seccionesDeEdificios, margenDelMedio } from './vitrina.js'

const lista = document.getElementById('edificios')
const vitrina = document.getElementById('vitrina')
// las posiciones no importan acá: solo los nombres, las épocas y el orden
const marcas = normalizarMarcas(MARCAS, { hitos: HITOS_LIVIANOS, coords: { aMundo: (x, y) => ({ x, z: y }) } })
// los textos, por las mismas partes que pide el visor (src/fichas-partes.js): importar src/fichas-datos.js
// obligaría a vite a poner un trozo puente delante de cada bloque, y el visor pagaría dos pedidos por bloque
// Un bloque que no llega no deja la vitrina sin lista: se arma con lo que llegó (lo que falte muestra la nota
// de su marca) y se avisa arriba.
const llegadas = await Promise.allSettled(partesDeFichas().map(async (cargar) => cargar()))
const fallidas = llegadas.filter((r) => r.status === 'rejected')
for (const r of fallidas) console.warn(`fichas: ${r.reason?.message ?? r.reason}`)
const FICHAS = unirFichas(llegadas.filter((r) => r.status === 'fulfilled').map((r) => r.value))
const secciones = seccionesDeEdificios(marcas, FICHAS)

for (const s of secciones) {
  const li = document.createElement('li')
  li.dataset.id = s.id
  const año = Object.assign(document.createElement('span'), { className: 'año', textContent: `Desde ${s.año}` })
  const titulo = Object.assign(document.createElement('h2'), { textContent: s.nombre })
  li.append(año, titulo)
  if (s.antes) li.append(Object.assign(document.createElement('p'), { className: 'antes', textContent: `Antes, ${s.antes}.` }))
  if (s.texto) li.append(Object.assign(document.createElement('p'), { textContent: s.texto }))
  lista.append(li)
}
if (fallidas.length) {
  lista.before(Object.assign(document.createElement('p'), { className: 'faltan', textContent: 'No llegaron algunos textos de los edificios: recarga la página para leerlos completos.' }))
}

let visorListo = false
let pendiente = null
const mandar = (vitrinaOrden) => vitrina.contentWindow?.postMessage({ vitrina: vitrinaOrden }, location.origin)
function mostrar(s) {
  for (const li of lista.children) li.classList.toggle('activo', li.dataset.id === s.id)
  if (!visorListo) { pendiente = s; return }
  mandar({ epoca: s.epoca })
  mandar({ levantar: true })
  mandar({ ir: s.id })
}

// el visor avisa cuando está listo; recién ahí recibe órdenes. Si avisó antes de que este módulo escuchara
// (el iframe carga en paralelo), se le pregunta: contesta «lista» si ya lo está; si no, avisará al terminar
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== vitrina.contentWindow || e.data?.vitrina !== 'lista') return
  if (visorListo) return
  visorListo = true
  mostrar(pendiente ?? secciones[0])
})
mandar('¿lista?')

// el edificio que se lee: el que cruza la franja del medio de la ventana
const porId = new Map(secciones.map((s) => [s.id, s]))
let observador = null
let altoObservado = 0
// el margen va en píxeles del alto (src/vitrina.js); al cambiar el alto de la ventana, otro observador
function observar() {
  if (innerHeight === altoObservado) return
  altoObservado = innerHeight
  observador?.disconnect()
  observador = new IntersectionObserver((entradas) => {
    const visible = entradas.find((e) => e.isIntersecting)
    if (visible) mostrar(porId.get(visible.target.dataset.id))
  }, { rootMargin: margenDelMedio(innerHeight) })
  for (const li of lista.children) observador.observe(li)
}
observar()
addEventListener('resize', observar)
window.lab = { secciones, get visorListo() { return visorListo } }
