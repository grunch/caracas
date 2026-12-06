/**
 * Texturas de datos que el shader lee solo en el canal rojo (la máscara de rótulos, el campo de calles): se
 * suben a la GPU con un canal en vez de cuatro, la cuarta parte de la memoria (#614, fase 2.4). El archivo es el
 * mismo; al subirlo, WebGL2 toma el rojo de la imagen.
 */
import { RedFormat } from 'three'

/** Marca `textura` para subirse con un solo canal y la devuelve. Solo para las que se leen con `.r`. */
export function deUnCanal(textura) {
  textura.format = RedFormat
  return textura
}
