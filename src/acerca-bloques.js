/**
 * El contenido del «Acerca», fuera del JS de entrada (#663): los textos (src/acerca.js) y los elementos con que se
 * muestran. El panel (src/acerca-panel.js) lo pide con un import() en reposo, o al abrirse si todavía no llegó.
 */
import { seccionesDeAcerca, sitioDe } from './acerca.js'
import { crear, enlace, enlaceSeguro } from './acerca-dom.js'

export { leerCreditos } from './acerca.js'

/** Un trozo de párrafo: texto, `{ rotulo }`, `{ codigo }` o `{ texto, url }`. */
function parte(p) {
  if (typeof p === 'string') return p
  if (p.rotulo) return crear('b', { clase: 'rotulo', textContent: p.rotulo })
  if (p.codigo) return crear('code', { textContent: p.codigo })
  return enlace(p.texto, p.url)
}

function filaDeFuente(f) {
  const licencia = crear('span', { clase: f.porVerificar ? 'lic verificar' : 'lic' },
    f.porVerificar ? crear('b', { clase: 'marca-verificar', textContent: 'por verificar' }) : null, f.porVerificar ? ' ' : null, f.licencia)
  const fuente = enlaceSeguro(f.url)
  return crear('li', {},
    crear('span', { clase: 'titulo' }, f.cabeza ? crear('b', { clase: 'año', textContent: f.cabeza }) : null, crear('cite', { textContent: f.titulo })),
    f.detalle ? crear('span', { clase: 'detalle', textContent: f.detalle }) : null,
    f.uso ? crear('span', { clase: 'uso', textContent: f.uso }) : null,
    licencia,
    fuente ? crear('span', { clase: 'ir' }, enlace(`Ver en ${sitioDe(fuente)} ↗`, fuente)) : null)
}

function bloque(b) {
  if (b.tipo === 'p') return [crear('p', { clase: b.clase ?? '' }, ...b.partes.map(parte))]
  if (b.tipo === 'epoca') {
    const plano = [b.titulo ? crear('cite', { textContent: b.titulo }) : null, b.autor, b.casas].filter(Boolean)
    return [crear('div', { clase: 'epoca' },
      crear('h4', { textContent: String(b.año) }),
      crear('p', { textContent: b.texto }),
      plano.length ? crear('p', { clase: 'plano' }, ...plano.flatMap((x, i) => (i ? [' · ', x] : [x]))) : null)]
  }
  if (b.tipo === 'controles') {
    return b.grupos.map((g) => crear('div', { clase: g.tactil ? 'controles tactil' : 'controles' },
      crear('h4', { textContent: g.titulo }),
      crear('dl', {}, ...g.filas.flatMap((f) => [
        crear('dt', {}, f.como, f.tecla ? crear('kbd', { textContent: f.tecla }) : null),
        crear('dd', { textContent: f.que }),
      ]))))
  }
  if (b.tipo === 'pasos') {
    return [crear('h4', { textContent: b.titulo }), crear('ol', { clase: 'pasos' }, ...b.pasos.map((partes) => crear('li', {}, ...partes.map(parte))))]
  }
  if (b.tipo === 'fuentes') {
    const filas = crear('ul', { clase: 'fuentes' }, ...b.filas.map(filaDeFuente))
    if (b.plegado) return [crear('details', {}, crear('summary', { textContent: b.titulo }), filas)]
    return [crear('h4', { textContent: b.titulo }), filas]
  }
  return []
}

/** Las secciones con sus elementos: `[{ id, titulo, nodos }]`. Las opciones son las de `seccionesDeAcerca`. */
export const seccionesConNodos = (opciones) => seccionesDeAcerca(opciones).map(({ id, titulo, bloques }) => ({ id, titulo, nodos: bloques.flatMap(bloque) }))
