/**
 * ¿El plan dice la verdad? (#475) Lógica pura para comparar las filas de `specs/07-plan-de-implementacion.md`
 * con el estado real de sus PR, y para exigir que ningún código de tarea esté repetido (#476).
 *
 * `AGENTS.md § Plan` manda que cada PR actualice la fila de su tarea, y hasta ahora nada lo comprobaba: lo
 * único que mira el plan por programa es `revisarPlan` (`tools/triaje/`), que solo exige que el PR *toque* el
 * archivo. El desfase medido en el #446 crecía unas doce filas por día: 65 filas caducas el 30-11-2026 y 116
 * cuatro días después. Nadie lo nota hasta que alguien lo audita a mano.
 *
 * Lo frágil de esta guardia no es la comparación: es el LECTOR de filas. Si no reconoce una forma de tabla, o
 * toma por PR un número que es un issue, la fila queda sin comprobar y la guardia pasa callada. De ahí las tres
 * trampas que el #446 midió y que aquí están resueltas y probadas con filas literales
 * (`tests/unit/plan-al-dia.test.js`):
 *
 * 1. **Dos formas de tabla**: `ID | Tarea | PR | Estado` y `ID | Tarea | Depende de | Listo cuando | Estado`. El
 *    estado es siempre la ÚLTIMA celda; en las de cinco, el número del PR vive dentro de esa celda.
 * 2. **No todo `#N` es un PR**: el plan cita issues en las notas. Se resuelve con el mapa de PR del repo (una
 *    sola llamada a `gh pr list --state all`): un número que no está en el mapa no es un PR.
 * 3. **Un PR cerrado puede ser correcto** (`#106 (sustituye #104)`): eso avisa, no es desajuste.
 *
 * **Lo que NO hace**, a propósito:
 * - no lee los números de las columnas del medio («Tarea», «Depende de», «Listo cuando»), donde el plan cita
 *   issues y tareas de otros: un número de ahí nunca se toma por el PR de la fila;
 * - no reprocha una fila en curso o pendiente que no cita ningún PR: `T31b` es una tarea continua y `T33j` y
 *   `T82` son paraguas cuyo propio texto dice que la auditoría sigue (el #475 lo deja fuera a propósito);
 * - no juzga si el texto de la fila describe bien lo que el PR hizo: eso lo lee una persona;
 * - no decide nada sobre PRs de otros repos ni sobre ramas sin PR;
 * - no falla nunca por un desajuste: avisa. El único error duro es el código de tarea repetido, que es un
 *   defecto del archivo y lo caza `tests/unit/plan-al-dia.test.js` en cada PR.
 *
 * Nada de aquí lee la red ni el disco. `tools/plan-al-dia.mjs` trae el plan y los PR y escribe el informe.
 */

/** El glifo de estado de cada fila (la leyenda del plan). */
export const ESTADOS = { '✅': 'fusionada', '🔄': 'en curso', '⏳': 'pendiente', '⛔': 'bloqueada' }

const GLIFOS = Object.keys(ESTADOS)
const NUMERO = /#(\d+)/g
const MENCIONA_PR = /\bPRs?\b|pull\//i
/** Un PR citado de forma explícita en la celda de estado: `PR #N` o un enlace `…/pull/N`. */
const PR_EXPLICITO = /\bPRs?\s*#(\d+)|pull\/(\d+)/gi
/** El repo cuyos PR compara la guardia: un enlace a otro repo no se resuelve contra este. */
const ESTE_REPO = 'grunch/caracas'
// un enlace Markdown entero (`[PR #10](…)`) o una URL suelta: del primero se quita también la etiqueta, que si no
// queda como `[PR #10]()` y se lee como un PR de este repo
const ENLACE_A_PR = /(?:\[[^\]]*\]\()?https?:\/\/github\.com\/([^/\s)]+\/[^/\s)]+)\/pull\/\d+\)?/gi
/** El texto sin los enlaces a PR de otros repos: ni cuentan como PR ni dicen que la fila tenga uno. */
const sinEnlacesAjenos = (texto) =>
  texto.replace(ENLACE_A_PR, (enlace, repo) => (repo.toLowerCase() === ESTE_REPO ? enlace : ''))
/** Los `#N` pegados al glifo (`✅ #5`, `✅ #5, #6`): en las tablas de cinco columnas, ése es el PR de la fila. */
const PEGADOS_AL_ESTADO = /^\s*(?:✅|🔄|⏳|⛔)\s*(#\d+(?:\s*,\s*#\d+)*)/u

/** Las celdas de una fila de tabla, sin los bordes. */
const celdas = (linea) => linea.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
const esSeparador = (linea) => /^\s*\|[\s:|-]+\|\s*$/.test(linea)
const numerosDe = (texto) => [...texto.matchAll(NUMERO)].map((m) => Number(m[1]))
const explicitosDe = (texto) => [...texto.matchAll(PR_EXPLICITO)].map((m) => Number(m[1] ?? m[2]))
/** El estado de la fila es el PRIMER glifo de la celda: uno que aparece después es de las notas. */
const primerGlifo = (texto) => {
  const posiciones = GLIFOS.map((g) => [g, texto.indexOf(g)]).filter(([, i]) => i >= 0)
  return posiciones.length ? posiciones.reduce((a, b) => (b[1] < a[1] ? b : a))[0] : null
}
const pegadosAlEstado = (texto) => numerosDe(texto.match(PEGADOS_AL_ESTADO)?.[1] ?? '')

/**
 * Cada fila de las tablas de tareas del plan:
 * `{ id, linea, glifo, estado, numeros, explicitos, celdaDeEstado, mencionaPr }`.
 * Solo las tablas cuyo encabezado empieza por `ID`; `numeros` sale de la columna `PR` (si la tabla la tiene) y
 * de la celda de estado, nunca de las del medio. `explicitos` son los que la fila afirma que son PR: todo número
 * de la columna `PR` (lo dice su encabezado, sea `#N` o un enlace) y, en la celda de estado, los pegados al glifo
 * (`✅ #5`) y los escritos `PR #N` o `…/pull/N`. Los enlaces a PR de otros repos se quitan antes de leer nada.
 */
export function filasDelPlan(markdown) {
  const lineas = markdown.replace(/\r\n/g, '\n').split('\n')
  const filas = []
  let columnas = null, columnaDePr = -1
  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i]
    if (!linea.trim().startsWith('|')) { columnas = null; continue }
    const partes = celdas(linea)
    if (partes[0] === 'ID') {
      columnas = partes.length
      columnaDePr = partes.findIndex((c) => c === 'PR')
      continue
    }
    if (columnas === null || esSeparador(linea) || partes.length !== columnas) continue
    const celdaDeEstado = sinEnlacesAjenos(partes.at(-1))
    const glifo = primerGlifo(celdaDeEstado)
    const celdaDePr = columnaDePr > 0 ? sinEnlacesAjenos(partes[columnaDePr]) : ''
    const explicitos = [...new Set([
      ...numerosDe(celdaDePr), ...explicitosDe(celdaDePr), ...pegadosAlEstado(celdaDeEstado), ...explicitosDe(celdaDeEstado),
    ])]
    filas.push({
      id: partes[0].replace(/[`*]/g, '').trim(),
      linea: i + 1,
      glifo,
      estado: ESTADOS[glifo] ?? null,
      numeros: [...new Set([...numerosDe(celdaDePr), ...numerosDe(celdaDeEstado), ...explicitos])],
      explicitos,
      celdaDeEstado,
      mencionaPr: MENCIONA_PR.test(celdaDePr) || MENCIONA_PR.test(celdaDeEstado) || explicitos.length > 0,
    })
  }
  return filas
}

/** Los códigos de tarea que nombran más de una fila, con las líneas donde están (#476). */
export function idsRepetidos(filas) {
  const lineasPorId = new Map()
  for (const f of filas) lineasPorId.set(f.id, [...(lineasPorId.get(f.id) ?? []), f.linea])
  return [...lineasPorId].filter(([, lineas]) => lineas.length > 1).map(([id, lineas]) => ({ id, lineas }))
}

const DEBERIA_ESTAR_ABIERTO = new Set(['en curso', 'pendiente', 'bloqueada'])

/**
 * Las filas que **no se comparan** con ningún PR, declaradas a mano porque su «en curso» no es de un PR (lo pide
 * el #475: «la guardia no debe reprocharlas»). Las tres citan PRs ya fusionados como hitos del camino, no como
 * el PR de la fila, así que compararlas daría un desajuste falso todas las semanas.
 *
 * `tests/unit/plan-al-dia.test.js` exige que cada una siga existiendo en el plan: si se renombra o se cierra,
 * la exclusión no sobrevive callada. Agregar una es una decisión, no un atajo para silenciar un desajuste.
 */
export const PARAGUAS = {
  T31b: 'tarea continua: cada imagen nueva de fuentes/imagenes/ se anota cuando llega',
  T33j: 'paraguas de la auditoría de 1772, que avanza en PRs apilados (cita el plan #74 como hito)',
  T82: 'paraguas de las reglas de construcción, que se cierran regla por regla (cita la spec y sus workflows)',
}

/**
 * Lo que no cuadra entre las filas y el estado real de sus PR: `desajustes` (la fila dice una cosa y el PR otra)
 * y `avisos` (no se puede decidir, o hay algo raro que no es mentira de la fila). `estadosDePr` es
 * `{ [numero]: 'MERGED' | 'OPEN' | 'CLOSED' }` con los PR del repo: un número que no está ahí no es un PR.
 */
export function desajustesDelPlan(filas, estadosDePr, paraguas = PARAGUAS) {
  // sin ningún PR no hay con qué comparar, y callarse daría «el plan está al día»: el peor resultado posible
  // para una guardia es decir que todo está bien porque su entrada se vació
  if (!Object.keys(estadosDePr).length) throw new Error('la lista de PR vino vacía: sin ella no se puede comparar nada')
  const desajustes = []
  const avisos = []
  const excluidas = []
  const anotar = (lista, fila, porque, pr = null) => lista.push({ id: fila.id, linea: fila.linea, estado: fila.estado, pr, porque })
  for (const fila of filas) {
    if (fila.id in paraguas) { anotar(excluidas, fila, paraguas[fila.id]); continue }
    if (!fila.glifo) { anotar(avisos, fila, `no tiene ningún estado reconocido (${GLIFOS.join(' ')})`); continue }
    // TODOS los PR que cita la fila, no solo el primero: una tarea puede ir en varios PR, y entonces el estado
    // de la fila habla del conjunto. Lo que decide es si queda alguno abierto, no cuál se citó antes.
    const suyos = fila.numeros.filter((n) => estadosDePr[n])
    // un PR afirmado que no existe en el repo avisa siempre, aunque otro de la fila sí exista: si no, el bueno
    // lo esconde (`[PR #1](x); también [PR #9999](x)` pasaba callado y solo avisaba el #9999 a solas)
    const inexistentes = (fila.explicitos ?? []).filter((n) => !estadosDePr[n])
    for (const n of inexistentes) anotar(avisos, fila, `cita el #${n}, que no es ningún PR de este repo`)
    if (!suyos.length) {
      // un número citado que no es ningún PR del repo: si la fila dice tener uno, no se puede comprobar
      if (inexistentes.length) continue
      if (fila.mencionaPr && fila.numeros.length) anotar(avisos, fila, `cita el #${fila.numeros[0]}, que no es ningún PR de este repo`)
      else if (fila.mencionaPr) anotar(avisos, fila, 'dice tener un PR y no se puede identificar ninguno en la celda')
      continue
    }
    const abiertos = suyos.filter((n) => estadosDePr[n] === 'OPEN')
    const fusionados = suyos.filter((n) => estadosDePr[n] === 'MERGED')
    const cerrados = suyos.filter((n) => estadosDePr[n] === 'CLOSED')
    const dice = `dice «${fila.estado}»`
    // los mensajes los lee una persona en un issue: que concuerden en número
    const losPr = (ns) => `${ns.length === 1 ? 'su PR' : 'sus PR'} ${ns.map((n) => `#${n}`).join(', ')}`
    const segun = (ns, uno, varios) => (ns.length === 1 ? uno : varios)
    const cerradoSinFusionar = (ns) =>
      `${dice} y ${losPr(ns)} ${segun(ns, 'se cerró', 'se cerraron')} sin fusionar; ${segun(ns, '¿lo sustituyó otro?', '¿los sustituyeron otros?')}`
    if (fila.estado === 'fusionada') {
      if (fusionados.length) continue // alguno entró: la fila dice la verdad
      if (abiertos.length) anotar(desajustes, fila, `${dice} y ${losPr(abiertos)} ${segun(abiertos, 'sigue abierto', 'siguen abiertos')}`, abiertos[0])
      else anotar(avisos, fila, cerradoSinFusionar(cerrados), cerrados[0])
    } else if (DEBERIA_ESTAR_ABIERTO.has(fila.estado)) {
      if (abiertos.length) {
        // pendiente o bloqueada con trabajo en vuelo: no es mentira, pero conviene mirarlo
        if (fila.estado !== 'en curso') anotar(avisos, fila, `${dice} y ${losPr(abiertos)} ${segun(abiertos, 'está abierto', 'están abiertos')}`, abiertos[0])
      } else if (cerrados.length) {
        anotar(avisos, fila, cerradoSinFusionar(cerrados), cerrados[0])
      } else {
        anotar(desajustes, fila, `${dice} y ${losPr(fusionados)} ya ${segun(fusionados, 'está fusionado', 'están fusionados')}`, fusionados[0])
      }
    }
  }
  return { desajustes, avisos, excluidas }
}

/**
 * ¿Hay algo que decir? **Un solo criterio** para el informe, el aviso del CI y el issue: una fila que no se puede
 * comprobar también cuenta. Tenerlo dos veces ya salió mal una vez: el issue se cerraba diciendo «el plan volvió
 * a coincidir» cuando solo quedaban avisos, que es justo lo que nadie revisó todavía.
 */
export const hayQueAvisar = ({ desajustes = [], avisos = [], repetidos = [] }) =>
  Boolean(desajustes.length || avisos.length || repetidos.length)

/**
 * Qué hacer con el issue del informe: `crear`, `actualizar`, `cerrar` (actualizarlo con el informe limpio y
 * cerrarlo, porque ya no hay nada que arreglar) o `nada`. Sin esto, una corrida limpia no tocaba el issue y el
 * que quedaba abierto seguía señalando filas ya corregidas para siempre.
 */
export function accionDelIssue({ hayIssue, hayQueAvisar }) {
  if (hayQueAvisar) return hayIssue ? 'actualizar' : 'crear'
  return hayIssue ? 'cerrar' : 'nada'
}

const lista = (titulo, filas) => filas.length
  ? [`### ${titulo} (${filas.length})`, '', ...filas.map((f) => `- \`${f.id}\` (línea ${f.linea}): ${f.porque}`), '']
  : []

/** El informe para una persona, en Markdown: lo que no cuadra, y que esto avisa pero no decide. */
export function informeDelPlan({ desajustes, avisos, repetidos, excluidas = [] }) {
  const sinComparar = excluidas.length
    ? [`<sub>Sin comparar, por declaradas continuas o paraguas: ${excluidas.map((e) => `\`${e.id}\``).join(', ')}.</sub>`, '']
    : []
  if (!hayQueAvisar({ desajustes, avisos, repetidos })) {
    return ['El plan está al día: cada fila dice lo mismo que el estado real de su PR, y ningún código de tarea está repetido.',
      '', ...sinComparar].join('\n')
  }
  return [
    '## El plan y el estado real de los PR no coinciden',
    '',
    'Cada PR tiene que actualizar la fila de su tarea (`AGENTS.md § Plan`). Esto solo **avisa**: no sabe cuál de',
    'las dos partes está mal, y hay casos legítimos (un PR sustituido, un número que es un issue). Lo decide una',
    'persona, fila por fila, en `specs/07-plan-de-implementacion.md`.',
    '',
    ...lista('Códigos de tarea repetidos', repetidos.map((r) => ({ id: r.id, linea: r.lineas.join(' y '), porque: 'el mismo código nombra más de una tarea (#476)' }))),
    ...lista('Filas que no coinciden con su PR', desajustes),
    ...lista('Filas que no se pueden comprobar', avisos),
    ...sinComparar,
  ].join('\n')
}
