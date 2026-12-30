/** Cronología del Palacio Arzobispal (estudio de miraflores, docs/palacio-arzobispal.md), solo hasta 1936:
 * la vista restaurada de 1979–1980 del estudio no entra en los mapas. */
export const ANIOS_ARZOBISPAL = Object.freeze([1772, 1843, 1889, 1911, 1936])

/**
 * La planta, en metros del marco del hito: `a` hacia el este desde el medio del frente y `b` hacia el sur desde la
 * fachada. La casa y el patio salen del plano DCN de 1936 (0,5 m por píxel), por el centro de la tinta de sus líneas:
 * - `frente` × `fondo`: del Palacio de Justicia a la esquina de Las Gradillas, por el costado.
 * - `crujia`: el fondo del cuerpo del frente; ahí empiezan el patio chico (`patio`) y, al oeste de `ala`, el largo.
 * - `vanosFrente` y `vanosCostado`: el eje de cada vano, en metros desde la esquina de Las Gradillas. Salen de fotos actuales
 *   de Commons (tres del frente y una del costado) como proporción del largo de cada fachada, llevada al del plano (± 0,5 m).
 */
export const PLANTA_ARZOBISPAL = Object.freeze({
  frente: 46.8, fondo: 21.9, crujia: 11.9, ala: -6.8,
  patio: Object.freeze({ a0: 2, a1: 12.1, b1: 18.2 }),
  vanosFrente: Object.freeze([2, 10.1, 16.7, 24.5, 31.5, 39.5]),
  vanosCostado: Object.freeze([3.8, 8.95, 12.85, 18.1]),
})

export function etapaArzobispal(anio) {
  if (!ANIOS_ARZOBISPAL.includes(anio)) throw new RangeError(`Año no disponible para el Palacio Arzobispal: ${anio}`)
  const colonial = anio < 1876
  return Object.freeze({
    anio, colonial,
    id: colonial ? 'colonial' : 'guzmancista',
    // la diócesis pasa a arquidiócesis en 1803: antes, Palacio Episcopal
    nombre: anio < 1803 ? 'Palacio Episcopal' : 'Palacio Arzobispal',
  })
}
