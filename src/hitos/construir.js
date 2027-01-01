import { crearLienzo } from './lienzo.js'
import { parteDe } from './partes.js'
import { METRO } from './datos/marco.js'

/**
 * Dibuja los hitos en un lienzo y devuelve arrays planos. `nivel: 'lejos'`: la versión reducida de las partes
 * que saben darla (El Silencio); las demás salen iguales (src/hitos/detalle.js).
 */
export function construirHitos(hitos, coords, { nivel = null } = {}) {
  if (Math.abs(coords.metro - METRO) > 1e-9) throw new Error(`hitos: definidos a ${METRO} m/px y el plano viene a ${coords.metro}`)
  const lienzo = crearLienzo()
  const rangos = []
  hitos.forEach((h, i) => {
    const desde = lienzo.vertices
    const p = lienzo.hito({ origen: coords.aMundo(h.x, h.y), eje: h.eje, nace: h.nace ?? 0, muere: h.muere ?? 0, semilla: i + 1, nivel })
    for (const { tipo, nace, muere, rasanteFrente, ...medidas } of h.partes) {
      const dibujar = parteDe(tipo)
      if (!dibujar) throw new Error(`hito ${h.id}: parte de tipo desconocido "${tipo}"`)
      const q = p.con({ nace, muere })
      dibujar(rasanteFrente ? q.rasante(rasanteFrente.desde, rasanteFrente.hasta, rasanteFrente.zocalo) : q, medidas)
    }
    rangos.push({ id: h.id, desde, hasta: lienzo.vertices })
  })
  return { ...lienzo.datos(), rangos }
}
