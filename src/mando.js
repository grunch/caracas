import './mando.css'
import { joystick } from './a-pie.js'

// En el disco se mide desde su centro. En el lienzo, desde el primer contacto.
const recorrido = ancho => ancho / 2 - 20

export function iniciarPalanca(e, disco) {
  const ultimo = { x: e.clientX, y: e.clientY }
  if (!disco) return { inicio: ultimo, ultimo }
  const r = disco.getBoundingClientRect()
  return {
    inicio: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
    ultimo, radio: recorrido(r.width),
  }
}

export function dibujarPalanca(mando, vector) {
  if (!mando) return
  const radio = recorrido(mando.clientWidth)
  mando.lastElementChild.style.transform = vector ? `translate(${vector.lado * radio}px, ${-vector.adelante * radio}px)` : ''
}

export function moverPalanca(mando, palanca, e) {
  palanca.ultimo = { x: e.clientX, y: e.clientY }
  palanca.vector = joystick(palanca.inicio, palanca.ultimo, palanca.radio, 5)
  dibujarPalanca(mando, palanca.vector)
}
