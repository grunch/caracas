/**
 * Las guardias que validan DATOS PUBLICADOS (#473): las que se apagan solas con `test.skip` cuando el release
 * no trae el dato que vigilan, así que el PR que cambia cómo se generan los datos no puede ser frenado por ellas.
 *
 * Lo que más importa de estos tests no es la comparación, es el BUSCADOR de `test.skip`: si deja de encontrar
 * uno, el inventario no lo reclama y la guardia se apaga en silencio. Por eso se prueba con casos literales (los
 * que tiene que pillar y los que tiene que dejar pasar) antes de mirar el repo de verdad.
 */
import { describe, test, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import {
  INVENTARIO, FAMILIAS, DEPENDEN_DE_LOS_DATOS,
  saltosDelArchivo, desajustesDelInventario, guardiasQueNoPrueban, textoDeGuardias,
} from '../../tools/guardias-de-datos-lib.mjs'
import { avisoDeDatos } from '../../tools/datos-al-dia-lib.mjs'

const E2E = path.resolve(import.meta.dirname, '../e2e')

describe('saltosDelArchivo: el buscador de `test.skip`', () => {
  test('encuentra el salto con espacios y se queda con el mensaje, no con la condición', () => {
    const fuente = "test.skip(!r.ok(), 'release anterior sin campos WebP')\n"
    expect(saltosDelArchivo('x.spec.js', fuente)).toEqual([
      { archivo: 'x.spec.js', linea: 1, motivo: 'release anterior sin campos WebP' },
    ])
  })

  test('encuentra el salto apretado, con paréntesis y corchetes anidados en la condición', () => {
    const fuente = " test.skip(!m.ok()||!(m.headers()['content-type']??'').includes('json'),'El release todavía no contiene el suelo de manzanas modernas')\n"
    expect(saltosDelArchivo('x.spec.js', fuente)[0].motivo).toBe('El release todavía no contiene el suelo de manzanas modernas')
  })

  test('conserva el mensaje de una plantilla tal como está escrito, con su hueco', () => {
    const fuente = 'test.skip(!meta.canales.includes(año), `El paquete todavía no incluye ${año}`)\n'
    expect(saltosDelArchivo('x.spec.js', fuente)[0].motivo).toBe('El paquete todavía no incluye ${año}')
  })

  test('encuentra el salto repartido en varias líneas y dice en cuál empieza', () => {
    const fuente = 'const a = 1\n\ntest.skip(\n  !hay,\n  "sin los árboles",\n)\n'
    expect(saltosDelArchivo('x.spec.js', fuente)).toEqual([{ archivo: 'x.spec.js', linea: 3, motivo: 'sin los árboles' }])
  })

  test('un paréntesis o una comilla dentro de una cadena de la condición no lo despistan', () => {
    const fuente = "test.skip(!hay('a)b') || !hay(\"c\\\"d\"), 'sin el suelo de manzanas')\n"
    expect(saltosDelArchivo('x.spec.js', fuente)[0].motivo).toBe('sin el suelo de manzanas')
  })

  test('una comilla escapada dentro del mensaje queda en el mensaje', () => {
    const fuente = "test.skip(!hay, 'sin el \\'suelo\\' de manzanas')\n"
    expect(saltosDelArchivo('x.spec.js', fuente)[0].motivo).toBe("sin el 'suelo' de manzanas")
  })

  test('un salto sin mensaje se encuentra igual, con motivo nulo: también hay que declararlo', () => {
    expect(saltosDelArchivo('x.spec.js', 'test.skip()\n')).toEqual([{ archivo: 'x.spec.js', linea: 1, motivo: null }])
  })

  test('encuentra los dos saltos de un archivo, en orden', () => {
    const fuente = "test.skip(!a, 'uno')\ntest.skip(!b, 'dos')\n"
    expect(saltosDelArchivo('x.spec.js', fuente).map((s) => s.motivo)).toEqual(['uno', 'dos'])
  })

  // --- lo que tiene que dejar pasar ---

  test('no cuenta `test.describe.skip` ni `test.fixme`: no apagan una guardia por falta de dato', () => {
    expect(saltosDelArchivo('x.spec.js', "test.describe.skip('grupo', () => {})\ntest.fixme(!a, 'motivo')\n")).toEqual([])
  })

  test('no cuenta un `test.skip` comentado, ni de línea ni de bloque', () => {
    const fuente = "// test.skip(!a, 'viejo')\n/* test.skip(!b, 'viejo') */\nconst s = 1\n"
    expect(saltosDelArchivo('x.spec.js', fuente)).toEqual([])
  })

  test('no cuenta un `test.skip(` que aparece dentro de una cadena', () => {
    const fuente = "expect(texto).toContain(\"test.skip(!a, 'motivo')\")\n"
    expect(saltosDelArchivo('x.spec.js', fuente)).toEqual([])
  })

  test('no cuenta `pagina.skip(` ni `otroTest.skip(`', () => {
    expect(saltosDelArchivo('x.spec.js', "pagina.skip(1, 'a')\notroTest.skip(1, 'b')\n")).toEqual([])
  })
})

describe('desajustesDelInventario', () => {
  const inventario = [
    { archivo: 'tests/e2e/a.spec.js', motivo: 'El release aún no trae esto', familia: 'release' },
    { archivo: 'tests/e2e/b.spec.js', motivo: 'sin los árboles', familia: 'faltan-datos' },
  ]

  test('sin desajustes cuando lo encontrado es lo declarado', () => {
    const encontrados = [
      { archivo: 'tests/e2e/b.spec.js', linea: 3, motivo: 'sin los árboles' },
      { archivo: 'tests/e2e/a.spec.js', linea: 1, motivo: 'El release aún no trae esto' },
    ]
    expect(desajustesDelInventario(encontrados, inventario)).toEqual({ sinDeclarar: [], declaradosQueNoEstan: [] })
  })

  test('un salto nuevo sin declarar se señala con su archivo y su línea', () => {
    const encontrados = [...inventario.map((d, i) => ({ ...d, linea: i + 1 })),
      { archivo: 'tests/e2e/c.spec.js', linea: 9, motivo: 'Paquete anterior a 1958' }]
    const { sinDeclarar, declaradosQueNoEstan } = desajustesDelInventario(encontrados, inventario)
    expect(sinDeclarar).toEqual([{ archivo: 'tests/e2e/c.spec.js', linea: 9, motivo: 'Paquete anterior a 1958' }])
    expect(declaradosQueNoEstan).toEqual([])
  })

  test('reescribir el mensaje de un salto declarado da las dos cosas: lo nuevo sin declarar y lo viejo que ya no está', () => {
    const encontrados = [{ archivo: 'tests/e2e/a.spec.js', linea: 1, motivo: 'el paquete viejo no trae esto' },
      { archivo: 'tests/e2e/b.spec.js', linea: 3, motivo: 'sin los árboles' }]
    const { sinDeclarar, declaradosQueNoEstan } = desajustesDelInventario(encontrados, inventario)
    expect(sinDeclarar.map((s) => s.motivo)).toEqual(['el paquete viejo no trae esto'])
    expect(declaradosQueNoEstan.map((d) => d.motivo)).toEqual(['El release aún no trae esto'])
  })

  test('borrar o renombrar un archivo con guardia deja su declaración huérfana', () => {
    const encontrados = [{ archivo: 'tests/e2e/b.spec.js', linea: 3, motivo: 'sin los árboles' }]
    expect(desajustesDelInventario(encontrados, inventario).declaradosQueNoEstan)
      .toEqual([{ archivo: 'tests/e2e/a.spec.js', motivo: 'El release aún no trae esto', familia: 'release' }])
  })

  test('dos saltos con el mismo mensaje en el mismo archivo piden dos declaraciones', () => {
    const dos = [{ archivo: 'tests/e2e/b.spec.js', linea: 3, motivo: 'sin los árboles' },
      { archivo: 'tests/e2e/b.spec.js', linea: 7, motivo: 'sin los árboles' }]
    expect(desajustesDelInventario(dos, inventario).sinDeclarar).toEqual([{ archivo: 'tests/e2e/b.spec.js', linea: 7, motivo: 'sin los árboles' }])
  })
})

describe('guardiasQueNoPrueban', () => {
  const inventario = [
    { archivo: 'tests/e2e/a.spec.js', motivo: 'El release aún no trae esto', familia: 'release' },
    { archivo: 'tests/e2e/b.spec.js', motivo: 'sin los árboles', familia: 'faltan-datos' },
    { archivo: 'tests/e2e/c.spec.js', motivo: 'tarda minutos con los datos completos', familia: 'otra' },
  ]

  test('solo las que dependen del dato publicado, agrupadas por archivo', () => {
    expect(guardiasQueNoPrueban(inventario)).toEqual([
      { archivo: 'tests/e2e/a.spec.js', motivos: ['El release aún no trae esto'], familias: ['release'] },
      { archivo: 'tests/e2e/b.spec.js', motivos: ['sin los árboles'], familias: ['faltan-datos'] },
    ])
  })

  test('las que saltan por algo que no es el dato publicado quedan fuera', () => {
    expect(guardiasQueNoPrueban(inventario).some((g) => g.archivo.endsWith('c.spec.js'))).toBe(false)
  })

  test('cada familia declarada dice si depende del dato publicado', () => {
    for (const f of Object.keys(FAMILIAS)) expect(typeof FAMILIAS[f].dependeDelDato).toBe('boolean')
    expect(DEPENDEN_DE_LOS_DATOS).toContain('release')
    expect(DEPENDEN_DE_LOS_DATOS).not.toContain('otra')
  })

  test('el texto nombra los archivos y sus motivos, y dice que se apagan solas', () => {
    const texto = textoDeGuardias(guardiasQueNoPrueban(inventario))
    expect(texto).toContain('tests/e2e/a.spec.js')
    expect(texto).toContain('El release aún no trae esto')
    expect(texto).not.toContain('tests/e2e/c.spec.js')
  })
})

describe('el inventario contra los E2E de verdad', () => {
  const saltos = readdirSync(E2E).filter((n) => n.endsWith('.js') || n.endsWith('.mjs')).sort()
    .flatMap((n) => saltosDelArchivo(`tests/e2e/${n}`, readFileSync(path.join(E2E, n), 'utf8')))

  test('encuentra saltos de verdad: si el buscador se rompe, esto cae antes que todo lo demás', () => {
    expect(saltos.length).toBeGreaterThan(20)
    expect(saltos.some((s) => s.archivo === 'tests/e2e/manzanas-modernas.spec.js')).toBe(true)
  })

  test('cada `test.skip` de tests/e2e está declarado en el inventario, y cada declaración existe', () => {
    const { sinDeclarar, declaradosQueNoEstan } = desajustesDelInventario(saltos, INVENTARIO)
    expect({ sinDeclarar, declaradosQueNoEstan }).toEqual({ sinDeclarar: [], declaradosQueNoEstan: [] })
  })

  // el #489 agregó tres saltos al E2E de 1946 sin declararlos, y la guardia de arriba dejó a main en rojo
  test('los saltos del E2E de 1946 que espera el índice de planos (#489) están declarados, con su familia', () => {
    const delArchivo = (lista) => lista.filter((d) => d.archivo === 'tests/e2e/suelo-moderno-1946.spec.js')
    const { sinDeclarar } = desajustesDelInventario(delArchivo(saltos), delArchivo(INVENTARIO))
    expect(sinDeclarar).toEqual([])
    const familia = (motivo) => INVENTARIO.filter((d) => d.motivo === motivo).map((d) => d.familia)
    expect(familia('Paquete sin índice de planos de época')).toEqual(['release'])
    expect(familia('Paquete sin plano de 1946')).toEqual(['release'])
    expect(familia('1946 todavía no usa el modelo completo')).toEqual(['otra', 'otra'])
  })

  test('las guardias de las manzanas por época están declaradas como `release`: son las del #442', () => {
    const porArchivo = (a) => INVENTARIO.filter((d) => d.archivo === a).map((d) => d.familia)
    expect(porArchivo('tests/e2e/manzanas-1843.spec.js')).toEqual(['release'])
    expect(porArchivo('tests/e2e/manzanas-1889.spec.js')).toEqual(['release'])
    expect(porArchivo('tests/e2e/manzanas-modernas.spec.js')).toEqual(['release', 'release'])
  })

  test('toda declaración lleva una familia conocida', () => {
    for (const d of INVENTARIO) expect(Object.keys(FAMILIAS)).toContain(d.familia)
  })
})

describe('el aviso de datos viejos dice qué guardias quedan ciegas (#473)', () => {
  const guardias = [{ archivo: 'tests/e2e/manzanas-1843.spec.js', motivos: ['El release aún no incluye X'], familias: ['release'] }]

  test('con cambios del pipeline, el aviso nombra las guardias y dice que se apagan solas', () => {
    const aviso = avisoDeDatos({ etiqueta: 'datos-2026-11-20-361aa0d', cambios: ['tools/geo/vectorizar.py'], guardias })
    expect(aviso.guardias).toEqual(guardias)
    expect(aviso.texto).toMatch(/se apagan solas/)
    expect(aviso.texto).toContain('1 guardia')
  })

  test('sin guardias que avisar, el aviso queda como estaba', () => {
    const aviso = avisoDeDatos({ etiqueta: 'datos-x', cambios: ['tools/geo/vectorizar.py'] })
    expect(aviso.guardias).toEqual([])
    expect(aviso.texto).not.toMatch(/se apagan solas/)
  })

  test('sin cambios no hay aviso, aunque haya guardias ciegas', () => {
    expect(avisoDeDatos({ etiqueta: 'datos-x', cambios: [], guardias })).toBeNull()
  })
})
