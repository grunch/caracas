import { decidirDetalle } from './preferencia.js'
import { usaDetalleDeZona } from '../graficos.js'

// La evidencia de V10 cubre un único escritorio. Reutilizar la identificación
// de WebGL que lee el visor. Solo sale de aquí la decisión para esta visita.
export function despliegueLocal(equipo, agente, gpu, modo = import.meta.env?.VITE_DETALLE) {
  const validado = (!modo || modo === 'gradual') && usaDetalleDeZona(equipo.params, modo) &&
    agente?.platform === 'Linux' && agente.mobile === false &&
    agente.brands?.some(b => b.brand === 'Chromium') === true &&
    /\bNVIDIA GeForce RTX 2060(?:[),/]|$)/.test(gpu) &&
    equipo.memoria >= 8 && decidirDetalle(equipo).techo === 'alto'
  return { modo: validado ? 'gradual' : modo, validado }
}

// Fuera del despliegue se conserva el inicio de #1206.
export function inicioDetalle(modo) {
  return modo === 'manual' || modo === 'gradual' ? 'bajo' : undefined
}

// El límite local sigue vigente incluso si el equipo fuerza el modo pesado.
export function techoGradual({ memoria, techo, validado, ahorro }) {
  return validado && !ahorro && memoria >= 8 && techo === 'alto' ? 'medio' : 'bajo'
}

// «validado» ya incorpora el techo natural y las restricciones de la vista.
// El enlace de ensayo sigue permitiendo comparar en los otros equipos.
export function coberturaEpocas(params, validado = false) {
  return usaDetalleDeZona(params) &&
    (validado || (params.get('detalleZona') === '1' && params.has('ensayoEpocas')))
}
