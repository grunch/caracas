import { esLiviano, esMinimo } from '../calidad.js'
import { bajarNivel } from '../contexto-perdido.js'
import { elegirGraficos } from '../graficos.js'

const CLAVE = 'caracas:detalle'
const VERSION = 1
const niveles = ['bajo', 'medio', 'alto']
const valida = p => p === 'auto' || niveles.includes(p)
const indice = p => Math.max(0, niveles.indexOf(p))

export function leerPreferencia(almacen) {
  try {
    const dato = JSON.parse(almacen().getItem(CLAVE))
    if (dato?.version === VERSION && valida(dato.preferencia)) return dato.preferencia
  } catch { /* También funciona sin almacenamiento o con una versión ilegible. */ }
  return 'auto'
}

export function guardarPreferencia(almacen, preferencia) {
  if (!valida(preferencia)) return false
  try {
    almacen().setItem(CLAVE, JSON.stringify({ version: VERSION, preferencia }))
    return true
  } catch { return false }
}

// Misma resolución de perfil que usa el visor. El nivel Bajo lo deja intacto.
function perfilDe(equipo, perdidas) {
  const minimo = esMinimo(equipo)
  const seguro = bajarNivel({ minimo, liviano: minimo || esLiviano(equipo) }, perdidas)
  return seguro.minimo ? 'minimo' : seguro.liviano ? 'liviano' : 'completo'
}

function limiteDelModo(params, perfil, porSoftware) {
  if (params.get('torre') === '1' || params.get('laboratorio') === '1') return 'Vista de comparación'
  if (['capture', 'quieto', 'vitrina'].some(p => params.has(p))) return 'Captura de referencia'
  if (perfil === 'minimo') return 'Perfil mínimo del equipo'
  const graficos = elegirGraficos(params, false)
  if (graficos.modo === 'clasico' || !graficos.detalleColonial) return 'Acabados desactivados en esta vista'
  if (porSoftware) return 'Renderizado por software'
  return ''
}

/**
 * El perfil interno sigue controlando sombras, píxeles y trabajadores.
 * El techo solo restringe recursos adicionales. Automático usa Alto donde el
 * equipo lo admite. Un teléfono o un equipo liviano conserva la base y puede
 * elegir Medio. `recomendado` reemplaza esa regla.
 */
export function decidirDetalle({
  preferencia, params = new URLSearchParams(), perdidas = 0, porSoftware = false,
  motivoAutomatico = '', recomendado, habilitado = 'bajo', ahorrarDatos = false, ...equipo
}) {
  const elegida = valida(preferencia) ? preferencia : 'auto'
  const perfil = perfilDe({ ...equipo, params }, perdidas)
  // ?pesado reproduce el perfil anterior, pero no concede memoria adicional.
  const natural = perfilDe({ ...equipo, params: new URLSearchParams() }, perdidas)
  const bloqueo = limiteDelModo(params, perfil, porSoftware)
  const techo = bloqueo || natural === 'minimo' ? 'bajo'
    : perfil === 'liviano' || natural === 'liviano' ? 'medio' : 'alto'
  const automatico = elegida === 'auto'
  const solicitado = automatico ? (ahorrarDatos ? 'bajo' : recomendado ?? (techo === 'alto' ? 'alto' : 'bajo')) : elegida
  const efectivo = niveles[Math.min(indice(solicitado), indice(techo), indice(habilitado))]
  let motivo = ''
  if (automatico && ahorrarDatos) motivo = 'Ahorro de datos activo'
  else if (indice(solicitado) > indice(techo)) {
    motivo = bloqueo || (perdidas ? 'Recuperación de memoria gráfica' : 'Límite del equipo')
  } else if (indice(solicitado) > indice(habilitado)) motivo = 'Nivel aún no habilitado'
  else if (automatico && !bloqueo && motivoAutomatico) motivo = motivoAutomatico
  else if (automatico && efectivo === 'bajo') motivo = bloqueo || 'Detalle base para este equipo'
  return Object.freeze({ preferencia: elegida, perfil, techo, efectivo, motivo })
}
