// La clasificación contra la DCN es automática. El eje es un candidato
// revisable, sin nombre de Hoy ni ancho histórico deducido del núcleo.
import { createHash } from 'node:crypto'
import { etapaDePlano, SISTEMA_RED, validarRedVial, VERSION_RED } from './red-vial-lib.mjs'

function idDe(puntos) {
  const normal = [JSON.stringify(puntos), JSON.stringify([...puntos].reverse())].sort()[0]
  return 'eje36:' + createHash('sha256').update(normal).digest('hex').slice(0, 24)
}

export function importarEjes(datos, fuentes) {
  const { año, m_por_px, ejes, tramos_sha256 } = datos
  if (año !== 1936 || m_por_px !== .5 || !Array.isArray(ejes) || !ejes.length ||
      ejes.length !== datos.tramos || !/^[a-f0-9]{64}$/.test(tramos_sha256) ||
      ejes.reduce((n, eje) => n + eje.length, 0) !== datos.puntos)
    throw new Error('Núcleos de 1936 incompletos o de otro plano')
  const tramos = ejes.map((puntos, i) => ({
    id: idDe(puntos), tipo: 'calle',
    procedencia: { archivo: 'public/datos/calles-1936.json', eje: 'C1936-' + i, tramos_sha256 },
    etapas: [etapaDePlano(fuentes, 1936, {
      puntos: structuredClone(puntos), certeza: 'inferida', error_m: null,
      fuentes: ['plano1936', 'plano1936b'],
    })],
  }))
  return validarRedVial({ version: VERSION_RED, sistema: SISTEMA_RED, fuentes, tramos })
}
