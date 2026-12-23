// Lo que comparten el guion de capturas por época (capturas-epocas.mjs) y su test (capturas-epocas.spec.js), #493.
// La época se elige por su AÑO (el índice lo trae el propio botón, data-indice), nunca por el lugar del botón en la
// botonera: 1578 no tiene botón (PRIMERA_EPOCA, src/epocas.js) y contar botones va corrido una época.

/** Los parámetros del guion: sin intro, sin animar y con los planos de época (sin ?planos el sitio no los carga). */
export const PARAMETROS = '?capture&sinintro&planos'

/** Las épocas de la botonera de la línea de tiempo: [{ indice, año }] tal como las rotula el sitio. */
export function epocasDeLaBotonera(botones) {
  if (!botones?.length) throw new Error('la botonera de la línea de tiempo está vacía: ¿arrancó la línea de tiempo?')
  return botones.map(({ indice, año }) => {
    const i = Number(indice)
    const a = Number(año)
    if (indice === '' || !Number.isInteger(i)) throw new Error(`el botón «${año}» no trae su índice de época (data-indice)`)
    if (!Number.isInteger(a)) throw new Error(`el botón de la época ${indice} no rotula un año: «${año}»`)
    return { indice: i, año: a }
  })
}

const listaDeAños = (epocas) => epocas.map((e) => e.año).join(', ')

/** El índice de época del año `año`; un año sin botón es un error (no se cambia por otro). */
export function indiceDeAño(epocas, año) {
  const epoca = epocas.find((e) => e.año === año)
  if (!epoca) throw new Error(`el año ${año} no está en la línea de tiempo (hay ${listaDeAños(epocas)})`)
  return epoca.indice
}

/** Los años a capturar, en orden: todos los de la botonera, o los de `pedidos` ("1889,1946"). */
export function añosACapturar(epocas, pedidos) {
  if (!pedidos) return epocas.map((e) => e.año)
  const años = pedidos.split(',').map((s) => Number(s.trim()))
  años.forEach((a) => indiceDeAño(epocas, a))
  return epocas.map((e) => e.año).filter((a) => años.includes(a))
}

/**
 * El año que el sitio dice tener puesto: la línea de tiempo (`actual`), el shader (`uEpocaA`) y el botón encendido
 * tienen que decir la misma época; si no (la ola todavía no salió, o la botonera se desfasó), no hay año puesto.
 */
export function añoPuesto({ actual, uEpocaA, botonEncendido, botones }) {
  const epocas = epocasDeLaBotonera(botones)
  const año = (i) => epocas.find((e) => e.indice === i)?.año ?? `sin botón (época ${i})`
  if (uEpocaA !== actual) {
    throw new Error(`el shader está en uEpocaA = ${uEpocaA} (${año(uEpocaA)}) y la línea de tiempo en ${año(actual)}`)
  }
  if (String(botonEncendido) !== String(año(actual))) {
    throw new Error(`el botón encendido dice ${botonEncendido} y la época elegida es ${año(actual)}`)
  }
  return año(actual)
}

/** Antes de escribir una captura: el año del archivo tiene que ser el que el sitio tiene puesto. */
export function comprobarRotulo(rotulado, puesto) {
  if (rotulado !== puesto) {
    throw new Error(`la captura se rotularía ${rotulado} pero el sitio tiene puesto ${puesto}: no se escribe`)
  }
}

/** El prefijo de la URL del plano que tiene que estar en uPlanoA para el año; null: la ranura vacía (1936). */
export function planoEsperado(año, planos) {
  return planos.some((p) => p.año === año) ? `plano/${año}/` : null
}

/** waitForFunction que, si no llega, dice qué condición esperaba y cuánto. */
export async function esperar(pagina, condicion, fn, arg, opciones = {}) {
  try {
    return await pagina.waitForFunction(fn, arg, opciones)
  } catch (e) {
    const tope = opciones.timeout === undefined ? '' : ` (${opciones.timeout} ms)`
    throw new Error(`no llegó: ${condicion}${tope}\n${e.message}`)
  }
}

/** Las épocas de la botonera del sitio. */
export async function leerBotonera(pagina) {
  const botones = await pagina.evaluate(() => [...document.querySelectorAll('#epocas .años button[data-indice]')]
    .map((b) => ({ indice: b.dataset.indice, año: b.textContent })))
  return epocasDeLaBotonera(botones)
}

/** Lo que el sitio dice tener puesto (la entrada de añoPuesto). */
export function leerSitio(pagina) {
  return pagina.evaluate(() => ({
    actual: window.lab.lineaDeTiempo.actual,
    uEpocaA: window.lab.ciudad.U.uEpocaA.value,
    botonEncendido: document.querySelector('#epocas .años button.on')?.textContent ?? null,
    botones: [...document.querySelectorAll('#epocas .años button[data-indice]')]
      .map((b) => ({ indice: b.dataset.indice, año: b.textContent })),
  }))
}

/** Pone la época del año `año` y espera a que el shader la tenga; devuelve su índice. */
export async function ponerEpoca(pagina, año, epocas, { timeout = 60000 } = {}) {
  const indice = indiceDeAño(epocas, año)
  // lo que el visor escribe en la consola al desistir dice qué plazo venció: va en el error (#672)
  const avisos = []
  const anotar = (m) => { if (m.text().startsWith('época:')) avisos.push(m.text()) }
  pagina.on?.('console', anotar)
  await pagina.evaluate((k) => window.lab.lineaDeTiempo.elegir(k), indice)
  await esperar(pagina, `la época de ${año} en el shader (uEpocaA = ${indice})`,
    (k) => {
      // si el sitio desistió y volvió a la época anterior, esperar más no sirve: se falla ya, con lo que dijo
      const aviso = document.querySelector('#epocas .pie')?.textContent
      if (aviso?.includes('Puedes volver a elegirla')) throw new Error(`el sitio volvió a la época anterior: ${aviso}`)
      return window.lab.ciudad.U.uEpocaA.value === k
    }, indice, { timeout })
    .catch((e) => { throw new Error([e.message, ...avisos].join('\n')) })
    .finally(() => pagina.off?.('console', anotar))
  return indice
}
