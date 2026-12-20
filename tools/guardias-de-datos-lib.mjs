/**
 * Las guardias de los E2E que dependen de los DATOS PUBLICADOS, y qué dejan de probar (#473).
 *
 * El CI corre los E2E sobre la muestra del release `datos-*` más nuevo (`npm run datos:bajar -- --muestra`),
 * nunca sobre los datos que produciría el código del PR: regenerarlos pide los escaneos originales, que no
 * están en el repo. Así que **un PR que cambia cómo se generan los datos no puede ser frenado por la guardia
 * que vigila esos datos**: la guardia valida la salida del código anterior, que es el que el PR está cambiando.
 * Y como cada una se apaga sola con `test.skip` cuando el dato no está, el PR que introduce una salida nueva
 * tampoco puede exigirla. Un `test.skip` de Playwright es verde: el silencio no se distingue de la prueba.
 *
 * Esto no lo arregla: lo hace visible y lo deja escrito. Aquí viven
 *
 * - el **inventario** de cada `test.skip` de `tests/e2e`, con la familia que dice de qué depende;
 * - el **buscador** de `test.skip` sobre el código de un archivo, y
 * - la comprobación en los dos sentidos (`tests/unit/guardias-de-datos.test.js`): cada salto que existe está
 *   declarado y cada declaración sigue existiendo. Sin eso, reescribir o renombrar un salto apagaría la guardia
 *   en silencio, que es peor que no tenerla.
 *
 * Lo frágil de esta guardia es el buscador, no la comparación: si deja de encontrar un salto, nadie lo reclama
 * y el test pasa. Por eso se prueba con casos literales, los que debe pillar y los que debe dejar pasar.
 *
 * **Lo que NO cubre**, a propósito:
 * - un salto que no se escriba `test.skip(`: `test.fixme`, `test.describe.skip`, `test[cond ? 'skip' : 'only']`
 *   o un ayudante propio que llame a `test.skip` por su cuenta (el ayudante se declara donde está escrito);
 * - un mensaje que sea una plantilla con otra plantilla dentro (`` `a ${`b`} c` ``): el motivo saldría cortado.
 *   No hay ninguno así, y si apareciera el inventario no cuadraría y el test lo diría;
 * - un E2E que no compruebe nada porque su aserción es trivial: eso no se ve desde fuera;
 * - los tests unitarios y los de `tools/geo/tests`, que corren con el código del PR y entradas sintéticas: ahí
 *   sí se puede demostrar un cambio del pipeline sin esperar al release (`CONTRIBUTING.md`);
 * - decidir la familia: la pone una persona en el inventario. Lo automático es solo encontrar los saltos.
 *
 * Nada de aquí lee la red ni el disco: lógica pura. `tools/guardias-de-datos.mjs` imprime el inventario y
 * `tools/paquete-datos.mjs` (`npm run datos:al-dia`) mete la lista en el aviso del CI.
 */

/** De qué depende un `test.skip`, y si por eso la guardia depende de los datos publicados. */
export const FAMILIAS = {
  release: {
    dependeDelDato: true,
    que: 'el release publicado es anterior al dato que la guardia vigila, así que se apaga sola justamente en el PR que lo trae',
  },
  'faltan-datos': {
    dependeDelDato: true,
    que: 'el dato no está servido (un clon sin `npm run datos:bajar`, o la muestra de 1 km² no llega hasta ahí)',
  },
  otra: {
    dependeDelDato: false,
    que: 'no depende de los datos publicados (tiempo de corrida, o un archivo versionado que viaja con el PR)',
  },
}

export const DEPENDEN_DE_LOS_DATOS = Object.keys(FAMILIAS).filter((f) => FAMILIAS[f].dependeDelDato)

/**
 * Cada `test.skip` de `tests/e2e`, con el mensaje tal como está escrito y su familia. El test de unidad exige
 * que esta lista y los archivos coincidan en los dos sentidos: un salto nuevo no entra sin declararse aquí, y
 * una declaración no sobrevive a que su salto desaparezca.
 */
export const INVENTARIO = [
  // --- `release`: el dato publicado es anterior a lo que la guardia vigila (el agujero del #442) ---
  { archivo: 'tests/e2e/campos-webp.spec.js', motivo: 'release anterior sin campos WebP', familia: 'release' },
  { archivo: 'tests/e2e/detalle-colonial.spec.js', motivo: 'El release de datos aún no incluye las casas coloniales de #211', familia: 'release' },
  { archivo: 'tests/e2e/manzanas-1843.spec.js', motivo: 'El release aún no incluye la continuidad de las manzanas en 1843', familia: 'release' },
  { archivo: 'tests/e2e/manzanas-1889.spec.js', motivo: 'El release aún no incluye la continuidad de las manzanas en 1889', familia: 'release' },
  { archivo: 'tests/e2e/manzanas-modernas.spec.js', motivo: 'El release todavía no contiene el suelo de manzanas modernas', familia: 'release' },
  { archivo: 'tests/e2e/manzanas-modernas.spec.js', motivo: 'El paquete todavía no incluye ${año}', familia: 'release' },
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: 'Paquete sin suelo moderno', familia: 'release' },
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: 'Paquete anterior a 1946', familia: 'release' },
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: 'Paquete sin índice de planos de época', familia: 'release' },
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: 'Paquete sin plano de 1946', familia: 'release' },
  // --- `faltan-datos`: el dato no está servido, o la muestra no llega ---
  { archivo: 'tests/e2e/avenida-bolivar-1946.spec.js', motivo: 'Sin datos generados (npm run datos:bajar)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/buscador.spec.js', motivo: 'sin las épocas (datos pesados, fuera de git)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/fichas.spec.js', motivo: 'sin public/datos/fotos.json (se genera con node tools/fotos.mjs)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/hitos.spec.js', motivo: 'sin relieve no hay nada que medir', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/hitos.spec.js', motivo: 'sin la ciudad real (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puente-hierro.spec.js', motivo: 'la muestra no llega al puente', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puente-sucre.spec.js', motivo: 'la muestra no llega al puente', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puente-sucre.spec.js', motivo: 'sin el suelo de manzanas', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puente-sucre.spec.js', motivo: 'el suelo de manzanas no cubre el cruce', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puentes-cruces-modelos.spec.js', motivo: 'sin los árboles', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puentes-cruces-modelos.spec.js', motivo: 'la muestra no llega a los cruces', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puentes-cruces-modelos.spec.js', motivo: 'sin el suelo de manzanas', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/puentes-cruces-modelos.spec.js', motivo: 'el suelo de manzanas no cubre el cruce', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/rendimiento.spec.js', motivo: 'sin el plano procesado no hay niveles que pedir', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/vialidad-hoy.spec.js', motivo: 'sin datos/calles.bin (dato pesado fuera de git)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin plano/hoy-lejos.webp (dato pesado fuera de git)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin teselas en plano/f/ (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin datos/crece.json (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin crece.json o sin los planos de época (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin datos/relieve.bin (dato pesado fuera de git)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin datos/arboles.bin (dato pesado fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/visor.spec.js', motivo: 'sin datos/calles.bin (dato pesado fuera de git)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/datos-compactos.spec.js', motivo: 'sin el relieve o los árboles (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/centro-primero.spec.js', motivo: 'sin la ciudad real (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/centro-primero.spec.js', motivo: 'sin datos/crece.json (la ciudad real, fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/sin-webgl.spec.js', motivo: 'sin los planos (datos fuera del repo)', familia: 'faltan-datos' },
  // el mismo salto en los tres tests del archivo
  { archivo: 'tests/e2e/centro-pendiente.spec.js', motivo: 'sin la ciudad real (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/centro-pendiente.spec.js', motivo: 'sin la ciudad real (datos fuera del repo)', familia: 'faltan-datos' },
  { archivo: 'tests/e2e/centro-pendiente.spec.js', motivo: 'sin la ciudad real (datos fuera del repo)', familia: 'faltan-datos' },
  // --- `otra`: el salto no depende de lo publicado ---
  { archivo: 'tests/e2e/rendimiento.spec.js', motivo: 'con los datos completos tarda minutos; lo cubre el CI con la muestra', familia: 'otra' },
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: '1946 todavía no usa el modelo completo', familia: 'otra' },
  // el mismo salto en los dos tests del archivo (el del índice de planos, #489, y el del suelo moderno)
  { archivo: 'tests/e2e/suelo-moderno-1946.spec.js', motivo: '1946 todavía no usa el modelo completo', familia: 'otra' },
]

const LLAMADA = 'test.skip'

/** ¿Qué cierra la cadena que abre `cita` en `i`? El índice del cierre, o el final del texto. */
function finDeCadena(texto, i, cita) {
  for (i++; i < texto.length; i++) {
    if (texto[i] === '\\') i++
    else if (texto[i] === cita) return i
  }
  return texto.length
}

/** El trozo de código con comentarios y cadenas marcados, para buscar `test.skip(` solo en código de verdad. */
function* porCodigo(texto) {
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    if (c === '/' && texto[i + 1] === '/') { i = texto.indexOf('\n', i); if (i < 0) return; continue }
    if (c === '/' && texto[i + 1] === '*') { const f = texto.indexOf('*/', i + 2); i = f < 0 ? texto.length : f + 1; continue }
    if (c === "'" || c === '"' || c === '`') { i = finDeCadena(texto, i, c); continue }
    yield i
  }
}

/** Las cadenas literales de un trozo de código, en orden, ya sin sus comillas ni sus escapes. */
function cadenasDe(trozo) {
  const salida = []
  for (let i = 0; i < trozo.length; i++) {
    const cita = trozo[i]
    if (cita !== "'" && cita !== '"' && cita !== '`') continue
    const fin = finDeCadena(trozo, i, cita)
    salida.push(trozo.slice(i + 1, fin).replace(/\\(.)/g, '$1'))
    i = fin
  }
  return salida
}

/** Dónde termina la llamada que abre el paréntesis de `desde`, contando paréntesis y saltando cadenas. */
function finDeLlamada(texto, desde) {
  let profundidad = 0
  for (let i = desde; i < texto.length; i++) {
    const c = texto[i]
    if (c === "'" || c === '"' || c === '`') { i = finDeCadena(texto, i, c); continue }
    if (c === '(') profundidad++
    else if (c === ')' && --profundidad === 0) return i
  }
  return texto.length - 1
}

/**
 * Cada `test.skip` del archivo: `{ archivo, linea, motivo }`, con el motivo escrito tal cual (el último literal
 * de la llamada, o `null` si no tiene). No cuenta los que están comentados, dentro de una cadena, o que son
 * otra llamada parecida (`test.describe.skip`, `test.fixme`, `pagina.skip`).
 */
export function saltosDelArchivo(archivo, texto) {
  const salida = []
  for (const i of porCodigo(texto)) {
    if (!texto.startsWith(LLAMADA, i)) continue
    // ni `otroTest.skip` ni `test.describe.skip`: antes de `test` no puede haber un nombre ni un punto
    if (/[\w$.]/.test(texto[i - 1] ?? '')) continue
    const abre = texto.indexOf('(', i + LLAMADA.length)
    if (abre < 0 || texto.slice(i + LLAMADA.length, abre).trim() !== '') continue
    const trozo = texto.slice(abre, finDeLlamada(texto, abre) + 1)
    salida.push({ archivo, linea: texto.slice(0, i).split('\n').length, motivo: cadenasDe(trozo).at(-1) ?? null })
  }
  return salida
}

const clave = (s) => `${s.archivo}\u0000${s.motivo}`

/**
 * Lo que no cuadra entre los saltos que están y los declarados, contando repeticiones: `sinDeclarar` (saltos
 * que nadie reclama, con su línea) y `declaradosQueNoEstan` (declaraciones huérfanas, por reescritura o
 * renombre). Las dos listas vacías es lo único aceptable; cualquiera de las dos llena significa que el
 * inventario dejó de describir lo que hay.
 */
export function desajustesDelInventario(encontrados, inventario) {
  const quedan = new Map()
  for (const d of inventario) quedan.set(clave(d), [...(quedan.get(clave(d)) ?? []), d])
  const sinDeclarar = []
  for (const s of encontrados) {
    const lista = quedan.get(clave(s))
    if (lista?.length) lista.shift()
    else sinDeclarar.push(s)
  }
  const sobran = new Set([...quedan.values()].flat())
  return { sinDeclarar, declaradosQueNoEstan: inventario.filter((d) => sobran.has(d)) }
}

const unicos = (xs) => [...new Set(xs)]

/** Las guardias que dependen de los datos publicados, agrupadas por archivo y ordenadas por nombre. */
export function guardiasQueNoPrueban(inventario = INVENTARIO) {
  const declaradas = inventario.filter((d) => FAMILIAS[d.familia]?.dependeDelDato)
  return unicos(declaradas.map((d) => d.archivo)).sort().map((archivo) => {
    const suyas = declaradas.filter((d) => d.archivo === archivo)
    return { archivo, motivos: suyas.map((d) => d.motivo), familias: unicos(suyas.map((d) => d.familia)) }
  })
}

/** La lista para una persona: un archivo por línea con sus motivos. */
export function textoDeGuardias(guardias) {
  return guardias.map(({ archivo, motivos }) => `${archivo}: ${motivos.join(' · ')}`).join('\n')
}
