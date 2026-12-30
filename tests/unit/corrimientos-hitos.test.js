/**
 * Los corrimientos a mano de los hitos (#438): un hito corrido de donde lo pone su plano **no promete** que el
 * corrimiento se deshaga.
 *
 * Tres hitos de `src/hitos/datos` están corridos a propósito: la Casa Natal (9,7 m), el Mercado de San Pablo
 * (8 m) y el Oratorio de San Felipe Neri (9 al oeste y 2 al sur). Los textos de los dos primeros —el
 * comentario del código, el `verificar` que lee el visitante y el dossier— decían que el corrimiento «se
 * deshace cuando el generador reparta el solar (mecanismo 1, #404)». El mecanismo se fusionó, los datos se
 * regeneraron y los corrimientos siguieron puestos un mes, porque **nada medía la promesa**.
 *
 * Medido con los datos publicados (el detalle, en los dossiers): el mecanismo 1 solo le **suma** suelo a la
 * manzana del hito —216,55 m² a `V1772-36895-0-0` en las seis épocas y 327,99 m² a `V1772-36534-0-0` en 1889,
 * sin recortar ninguna otra y sin tocar el núcleo de calzada—, así que el hito deja de estar sobre suelo
 * ajeno pero **sigue sobresaliendo** 8,71 m y 6,74 m de la línea que su manzana tenía. Un corrimiento es un
 * ajuste al mapa, no una lectura, y decir cuándo desaparecerá es una afirmación sin verificar sobre el
 * futuro: acá se declara lo medido y lo que haría falta, no una fecha ni un mecanismo que ya pasó.
 *
 * Lo que este guardia **no** cubre, dicho para que nadie lo suponga:
 * - no mide geometría (los tests unitarios no tienen los datos generados): compara textos;
 * - reconoce la promesa por sus formas verbales (`PROMESA`), no por su sentido: quien la escriba con otras
 *   palabras pasa;
 * - `corrimientosDeclarados` solo entiende un número suelto o un `Object.freeze({…})` de una línea; un
 *   corrimiento escrito como expresión no lo ve. Por eso el guardia de la promesa **no** usa esa lista para
 *   elegir archivos: recorre todos, y el inventario se comprueba aparte contra una lista escrita a mano, que
 *   falla cuando aparece un corrimiento nuevo (es a propósito: obliga a declararlo).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const DATOS = fileURLToPath(new URL('../../src/hitos/datos/', import.meta.url))

/** Formas con las que se promete que algo deja de hacer falta. */
const PROMESA = /se deshace|se deshar[áa]|desaparece(?:rá)?|desaparecerá|ya no (?:hace|har[áa]) falta|deja(?:rá)? de hacer falta|se quita sol[oa]/giu
/**
 * Palabras que dicen que el texto habla de un corrimiento. «Corrido» a secas no vale: en arquitectura una
 * «nave corrida» es una nave continua, y con ella el guardia se disparaba en San Felipe Neri contra un
 * comentario que habla de cuándo desaparece el oratorio. Hace falta el sustantivo, o el participio seguido de
 * una medida o de una dirección.
 */
const DEL_CORRIMIENTO = /corrimiento|CORRIMIENTO|se corre\b|corrid[oa]s?\s+(?:\d|al\b|a\s+la\b|hacia\b|respecto\b)/iu
/** Cuántos caracteres a cada lado de la promesa se miran para saber si habla del corrimiento. */
const CERCA = 200

/**
 * Los archivos de hitos: [{ nombre, fuente }]. Recursivo a propósito: hoy `src/hitos/datos` no tiene
 * subcarpetas, pero si alguien agrupa los hitos en una, un corrimiento escondido ahí tiene que seguir
 * contando. Un guardia que se salta un archivo en silencio es peor que ninguno.
 */
export function modulosDeHitos(dir = DATOS) {
  return readdirSync(dir, { recursive: true })
    .map((n) => String(n))
    .filter((n) => n.endsWith('.js'))
    .sort()
    .map((nombre) => ({ nombre, fuente: readFileSync(path.join(dir, nombre), 'utf8') }))
}

/**
 * Las promesas sobre un corrimiento que hay en un texto: cada una con la frase que la contiene.
 * Una promesa que no tiene ninguna palabra de corrimiento a menos de `CERCA` caracteres no cuenta (un
 * edificio que desaparece de la historia no es un corrimiento que se deshace).
 */
export function promesasDeCorrimiento(fuente, cerca = CERCA) {
  const salida = []
  for (const m of fuente.matchAll(PROMESA)) {
    const desde = Math.max(0, m.index - cerca)
    const entorno = fuente.slice(desde, m.index + m[0].length + cerca)
    if (DEL_CORRIMIENTO.test(entorno)) salida.push({ promesa: m[0], entorno })
  }
  return salida
}

/**
 * Los corrimientos declarados en un texto: [{ nombre, metros: [n, …] }].
 * Reconoce `export const CORRIMIENTO… = <número>` y `export const CORRIMIENTO… = Object.freeze({ a: n, b: n })`
 * en una línea. No reconoce una expresión calculada (ver el encabezado).
 */
export function corrimientosDeclarados(fuente) {
  const salida = []
  for (const m of fuente.matchAll(/export const (CORRIMIENTO\w*)\s*=\s*(.+)/g)) {
    const [, nombre, valor] = m
    const suelto = valor.match(/^(-?\d+(?:\.\d+)?)\s*(?:\/\/.*)?$/)
    if (suelto) { salida.push({ nombre, metros: [Number(suelto[1])] }); continue }
    const objeto = valor.match(/^Object\.freeze\(\{([^}]*)\}\)/)
    if (objeto) {
      const metros = [...objeto[1].matchAll(/:\s*(-?\d+(?:\.\d+)?)/g)].map((c) => Number(c[1]))
      if (metros.length) salida.push({ nombre, metros })
    }
  }
  return salida
}

/** Los hitos con corrimiento a mano, escritos acá: si aparece uno más, este test falla y hay que declararlo. */
const CORRIMIENTOS_CONOCIDOS = {
  'casa-natal.js': [9.7],
  'casa-vinculo.js': [6.1, 13.35],
  'mercado-san-pablo.js': [8],
  'san-felipe-neri.js': [9, 2],
}

describe('los corrimientos a mano de los hitos', () => {
  test('ningún hito promete que su corrimiento se deshaga', () => {
    const culpables = modulosDeHitos().flatMap(({ nombre, fuente }) =>
      promesasDeCorrimiento(fuente).map(({ promesa }) => `${nombre}: «${promesa}»`))
    expect(culpables).toEqual([])
  })

  test('el inventario de corrimientos está al día', () => {
    const hallados = Object.fromEntries(modulosDeHitos()
      .map(({ nombre, fuente }) => [nombre, corrimientosDeclarados(fuente).flatMap((c) => c.metros)])
      .filter(([, metros]) => metros.some((m) => m !== 0)))
    expect(hallados).toEqual(CORRIMIENTOS_CONOCIDOS)
  })
})

describe('promesasDeCorrimiento', () => {
  test('caza la promesa aunque el corrimiento se nombre en la frase anterior', () => {
    const texto = 'La casa está corrida 9,7 m al oeste de donde la ponen los planos. '
      + 'Se deshace cuando el generador de manzanas corrija ese borde.'
    expect(promesasDeCorrimiento(texto).map((p) => p.promesa)).toEqual(['Se deshace'])
  })

  test('caza la promesa en la misma frase, con el mecanismo nombrado', () => {
    const texto = 'El corrimiento es del orden del error del calce (RMS 7,6 m) y se deshace cuando el '
      + 'generador reparta el solar (mecanismo 1, #404).'
    expect(promesasDeCorrimiento(texto).map((p) => p.promesa)).toEqual(['se deshace'])
  })

  test('caza «ya no hará falta» y «dejará de hacer falta»', () => {
    expect(promesasDeCorrimiento('El bloque va corrido 8 m; ya no hará falta con el calce nuevo.')).toHaveLength(1)
    expect(promesasDeCorrimiento('Corrimiento de 2 m: dejará de hacer falta al rehacer la costura.')).toHaveLength(1)
  })

  test('deja pasar un edificio que desaparece de la historia', () => {
    expect(promesasDeCorrimiento('El oratorio desaparece antes de 1889 y su reserva no la hereda ningún hito.')).toEqual([])
  })

  test('deja pasar un corrimiento declarado con lo medido y sin promesa', () => {
    const texto = 'El bloque está corrido 8 m al norte; sin el corrimiento sobresale 6,74 m de la línea de '
      + 'su manzana y R13 lo reclasifica.'
    expect(promesasDeCorrimiento(texto)).toEqual([])
  })

  test('no mira más allá de su entorno: una promesa lejos de todo corrimiento no cuenta', () => {
    const texto = `El modelo va corrido 9 m al oeste.${' '.repeat(600)}La capilla desaparece en 1906.`
    expect(promesasDeCorrimiento(texto)).toEqual([])
  })

  test('una «nave corrida» no es un corrimiento', () => {
    expect(promesasDeCorrimiento('Nave corrida de norte a sur. El oratorio desaparece antes de 1889.')).toEqual([])
  })
})

describe('corrimientosDeclarados', () => {
  test('lee un número suelto, con o sin comentario detrás', () => {
    expect(corrimientosDeclarados('export const CORRIMIENTO_M = 9.7\n')).toEqual([{ nombre: 'CORRIMIENTO_M', metros: [9.7] }])
    expect(corrimientosDeclarados('export const CORRIMIENTO_M = 8 // hacia el norte\n')).toEqual([{ nombre: 'CORRIMIENTO_M', metros: [8] }])
  })

  test('lee los campos de un Object.freeze de una línea', () => {
    expect(corrimientosDeclarados('export const CORRIMIENTO_M = Object.freeze({ oeste: 9, sur: 2 })\n'))
      .toEqual([{ nombre: 'CORRIMIENTO_M', metros: [9, 2] }])
  })

  test('no confunde otra constante con un corrimiento', () => {
    expect(corrimientosDeclarados('export const CENTRO_LEIDO_PX = Object.freeze([8055.8, 7696])\n')).toEqual([])
  })

  test('no inventa un corrimiento donde hay una expresión (lo que no cubre)', () => {
    expect(corrimientosDeclarados('export const CORRIMIENTO_M = RMS * 1.2\n')).toEqual([])
  })
})
