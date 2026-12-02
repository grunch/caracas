// ¿Los datos publicados (el release datos-* más nuevo) siguen al día con el código? Lógica pura de `npm run
// datos:al-dia` (tools/paquete-datos.mjs): qué archivos versionados generan los datos y qué decir si cambiaron.

// lo que el pipeline genera o lee fuera de git: no se compara
const FUERA_DE_GIT = ['fuentes/derivados/', 'public/', 'original:', '.cache/']
// lo que el pipeline lee al arrancar (tools/datos.mjs, pasosCompletos) y no figura fijo en los pasos
const LEIDOS_AL_ARRANCAR = [/^fuentes\/(imagenes|datos|mapas)\/[^/]+\/ficha\.json$/, /^tools\/geo\/epocas\/.+\.json$/]

// la definición del pipeline: los comandos y parámetros de cada paso, y quien los arma y los corre
const DEFINEN_EL_PIPELINE = ['tools/datos-pasos.mjs', 'tools/datos.mjs']

/** Las rutas versionadas que generan los datos: la definición del pipeline y el código y las entradas de cada paso
 * (tools/datos-pasos.mjs). */
export function rutasQueGeneranDatos(pasos) {
  const rutas = [...DEFINEN_EL_PIPELINE, ...pasos.flatMap((p) => [...(p.codigo ?? []), ...(p.entradas ?? [])])]
  return [...new Set(rutas)].filter((r) => !FUERA_DE_GIT.some((x) => r.startsWith(x))).sort()
}

/** De los archivos cambiados, los que generan datos (`generan`: lo de `rutasQueGeneranDatos`). */
export function cambiosQueTocanDatos(cambiados, generan) {
  const fijas = new Set(generan)
  return cambiados.filter((r) => fijas.has(r) || LEIDOS_AL_ARRANCAR.some((x) => x.test(r)))
}

/**
 * El aviso para el CI, o null si los datos siguen al día. `guardias` son las que validan datos publicados
 * (`tools/guardias-de-datos-lib.mjs`, `guardiasQueNoPrueban`): con los datos viejos no prueban nada de este
 * cambio, y como se apagan solas cuando el dato no está, su verde no se distingue del silencio (#473).
 */
export function avisoDeDatos({ etiqueta, cambios, guardias = [] }) {
  if (!cambios.length) return null
  const cuantos = cambios.length === 1 ? '1 archivo que genera' : `${cambios.length} archivos que generan`
  const cuantasGuardias = guardias.length === 1 ? '1 guardia' : `${guardias.length} guardias`
  const aviso = guardias.length
    ? ` Las guardias de los E2E que validan datos publicados (${cuantasGuardias}) están midiendo esa salida ` +
      'vieja, no la que produciría este código: se apagan solas (test.skip, que en Playwright es verde) cuando ' +
      'el dato no está, así que su verde no demuestra un cambio del pipeline. Lo que sí lo demuestra: un test ' +
      'con entradas sintéticas en tests/unit o tools/geo/tests, y volver a correr los E2E con el release ya ' +
      'publicado (gh workflow run ci.yml --ref main).'
    : ''
  return {
    titulo: 'Los datos publicados quedaron viejos',
    texto: `Desde el release ${etiqueta} cambiaron ${cuantos} los datos del sitio: producción los va a mostrar como ` +
      'estaban hasta que se regeneren y se publiquen (npm run datos && npm run datos:publicar).' + aviso,
    archivos: [...cambios].sort(),
    guardias,
  }
}
