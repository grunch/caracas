/**
 * Sin WebGL (#594): un navegador que no puede crear el contexto (WebGL apagado, la GPU en la lista negra, una
 * máquina en la nube sin GPU) no puede levantar la ciudad. En vez de quedar en «Desplegando el plano…», el
 * cartel de carga pasa a ser un aviso persistente con la salida: los planos de cada época como imágenes y el
 * catálogo de mapas con sus fuentes. Los controles del 3D se apagan (index.html, `body.sin-webgl`); el «Acerca»,
 * con las fuentes y licencias, sigue a mano.
 *
 * Lo primero que se propone es reiniciar el navegador: si el proceso de la GPU se cae varias veces, por la página que
 * sea, Chromium puede dejarlo con `--use-gl=disabled` hasta que se cierra, y ahí recargar no lo devuelve. (Otros
 * bloqueos son pasajeros, o el navegador cae a otro modo de dibujo: por eso el texto dice «puede».)
 */

export const CATALOGO_URL = 'https://github.com/grunch/caracas/blob/main/fuentes/CATALOGO.md'
/** El plano de 1936, base del sitio, en el nivel que también usan los equipos livianos (src/plano-niveles.js). */
export const PLANO_BASE = Object.freeze({ año: 1936, url: 'plano/medio-4k.webp' })
const LADO_MAXIMO = 4096 // el «grande» de una época es de 8192 px de lado: demasiado para abrirlo suelto

export const TEXTO_SIN_WEBGL = Object.freeze({
  titulo: 'Tu navegador no puede mostrar la ciudad en 3D',
  detalle: 'Este sitio levanta la ciudad con WebGL y aquí no se pudo encender.',
  reinicio: 'Si antes te funcionaba, cierra el navegador por completo, con todas sus ventanas, y ábrelo de nuevo: ' +
    'cuando la tarjeta de video falla varias veces, el navegador puede apagar el 3D hasta que lo reinicias, y entonces ' +
    'recargar la página no alcanza. En Chrome o Chromium también puedes escribir chrome://restart en la barra de direcciones.',
  otros: 'Si sigue igual, activa la aceleración por hardware, actualiza los controladores de la tarjeta de video o ' +
    'prueba en otro navegador.',
  salida: 'Mientras tanto, puedes ver los planos como imágenes:',
  catalogo: 'El catálogo de mapas, con la fuente y la licencia de cada uno',
})

/**
 * Los enlaces de la salida: el plano de 1936 y los de época que dé `plano/epocas.json` (`indice`, o null si no
 * llegó), en su nivel más grande que no pase de 4096 px, en orden de año, y al final el catálogo.
 */
export function enlacesSinWebgl(indice) {
  const deEpoca = (indice?.planos ?? []).flatMap((p) => {
    const nivel = (p.niveles ?? []).filter((n) => n.lado <= LADO_MAXIMO).at(-1)
    return nivel && Number.isFinite(p.año) ? [{ año: p.año, url: nivel.url }] : []
  })
  const planos = [PLANO_BASE, ...deEpoca.filter((p) => p.año !== PLANO_BASE.año)].sort((a, b) => a.año - b.año)
  return [
    ...planos.map((p) => ({ texto: `Plano de ${p.año}`, href: p.url })),
    { texto: TEXTO_SIN_WEBGL.catalogo, href: CATALOGO_URL },
  ]
}

/** Arma la lista de enlaces dentro de `lista` (un <ul>), reemplazando la anterior. */
function ponerEnlaces(doc, lista, enlaces) {
  lista.replaceChildren(...enlaces.map(({ texto, href }) => {
    const a = doc.createElement('a')
    a.href = href
    a.textContent = texto
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener' }
    const li = doc.createElement('li')
    li.append(a)
    return li
  }))
}

/**
 * Cambia el cartel de carga (#loading) por el aviso, apaga los controles del 3D y, si `pedirIndice()` trae el
 * índice de los planos de época, suma sus enlaces. Devuelve la promesa de ese agregado.
 */
export function mostrarSinWebgl({ doc = document, pedirIndice = async () => null } = {}) {
  doc.body.classList.add('sin-webgl')
  const aviso = doc.getElementById('loading')
  const titulo = Object.assign(doc.createElement('p'), { className: 'titulo', textContent: TEXTO_SIN_WEBGL.titulo })
  const parrafos = ['detalle', 'reinicio', 'otros', 'salida']
    .map((clave) => Object.assign(doc.createElement('p'), { textContent: TEXTO_SIN_WEBGL[clave] }))
  const lista = doc.createElement('ul')
  ponerEnlaces(doc, lista, enlacesSinWebgl(null))
  const hoja = Object.assign(doc.createElement('div'), { className: 'panel sin-webgl' })
  hoja.append(titulo, ...parrafos, lista)
  aviso.setAttribute('role', 'alert') // ya no es un estado pasajero: es un error que se queda
  aviso.replaceChildren(hoja)
  return Promise.resolve()
    .then(() => pedirIndice())
    .then((indice) => { if (indice) ponerEnlaces(doc, lista, enlacesSinWebgl(indice)) })
    .catch(() => {}) // sin el índice quedan el plano de 1936 y el catálogo
}
