import { destinosViales } from './destinos-viales.js'

// Conservar las ubicaciones aproximadas incluso sin el catálogo de esquinas.
const SUR_4 = Object.freeze({
  'cine-continental': { corto: 'el Cine Continental', alias: ['Metro’s Continental'], aproximado: true },
  'teatro-ayacucho': { corto: 'el Teatro Ayacucho', aproximado: true },
  'casa-sur-4-22': { corto: 'la Casa n.º 22', aproximado: true },
})

/**
 * Lo que un hito pone en el buscador: él mismo, o los lugares de `enBuscador` ({ id, nombre, x, y }) cuando su (x, y)
 * no es un lugar sino el origen de un trazado compartido (MARCO_TRANVIAS, src/hitos/datos/tranvias.js). Viven lo
 * que vive el hito. Las vías en varios planos se desglosan por época en destinosViales.
 */
const entradasDe = (h) => (Array.isArray(h?.enBuscador) ? h.enBuscador.map((l) => ({ ...l, nace: h.nace, muere: h.muere })) : destinosViales(h))

/** hitos ({ id, nombre, x, y, nace, muere, enBuscador? }) → lugares para `indexarEsquinas`. */
export function lugaresBase(hitos, apodos = SUR_4) {
  return hitos.flatMap(entradasDe).filter((h) => h?.id && h.nombre && Number.isFinite(h.x) && Number.isFinite(h.y)).map((h) => Object.freeze({
    id: h.id, nombre: h.nombre, corto: (SUR_4[h.id] ?? apodos[h.id])?.corto ?? h.nombre, alias: (SUR_4[h.id] ?? apodos[h.id])?.alias ?? [],
    aproximado: SUR_4[h.id]?.aproximado ?? h.aproximado ?? false,
    px: Object.freeze([h.x, h.y]), nace: h.nace ?? 0, muere: h.muere ?? 0,
  }))
}
