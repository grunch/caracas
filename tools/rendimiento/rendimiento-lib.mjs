/**
 * La parte pura de la medición de rendimiento (tests/e2e/medir-rendimiento.mjs, specs/10-rendimiento.md):
 * resumir los pedidos de red, las tareas largas y los tiempos de cuadro, y compararlos con el presupuesto
 * (tools/rendimiento/presupuesto.json).
 */

/** El valor que deja debajo la fracción `p` (0..1) de la muestra; null si no hay muestra. */
export function percentil(muestra, p) {
  if (!muestra.length) return null
  const orden = [...muestra].sort((a, b) => a - b)
  return orden[Math.min(orden.length - 1, Math.max(0, Math.ceil(p * orden.length) - 1))]
}

export const mediana = (muestra) => percentil(muestra, 0.5)

/**
 * Los pedidos terminados: cuántos, cuántos bytes viajaron y los más pesados primero. `raiz` se quita de
 * cada URL para que el informe no dependa de dónde se sirvió el sitio.
 */
export function resumirPedidos(pedidos, raiz = '', cuantosMayores = 8) {
  const hechos = pedidos.filter((p) => Number.isFinite(p.bytes))
  const mayores = [...hechos].sort((a, b) => b.bytes - a.bytes).slice(0, cuantosMayores)
    .map((p) => ({ url: p.url.startsWith(raiz) ? p.url.slice(raiz.length) : p.url, bytes: p.bytes }))
  return { cuantos: hechos.length, bytes: hechos.reduce((s, p) => s + p.bytes, 0), mayores }
}

/** Las tareas largas del hilo principal ([inicio, duración] en ms): cuántas, cuánto suman y la mayor. */
export function resumirTareas(largas) {
  const duraciones = largas.map(([, d]) => d)
  return { cuantas: largas.length, sumaMs: duraciones.reduce((s, d) => s + d, 0), mayorMs: duraciones.length ? Math.max(...duraciones) : 0 }
}

const SIN_NADA = Object.freeze({ t: 0, c: 0 })
const restar = (a, b) => ({ triangulos: a.t - b.t, llamadas: a.c - b.c })
const sumar = (a, b) => ({ triangulos: a.triangulos + b.triangulos, llamadas: a.llamadas + b.llamadas })
const BYTES_SUPUESTOS = 4 // un atributo que soltó su arreglo sin anotar su tipo: se cuenta como float32
const BYTES_POR_MB = 1048576
const enMB = (bytes) => +(bytes / BYTES_POR_MB).toFixed(1)

/**
 * Un cuadro repartido por pase y por categoría (#614). Cada cuenta es `{ t: triángulos, c: llamadas }` de un
 * cuadro entero: `todo` rehaciendo el mapa de sombras, `sinSombras` reusándolo (solo el pase principal), y
 * `sinCada`, lo mismo con una pieza de la escena escondida (`{ categoria, conSombras, sinSombras }`). Lo que
 * deja de dibujarse al esconder una pieza es lo que ella cuesta; las piezas de una misma categoría se suman y
 * las que no dibujan nada no aparecen.
 */
export function desglosarCuadro({ todo, sinSombras, sinCada }) {
  const total = {
    triangulos: todo.t, llamadas: todo.c,
    principal: restar(sinSombras, SIN_NADA), sombras: restar(todo, sinSombras),
  }
  const categorias = {}
  for (const pieza of sinCada) {
    const entera = restar(todo, pieza.conSombras)
    if (entera.triangulos === 0 && entera.llamadas === 0) continue
    const principal = restar(sinSombras, pieza.sinSombras)
    const sombras = { triangulos: entera.triangulos - principal.triangulos, llamadas: entera.llamadas - principal.llamadas }
    const previa = categorias[pieza.categoria]
    categorias[pieza.categoria] = previa
      ? { principal: sumar(previa.principal, principal), sombras: sumar(previa.sombras, sombras) }
      : { principal, sombras }
  }
  return { total, categorias }
}

/**
 * Lo que ocupa en la GPU la geometría de cada categoría, en MB, y cuánto de eso es de cada atributo (#614).
 * `atributos`: `{ categoria, nombre, cuenta, porElemento, bytesPorValor }`, cada búfer una sola vez. Sin
 * `bytesPorValor` se suponen 4, y `supuestos` dice en cuántos.
 */
export function resumirGeometria(atributos) {
  const bytes = {}
  for (const { categoria, nombre, cuenta, porElemento, bytesPorValor } of atributos) {
    const grupo = (bytes[categoria] ??= { total: 0, porNombre: {}, supuestos: 0 })
    const propios = cuenta * porElemento * (bytesPorValor ?? BYTES_SUPUESTOS)
    grupo.total += propios
    grupo.porNombre[nombre] = (grupo.porNombre[nombre] ?? 0) + propios
    if (bytesPorValor == null) grupo.supuestos++
  }
  return Object.fromEntries(Object.entries(bytes).map(([categoria, { total, porNombre, supuestos }]) => [categoria, {
    MB: enMB(total), atributos: Object.fromEntries(Object.entries(porNombre).map(([n, b]) => [n, enMB(b)])), supuestos,
  }]))
}

/** Lo que el presupuesto mira, sacado de la medición entera (lo que no se midió queda en null). */
export function valoresDelPresupuesto(medicion) {
  const centro = medicion.cuadro?.centro ?? null
  return {
    casasMs: medicion.hitos?.casas ?? null,
    tareaMasLargaMs: medicion.tareas?.mayorMs ?? null,
    bytesAlAbrir: medicion.pedidos?.bytes ?? null,
    heapMB: medicion.memoria?.heapMB ?? null,
    triangulosCentro: centro?.triangulos ?? null,
    msPorCuadroCentro: centro?.medianaMs ?? null,
    // la vista del valle y la VRAM estimada (#614): donde más se dibuja y lo que cierra pestañas en un teléfono
    triangulosValle: medicion.cuadro?.valle?.triangulos ?? null,
    llamadasValle: medicion.cuadro?.valle?.llamadas ?? null,
    vramGeometriaMB: medicion.vram?.geometriaMB ?? null,
    vramTexturasMB: medicion.vram?.texturasMB ?? null,
  }
}

/**
 * El presupuesto con que se compara una medición de la época `año` (#614): los topes y las metas generales
 * (medidos en 1772, la época con que abre el sitio) y, encima, los propios de esa época si los declara en
 * `porEpoca`. 1946 dibuja más del doble que 1772: con los topes generales viviría en rojo, y sin topes
 * propios nadie avisaría de una subida ahí.
 */
export function presupuestoDeEpoca(presupuesto, año) {
  const propio = presupuesto.porEpoca?.[año]
  if (!propio) return presupuesto
  return {
    ...presupuesto,
    topes: { ...presupuesto.topes, ...propio.topes },
    metas: { ...presupuesto.metas, ...propio.metas },
  }
}

/**
 * Cada tope del presupuesto contra la medición: `pasa` es null si ese valor no se midió (por ejemplo, el
 * tiempo de cuadro sin la GPU del equipo). Un tope que la medición no conoce se informa igual.
 *
 * El `tope` es la guardia (lo medido más margen: avisa de una subida) y la `meta`, lo que el plan T76 quiere
 * (`specs/10-rendimiento.md` § 3). Desde #421 son dos cosas distintas: un tope puesto en una meta que no se
 * cumple vive en rojo y deja de avisar de nada. `meta` es null donde el presupuesto no declara ninguna.
 */
export function compararConPresupuesto(medicion, presupuesto) {
  const valores = valoresDelPresupuesto(medicion)
  return Object.entries(presupuesto.topes).map(([clave, tope]) => {
    const valor = valores[clave] ?? null
    return { clave, valor, tope, meta: presupuesto.metas?.[clave] ?? null, pasa: valor === null ? null : valor <= tope }
  })
}

/**
 * El mensaje de una espera que se agotó: qué se esperaba, cuánto, en qué página y cuáles de sus condiciones
 * no llegaron (y cuáles sí). Sin esto la medición moría con un `TimeoutError` pelado y no se sabía si faltaba
 * la ciudad, los árboles o el service worker (#492). `estado`: { condición: ¿llegó? }, leído en la página;
 * null si ni eso se pudo leer, y entonces `causa` dice por qué.
 */
export function mensajeDeEspera({ que, ms, url, estado, causa = null }) {
  const lineas = [`No llegó ${que} en ${Math.round(ms / 1000)} s (${url}).`]
  const condiciones = Object.entries(estado ?? {})
  if (!condiciones.length) {
    lineas.push(`Y no se pudo leer el estado de la página${causa ? `: ${causa}` : '.'}`)
    return lineas.join('\n')
  }
  const nombres = (llego) => condiciones.filter(([, v]) => Boolean(v) === llego).map(([n]) => n).join(', ')
  lineas.push(`Falta: ${nombres(false) || 'nada (llegó justo al agotarse la espera)'}.`)
  lineas.push(`Ya estaba: ${nombres(true) || 'nada'}.`)
  if (causa) lineas.push(`Playwright dijo: ${causa}`)
  return lineas.join('\n')
}

/**
 * Las dos funciones que una espera evalúa en la página, a partir de condiciones con nombre
 * ({ nombre: (arg) => valor }): `leer(arg)` → { nombre: true|false, … } y `todas(arg)` → si se cumplen todas.
 * Una condición que tira un error (la página todavía a medio armar) cuenta como no cumplida.
 *
 * Son funciones de verdad, armadas con su propio texto, y no un texto: Playwright evalúa un texto como
 * expresión, y la expresión `(arg) => …` vale una función, que es verdadera, así que la espera terminaba al
 * instante sin evaluar nada. Viajan a otro proceso por su texto: las condiciones no pueden usar variables de
 * afuera, solo `arg`.
 */
export function funcionesDeEspera(condiciones) {
  const una = ([nombre, f]) => `try { r[${JSON.stringify(nombre)}] = Boolean((${f.toString()})(arg)) } catch { r[${JSON.stringify(nombre)}] = false }`
  const lectura = `const r = {}; ${Object.entries(condiciones).map(una).join('; ')}`
  return {
    leer: new Function('arg', `${lectura}; return r`),
    todas: new Function('arg', `${lectura}; return Object.values(r).every(Boolean)`),
  }
}

/**
 * `promesa`, o un rechazo con `«que» no terminó en N ms` si no termina antes de `ms`. Para lo que espera al hilo
 * de la página sin tope propio (un `evaluate`): si ese hilo está trabado, el guion igual informa y termina.
 */
export function conPlazo(promesa, ms, que) {
  let reloj
  const plazo = new Promise((_, rechazar) => { reloj = setTimeout(() => rechazar(new Error(`${que} no terminó en ${ms} ms`)), ms) })
  return Promise.race([promesa, plazo]).finally(() => clearTimeout(reloj))
}

/**
 * El informe en texto: una línea por tope, con «pasa», «NO PASA» o «sin medir». Lo que pasa su tope pero
 * sigue lejos de la meta del plan lo dice, para que re-basar un tope no borre lo que todavía falta (#421).
 */
export function informeDelPresupuesto(filas) {
  const estado = (f) => (f.pasa === null ? 'sin medir' : f.pasa ? 'pasa' : 'NO PASA')
  const pendiente = (f) => (f.pasa === true && f.meta != null && f.valor > f.meta ? ` · meta ${f.meta} sin cumplir` : '')
  return filas.map((f) => `${f.clave}: ${f.valor ?? '—'} (tope ${f.tope}) · ${estado(f)}${pendiente(f)}`).join('\n')
}

/** Un bloque de fichas: el de un `src/<tema>-fichas.js`, que vite nombra `<tema>-fichas-<hash>.js`. */
const BLOQUE_DE_FICHAS = /(?:^|\/)[\w-]+-fichas-[\w-]+\.js$/

/**
 * Los grupos de JS del build, para su presupuesto. `archivos`: [{ ruta (dentro de dist), gzip (bytes) }];
 * `html`: el index.html construido. Devuelve kB con gzip: `jsAlAbrirKB` (lo que index.html carga o
 * precarga), `trabajadoresKB` (los workers), `servicioKB` (el service worker) y, del texto histórico de las
 * fichas, `fichasParteKB` (el mayor de sus bloques, uno por cada `src/*-fichas.js`), `fichasKB` (lo que suman)
 * y `fichasBloques` (cuántos son).
 *
 * Las fichas se cuentan **estén donde estén**: desde #429 viven fuera del grafo de entrada, así que no sumaban
 * en ningún tope y podían crecer sin que el CI dijera nada (#445). Si un bloque volviera al grafo contaría en
 * los dos, de modo que moverlo de sitio no esconde sus bytes. Desde perf/fichas-por-partes el tope es por
 * bloque y no del total (la decisión, en la nota de tools/rendimiento/presupuesto.json).
 */
export function tamanosDelBuild(archivos, html) {
  const alAbrir = new Set([...html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+\.js)"/g)].map((m) => m[1]))
  const kB = (bytes) => +(bytes / 1024).toFixed(1)
  const suma = (filtro) => kB(archivos.filter(filtro).reduce((s, a) => s + a.gzip, 0))
  const fichas = archivos.filter((a) => BLOQUE_DE_FICHAS.test(a.ruta))
  return {
    jsAlAbrirKB: suma((a) => alAbrir.has(a.ruta)),
    trabajadoresKB: suma((a) => /-trabajador-[^/]*\.js$/.test(a.ruta)),
    servicioKB: suma((a) => a.ruta === 'sw.js'),
    fichasParteKB: kB(Math.max(0, ...fichas.map((a) => a.gzip))),
    fichasKB: suma((a) => BLOQUE_DE_FICHAS.test(a.ruta)),
    fichasBloques: fichas.length,
  }
}

/** La línea del informe para las fichas: cuántos bloques, cuánto suman y el mayor contra su tope. */
export const informeDeFichas = (t, topes) =>
  `fichas: ${t.fichasBloques} bloques, ${t.fichasKB} kB en total (sin tope único; el mayor, ${t.fichasParteKB} kB, contra fichasParteKB ${topes.fichasParteKB})`

/** Cada tope del build contra lo medido: [{ clave, valor, tope, pasa }]; un tope sin medida no pasa. */
export function compararBuild(tamanos, topes) {
  return Object.entries(topes).map(([clave, tope]) => {
    const valor = tamanos[clave] ?? null
    return { clave, valor, tope, pasa: valor !== null && valor <= tope }
  })
}
