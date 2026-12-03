/**
 * La guardia del plan (#475): avisar cuando `specs/07-plan-de-implementacion.md` y el estado real de los PR no
 * coinciden, y que ningún código de tarea esté repetido (#476).
 *
 * Lo frágil aquí tampoco es la comparación: es el LECTOR de filas. Si no reconoce una forma de tabla, o toma por
 * PR un número que es un issue, la fila queda sin comprobar y la guardia pasa callada. Por eso se prueba con
 * filas literales —las dos formas de tabla y las tres trampas medidas en el #446— antes de mirar el plan real.
 */
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { filasDelPlan, idsRepetidos, desajustesDelPlan, informeDelPlan, accionDelIssue, hayQueAvisar, PARAGUAS } from '../../tools/plan-al-dia-lib.mjs'

const PLAN = path.resolve(import.meta.dirname, '../../specs/07-plan-de-implementacion.md')

const CUATRO = [
  '| ID | Tarea | PR | Estado |',
  '|---|---|---|---|',
  '| T06 | `AGENTS.md`: límite de 3000 líneas | #1 | ✅ |',
  '| T03 | Visor base | — (commit inicial) | ✅ |',
].join('\n')

const CINCO = [
  '| ID | Tarea | Depende de | Listo cuando | Estado |',
  '|---|---|---|---|---|',
  '| T10 | **CI en GitHub Actions** | — | cada PR muestra checks | ✅ #5 |',
  '| T76.A2 | Campos WebP | T76 | igualdad de canales | 🔄 [PR #470](https://github.com/grunch/caracas/pull/470), pruebas hechas |',
].join('\n')

describe('filasDelPlan: el lector de las dos formas de tabla', () => {
  test('lee la tabla de cuatro columnas, con el PR en su propia columna', () => {
    expect(filasDelPlan(CUATRO).map((f) => ({ id: f.id, glifo: f.glifo, numeros: f.numeros }))).toEqual([
      { id: 'T06', glifo: '✅', numeros: [1] },
      { id: 'T03', glifo: '✅', numeros: [] },
    ])
  })

  test('lee la tabla de cinco columnas, con el número dentro de la celda de estado', () => {
    expect(filasDelPlan(CINCO).map((f) => ({ id: f.id, glifo: f.glifo, numeros: f.numeros }))).toEqual([
      { id: 'T10', glifo: '✅', numeros: [5] },
      { id: 'T76.A2', glifo: '🔄', numeros: [470] },
    ])
  })

  test('el estado es siempre la última celda, sea la tabla de cuatro o de cinco', () => {
    const filas = filasDelPlan(`${CUATRO}\n\n## Fase\n\n${CINCO}`)
    expect(filas.length).toBe(4)
    expect(filas.map((f) => f.glifo)).toEqual(['✅', '✅', '✅', '🔄'])
  })

  test('no toma por fila el encabezado ni la línea de guiones ni la prosa entre tablas', () => {
    expect(filasDelPlan('texto\n\n| ID | Tarea | PR | Estado |\n|---|---|---|---|\n| T01 | x | #2 | ✅ |\n\nmás texto')
      .map((f) => f.id)).toEqual(['T01'])
  })

  test('una tabla sin encabezado de ID no es del plan y se deja fuera', () => {
    expect(filasDelPlan('| Archivo | Contenido |\n|---|---|\n| 01-producto.md | UX |')).toEqual([])
  })

  test('el número de línea es el del archivo, para poder señalar la fila', () => {
    expect(filasDelPlan(CUATRO)[0].linea).toBe(3)
  })

  test('junta los números de la columna de PR y de la celda de estado, en ese orden', () => {
    const fila = filasDelPlan('| ID | Tarea | PR | Estado |\n|---|---|---|---|\n| T1 | x | #10 | ✅ también #11 |')[0]
    expect(fila.numeros).toEqual([10, 11])
  })

  test('no mira los números de las columnas del medio: ahí se citan issues de otras tareas', () => {
    const fila = filasDelPlan(['| ID | Tarea | Depende de | Listo cuando | Estado |', '|---|---|---|---|---|',
      '| T82.X | Tarea (#245) | T82 | lo que pide el #246 | ✅ [PR #423](x) |'].join('\n'))[0]
    expect(fila.numeros).toEqual([423])
  })

  test('dice si la celda de estado dice tener un PR, aunque no lo enlace', () => {
    const filas = filasDelPlan(['| ID | Tarea | Depende de | Listo cuando | Estado |', '|---|---|---|---|---|',
      '| T1 | x | — | y | 🔄 PR abierto |', '| T2 | x | — | y | 🔄 la auditoría sigue en curso |'].join('\n'))
    expect(filas.map((f) => f.mencionaPr)).toEqual([true, false])
  })

  test('una celda de estado sin glifo conocido deja la fila sin estado', () => {
    expect(filasDelPlan('| ID | Tarea | PR | Estado |\n|---|---|---|---|\n| T1 | x | #2 | hecho |')[0].glifo).toBeNull()
  })
})

describe('idsRepetidos (#476)', () => {
  test('un código que nombra dos tareas sale con sus dos líneas', () => {
    const md = ['| ID | Tarea | PR | Estado |', '|---|---|---|---|', '| T82.CM | Circo | #284 | ✅ |',
      '| T82.NC | Nuevo Circo | #283 | ✅ |', '| T82.CM | Calles de 1936 | #423 | ✅ |'].join('\n')
    expect(idsRepetidos(filasDelPlan(md))).toEqual([{ id: 'T82.CM', lineas: [3, 5] }])
  })

  test('sin repetidos, lista vacía', () => {
    expect(idsRepetidos(filasDelPlan(CINCO))).toEqual([])
  })

  test('tres filas con el mismo código salen una vez con sus tres líneas', () => {
    const md = ['| ID | Tarea | PR | Estado |', '|---|---|---|---|', '| T1 | a | #1 | ✅ |', '| T1 | b | #2 | ✅ |',
      '| T1 | c | #3 | ✅ |'].join('\n')
    expect(idsRepetidos(filasDelPlan(md))).toEqual([{ id: 'T1', lineas: [3, 4, 5] }])
  })
})

describe('desajustesDelPlan', () => {
  const PRS = { 1: 'MERGED', 5: 'MERGED', 10: 'OPEN', 20: 'CLOSED', 106: 'MERGED', 104: 'CLOSED' }
  const filas = (...celdas) => filasDelPlan(['| ID | Tarea | Depende de | Listo cuando | Estado |', '|---|---|---|---|---|',
    ...celdas.map((c, i) => `| T${i + 1} | x | — | y | ${c} |`)].join('\n'))

  test('fusionada con su PR fusionado: nada que decir', () => {
    expect(desajustesDelPlan(filas('✅ [PR #1](x)'), PRS)).toEqual({ desajustes: [], avisos: [], excluidas: [] })
  })

  test('en curso con su PR ya fusionado: el desajuste que crece doce filas por día', () => {
    const { desajustes } = desajustesDelPlan(filas('🔄 [PR #1](x), pruebas hechas'), PRS)
    expect(desajustes.map((d) => ({ id: d.id, pr: d.pr, porque: d.porque }))).toEqual([
      { id: 'T1', pr: 1, porque: 'dice «en curso» y su PR #1 ya está fusionado' },
    ])
  })

  test('pendiente con su PR ya fusionado también es desajuste', () => {
    expect(desajustesDelPlan(filas('⏳ [PR #5](x)'), PRS).desajustes[0].porque).toBe('dice «pendiente» y su PR #5 ya está fusionado')
  })

  test('fusionada con su PR todavía abierto es desajuste al revés', () => {
    expect(desajustesDelPlan(filas('✅ [PR #10](x)'), PRS).desajustes[0].porque).toBe('dice «fusionada» y su PR #10 sigue abierto')
  })

  test('un PR cerrado sin fusionar AVISA, no falla: puede estar sustituido a propósito', () => {
    const { desajustes, avisos } = desajustesDelPlan(filas('✅ [PR #106](x) (sustituye #104)', '🔄 [PR #20](x)'), PRS)
    expect(desajustes).toEqual([])
    expect(avisos.map((a) => a.porque)).toEqual(['dice «en curso» y su PR #20 se cerró sin fusionar; ¿lo sustituyó otro?'])
  })

  test('un número que no es PR (un issue citado en la nota) no se toma por PR', () => {
    const { desajustes, avisos } = desajustesDelPlan(filas('⏳ lo que haría falta está en el #395'), PRS)
    expect({ desajustes, avisos }).toEqual({ desajustes: [], avisos: [] })
  })

  test('si el primer número es un issue y el segundo un PR, vale el PR', () => {
    expect(desajustesDelPlan(filas('🔄 sale del #395; [PR #1](x)'), PRS).desajustes[0].pr).toBe(1)
  })

  // una tarea puede ir en varios PR: lo que decide es si queda alguno abierto, no cuál se citó primero. Caso
  // real: la fila T76.A2 cita el #470 (fusionado y publicado) y después el #484, que sigue abierto
  test('en curso con un PR fusionado y otro abierto no es desajuste: queda trabajo en vuelo', () => {
    expect(desajustesDelPlan(filas('🔄 [PR #1](x) fusionado y publicado; la variante reducida en [PR #10](x)'), PRS))
      .toEqual({ desajustes: [], avisos: [], excluidas: [] })
  })

  test('en curso con todos sus PR fusionados sí es desajuste, y los nombra a los dos', () => {
    expect(desajustesDelPlan(filas('🔄 [PR #1](x) y [PR #5](x)'), PRS).desajustes[0].porque)
      .toBe('dice «en curso» y sus PR #1, #5 ya están fusionados')
  })

  test('fusionada con un PR abierto y otro ya fusionado dice la verdad', () => {
    expect(desajustesDelPlan(filas('✅ [PR #1](x); sigue en [PR #10](x)'), PRS).desajustes).toEqual([])
  })

  test('una tarea paraguas en curso sin PR citado no se reprocha', () => {
    expect(desajustesDelPlan(filas('🔄 la auditoría sigue en curso'), PRS)).toEqual({ desajustes: [], avisos: [], excluidas: [] })
  })

  test('una fila declarada paraguas no se compara, aunque cite un PR fusionado', () => {
    const md = ['| ID | Tarea | Depende de | Listo cuando | Estado |', '|---|---|---|---|---|',
      '| T82 | paraguas | T81 | R1–R12 | 🔄 Spec y workflows (T82.0 #1) |'].join('\n')
    const { desajustes, excluidas } = desajustesDelPlan(filasDelPlan(md), PRS)
    expect(desajustes).toEqual([])
    expect(excluidas.map((e) => e.id)).toEqual(['T82'])
  })

  test('la misma fila, con otro código, sí se compara: la exclusión es por ID declarado, no por redacción', () => {
    const md = ['| ID | Tarea | Depende de | Listo cuando | Estado |', '|---|---|---|---|---|',
      '| T99 | paraguas | T81 | R1–R12 | 🔄 Spec y workflows (T99.0 #1) |'].join('\n')
    expect(desajustesDelPlan(filasDelPlan(md), PRS).desajustes[0].porque).toBe('dice «en curso» y su PR #1 ya está fusionado')
  })

  test('el informe dice cuáles no comparó, para que la exclusión no se olvide', () => {
    const texto = informeDelPlan({ desajustes: [], avisos: [], repetidos: [], excluidas: [{ id: 'T82', porque: 'paraguas' }] })
    expect(texto).toContain('T82')
    expect(texto).toMatch(/[Ss]in comparar/)
  })

  test('pero si dice tener un PR y no lo enlaza, avisa', () => {
    expect(desajustesDelPlan(filas('🔄 PR abierto'), PRS).avisos[0].porque)
      .toBe('dice tener un PR y no se puede identificar ninguno en la celda')
  })

  test('una fila sin estado reconocido avisa en vez de quedar sin comprobar', () => {
    expect(desajustesDelPlan(filas('hecho hace tiempo'), PRS).avisos[0].porque).toBe('no tiene ningún estado reconocido (✅ 🔄 ⏳ ⛔)')
  })

  test('pendiente con su PR abierto avisa; en curso con su PR abierto está bien', () => {
    const { desajustes, avisos } = desajustesDelPlan(filas('⏳ [PR #10](x)', '🔄 [PR #10](x)'), PRS)
    expect(desajustes).toEqual([])
    expect(avisos.map((a) => a.id)).toEqual(['T1'])
  })

  test('un número citado que no existe en el repo avisa en vez de pasar como válido', () => {
    expect(desajustesDelPlan(filas('✅ [PR #9999](x)'), PRS).avisos[0].porque)
      .toBe('cita el #9999, que no es ningún PR de este repo')
  })

  // la columna PR es una afirmación de PR por su encabezado: un número suelto ahí también tiene que existir
  test('un número suelto en la columna PR que no existe en el repo avisa', () => {
    const cuatro = filasDelPlan(['| ID | Tarea | PR | Estado |', '|---|---|---|---|', '| T1 | x | #9999 | ✅ |'].join('\n'))
    expect(desajustesDelPlan(cuatro, PRS).avisos.map((a) => a.porque)).toEqual(['cita el #9999, que no es ningún PR de este repo'])
  })

  test('un guion en la columna PR no se toma por un PR', () => {
    const cuatro = filasDelPlan(['| ID | Tarea | PR | Estado |', '|---|---|---|---|', '| T1 | x | — | 🔄 |'].join('\n'))
    expect(desajustesDelPlan(cuatro, PRS)).toEqual({ desajustes: [], avisos: [], excluidas: [] })
  })

  // un PR citado de forma explícita que no existe no se esconde detrás de otro que sí existe
  test('un PR explícito inexistente avisa aunque la fila cite otro PR que sí existe', () => {
    const { desajustes, avisos } = desajustesDelPlan(filas('✅ [PR #1](x); también [PR #9999](x)'), PRS)
    expect(desajustes).toEqual([])
    expect(avisos.map((a) => a.porque)).toEqual(['cita el #9999, que no es ningún PR de este repo'])
  })

  // un PR citado solo por su enlace también cuenta para decidir si queda alguno abierto
  test('un PR abierto citado solo por enlace mantiene en curso una fila con otro PR ya fusionado', () => {
    const { desajustes, avisos } = desajustesDelPlan(filas('🔄 [PR #1](x); https://github.com/grunch/caracas/pull/10'), PRS)
    expect(desajustes).toEqual([])
    expect(avisos).toEqual([])
  })

  test('un número de issue en una nota, sin decir PR, sigue sin avisar junto a un PR válido', () => {
    expect(desajustesDelPlan(filas('✅ [PR #1](x), cierra el #9999'), PRS)).toEqual({ desajustes: [], avisos: [], excluidas: [] })
  })

  // si la lista de PR llega vacía (un `gh` sin permisos, una respuesta rara), comparar daría «el plan está al
  // día»: una guardia no puede decir que todo está bien porque se quedó sin con qué comparar
  test('con la lista de PR vacía falla en vez de decir que el plan está al día', () => {
    expect(() => desajustesDelPlan(filas('🔄 [PR #1](x)'), {})).toThrow(/vacía/)
  })

  test('el informe nombra cada fila con su línea y su porqué, y dice que solo avisa', () => {
    const resultado = desajustesDelPlan(filas('🔄 [PR #1](x)'), PRS)
    const texto = informeDelPlan({ ...resultado, repetidos: [] })
    expect(texto).toContain('T1')
    expect(texto).toContain('su PR #1 ya está fusionado')
    expect(texto).toMatch(/avisa/i)
  })

  test('el informe sin nada que decir lo dice', () => {
    expect(informeDelPlan({ desajustes: [], avisos: [], repetidos: [] })).toMatch(/al día/i)
  })
})

describe('hayQueAvisar: un solo criterio para el informe, el aviso del CI y el issue', () => {
  test('cualquiera de las tres listas con algo es algo que avisar', () => {
    expect(hayQueAvisar({ desajustes: [{}], avisos: [], repetidos: [] })).toBe(true)
    expect(hayQueAvisar({ desajustes: [], avisos: [{}], repetidos: [] })).toBe(true)
    expect(hayQueAvisar({ desajustes: [], avisos: [], repetidos: [{}] })).toBe(true)
  })

  test('las tres vacías es el plan al día', () => {
    expect(hayQueAvisar({ desajustes: [], avisos: [], repetidos: [] })).toBe(false)
  })

  // lo encontró Codex en el #483: el criterio estaba escrito dos veces y no decían lo mismo, así que una fila
  // que no se puede comprobar aparecía en el informe pero cerraba el issue con «el plan volvió a coincidir»
  test('con solo avisos, el informe no dice «al día» y el issue no se cierra', () => {
    const solo = { desajustes: [], avisos: [{ id: 'T1', linea: 3, porque: 'su PR se cerró sin fusionar' }], repetidos: [] }
    expect(informeDelPlan(solo)).not.toMatch(/al día/)
    expect(accionDelIssue({ hayIssue: true, hayQueAvisar: hayQueAvisar(solo) })).toBe('actualizar')
    expect(accionDelIssue({ hayIssue: false, hayQueAvisar: hayQueAvisar(solo) })).toBe('crear')
  })
})

describe('accionDelIssue', () => {
  test('con desfase y sin issue abierto, se crea', () => {
    expect(accionDelIssue({ hayIssue: false, hayQueAvisar: true })).toBe('crear')
  })

  test('con desfase y con issue abierto, se actualiza', () => {
    expect(accionDelIssue({ hayIssue: true, hayQueAvisar: true })).toBe('actualizar')
  })

  // lo encontró Codex en el #483: sin este caso, arreglar las filas dejaba el issue abierto señalando
  // para siempre filas ya corregidas, porque una corrida limpia no lo tocaba
  test('sin desfase y con issue abierto, se actualiza con el informe limpio y se cierra', () => {
    expect(accionDelIssue({ hayIssue: true, hayQueAvisar: false })).toBe('cerrar')
  })

  test('sin desfase y sin issue, no se abre ninguno', () => {
    expect(accionDelIssue({ hayIssue: false, hayQueAvisar: false })).toBe('nada')
  })
})

describe('hallazgos de CodeRabbit sobre el lector (#483)', () => {
  const fila5 = (estado) => `| ID | Tarea | Depende de | Listo cuando | Estado |\n|---|---|---|---|---|\n| T1 | x | — | y | ${estado} |`
  const fila4 = (pr, estado) => `| ID | Tarea | PR | Estado |\n|---|---|---|---|\n| T1 | x | ${pr} | ${estado} |`

  test('un enlace a un PR de otro repo no se resuelve contra los PR de este', () => {
    const filas = filasDelPlan(fila5('🔄 [PR #1](x); https://github.com/otro/proyecto/pull/10'))
    expect(filas[0].numeros).toEqual([1])
    expect(filas[0].explicitos).toEqual([1])
    const { desajustes } = desajustesDelPlan(filas, { 1: 'MERGED', 10: 'OPEN' })
    expect(desajustes.map((d) => d.pr)).toEqual([1])
  })

  test('un enlace Markdown a un PR de otro repo se quita entero, etiqueta incluida (Codex)', () => {
    const filas = filasDelPlan(fila5('✅ [PR #10](https://github.com/otro/proyecto/pull/10)'))
    expect(filas[0]).toMatchObject({ numeros: [], explicitos: [], mencionaPr: false })
    expect(desajustesDelPlan(filas, { 10: 'OPEN' })).toMatchObject({ desajustes: [], avisos: [] })
  })

  test('el estado es el primer glifo de la celda, no uno de las notas (CodeRabbit)', () => {
    const filas = filasDelPlan(fila5('🔄 [PR #1](x) ✅; [PR #10](x)'))
    expect(filas[0]).toMatchObject({ glifo: '🔄', estado: 'en curso' })
    expect(desajustesDelPlan(filas, { 1: 'MERGED', 10: 'MERGED' }).desajustes.map((d) => d.id)).toEqual(['T1'])
    expect(filasDelPlan(fila5('✅ #5; luego 🔄 otra cosa'))[0].glifo).toBe('✅')
  })

  test('un enlace a un PR de este repo sigue contando, con o sin dominio', () => {
    expect(filasDelPlan(fila5('✅ https://github.com/grunch/caracas/pull/7'))[0].explicitos).toEqual([7])
    expect(filasDelPlan(fila5('✅ [PR](../pull/8)'))[0].explicitos).toEqual([8])
  })

  test('solo un enlace a otro repo no dice que la fila tenga un PR de este', () => {
    const filas = filasDelPlan(fila5('✅ ver https://github.com/otro/proyecto/pull/10'))
    expect(filas[0].mencionaPr).toBe(false)
    expect(desajustesDelPlan(filas, { 1: 'MERGED' }).avisos).toEqual([])
  })

  test('un enlace en la columna PR también es el PR de la fila', () => {
    const filas = filasDelPlan(fila4('https://github.com/grunch/caracas/pull/10', '✅'))
    expect(filas[0].numeros).toEqual([10])
    const { desajustes } = desajustesDelPlan(filas, { 10: 'OPEN' })
    expect(desajustes.map((d) => d.pr)).toEqual([10])
  })

  test('la columna PR con «—» sigue exenta', () => {
    const filas = filasDelPlan(fila4('— (commit inicial)', '✅'))
    expect(desajustesDelPlan(filas, { 1: 'MERGED' })).toMatchObject({ desajustes: [], avisos: [] })
  })

  test('«✅ #9999» que no es ningún PR avisa: el número pegado al estado es el PR de la fila', () => {
    const filas = filasDelPlan(fila5('✅ #9999'))
    expect(filas[0].explicitos).toEqual([9999])
    expect(desajustesDelPlan(filas, { 1: 'MERGED' }).avisos.map((a) => a.porque)).toEqual(['cita el #9999, que no es ningún PR de este repo'])
  })

  test('«✅ #5, #6» toma los dos como PR de la fila', () => {
    expect(filasDelPlan(fila5('✅ #5, #6'))[0].explicitos).toEqual([5, 6])
  })

  test('una nota de issue en la celda de estado no se toma por PR', () => {
    const filas = filasDelPlan(fila5('✅ #1; cierra el #9999'))
    expect(filas[0].explicitos).toEqual([1])
    expect(desajustesDelPlan(filas, { 1: 'MERGED' })).toMatchObject({ desajustes: [], avisos: [] })
  })
})

describe('el plan de verdad', () => {
  const md = readFileSync(PLAN, 'utf8')
  const filas = filasDelPlan(md)

  test('lee todas las filas del plan: si el lector se rompe, esto cae antes que todo lo demás', () => {
    expect(filas.length).toBeGreaterThan(150)
    expect(filas.filter((f) => f.glifo === null)).toEqual([])
  })

  // el lector descarta la fila cuyo número de celdas no cuadra con su encabezado: eso no puede pasar callado,
  // porque una fila descartada queda sin comprobar y la guardia pasa igual
  test('no se le escapa ninguna fila: lee tantas como líneas que empiezan por «| T»', () => {
    const enElArchivo = md.split('\n').filter((l) => /^\| T/.test(l)).length
    expect(filas.length).toBe(enElArchivo)
  })

  test('ningún código de tarea está repetido (#476)', () => {
    expect(idsRepetidos(filas)).toEqual([])
  })

  test('cada fila tiene un ID que empieza por T', () => {
    for (const f of filas) expect(f.id).toMatch(/^T\d/)
  })

  test('cada fila declarada paraguas sigue existiendo: una exclusión no sobrevive a un renombre', () => {
    const ids = new Set(filas.map((f) => f.id))
    for (const id of Object.keys(PARAGUAS)) expect(ids).toContain(id)
  })
})
