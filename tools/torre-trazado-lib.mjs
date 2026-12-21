import { ALA, esDePatio } from '../src/alas.js'

export function patios({ marco, semilla, etapas }, enPie) {
  const etapa = etapas.find(enPie)
  if (!marco || !etapa || !esDePatio(etapa.estilo, semilla, etapa.nace)) return []
  const { origen, eu, ev, alas } = marco
  return alas.filter(a => a.tipo === ALA.PATIO).map(({ u0, u1, v0, v1 }) => ({
    semilla,
    centro: origen.map((x, i) => x + eu[i] * (u0 + u1) / 2 + ev[i] * (v0 + v1) / 2),
    radio: Math.min(u1 - u0, v1 - v0) / 2,
  }))
}
