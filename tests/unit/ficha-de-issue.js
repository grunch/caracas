// Lo que ve quien toca una marca y abre su ficha, sin navegador (#672, fase 3). Sustituye las comprobaciones de las
// pruebas E2E tests/e2e/issue-9x-*.spec.js y issue-10x-*.spec.js: el título (h2), la época (.era) y el párrafo que
// rige (p.epoca.rige) salen de contenidoDeFicha, que es lo que el panel pinta tal cual (src/ficha-panel.js, dibujar).
// El clic sobre la marca, la apertura del panel y el cambio de época con la ficha abierta siguen en Chromium:
// tests/e2e/fichas.spec.js («tocar una marca abre su ficha…» y «con la ficha abierta, al cambiar la época…»).
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'

const coords = crearCoords({ ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] })
const MARCAS_DEL_SITIO = normalizarMarcas(MARCAS, { hitos: HITOS, coords })

/**
 * Las E2E apuntaban la cámara (a 450 m, casi cenital) a un punto del plano y tocaban la marca que se veía ahí. La
 * marca tiene que seguir cerca de ese punto: 250 px del escaneo son 125 m, holgura para las anclas de hoy (la más
 * lejana, el Hospital Vargas, está a 193 px) sin aceptar una marca que se mude a otro barrio.
 */
export const CERCA_PX = 250

export function marcaDelSitio(id) {
  const marca = MARCAS_DEL_SITIO.find((m) => m.id === id)
  if (!marca) throw new Error(`no hay marca «${id}» en src/marcas-datos.js`)
  return marca
}

/** Distancia, en píxeles del escaneo, entre la marca y el punto al que apuntaba la cámara de la E2E. */
export const distanciaAlPunto = (marca, [x, y]) => Math.hypot(marca.px - x, marca.py - y)

/** Lo que muestra la ficha de la marca `id` en la época: si existe, el título, la época y el texto que rige. */
export function fichaEn(id, epoca) {
  const marca = marcaDelSitio(id)
  const c = contenidoDeFicha({ marca, ficha: FICHAS[id], epoca })
  return { existe: c.existe, titulo: c.titulo, cuando: c.cuando, rige: c.parrafos.find((p) => p.rige)?.texto ?? '' }
}
