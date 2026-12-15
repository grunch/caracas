import { ejesJesurun } from '../src/hitos/datos/ejes-jesurun.js'
import { etapaDePlano, SISTEMA_RED, VERSION_RED } from './red-vial-lib.mjs'

export function callesDeJesurun(fuentes) {
  const tramos = ejesJesurun.map(({ id, puntos }) => ({
    id: 'jesurun:' + id,
    tipo: 'calle',
    procedencia: { archivo: 'src/hitos/datos/ejes-jesurun.js', plano: 'Facsímil de Jesurún', sector: 'Damero junto a la plaza principal' },
    etapas: [etapaDePlano(fuentes, 1843, { puntos, error_m: 18.27, medible: true })],
  }))
  return { version: VERSION_RED, sistema: SISTEMA_RED, fuentes, tramos }
}
