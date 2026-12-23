/**
 * Lo que la bienvenida, que se ve al abrir, comparte con el contenido del «Acerca», que llega después
 * (src/acerca-bloques.js): la firma, los enlaces revisados y cómo se arma un elemento.
 */
/** Quién hizo el sitio: la firma de la esquina (index.html), la bienvenida y los créditos. */
export const AUTOR = Object.freeze({ usuario: '@negrunch', url: 'https://x.com/negrunch' })

/** El enlace, solo si es http(s); si no, null (los datos son texto ajeno: nunca un `javascript:`). */
export function enlaceSeguro(url) {
  if (typeof url !== 'string' || !URL.canParse(url.trim())) return null
  const u = new URL(url.trim())
  return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
}

export function crear(etiqueta, props = {}, ...hijos) {
  const { clase, attrs = {}, ...resto } = props
  const e = Object.assign(document.createElement(etiqueta), resto)
  if (clase) e.className = clase
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  e.append(...hijos.filter((h) => h !== null && h !== ''))
  return e
}

/** Un enlace hacia afuera, o su texto solo si la dirección no es http(s). */
export function enlace(texto, url) {
  const href = enlaceSeguro(url)
  return href ? crear('a', { href, target: '_blank', rel: 'noopener', textContent: texto }) : texto
}
