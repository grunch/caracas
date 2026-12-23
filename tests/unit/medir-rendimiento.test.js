import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import * as lib from '../../tools/rendimiento/rendimiento-lib.mjs'

const GUION = readFileSync(new URL('../../tests/e2e/medir-rendimiento.mjs', import.meta.url), 'utf8')

describe('la medición de rendimiento sin GPU (#492)', () => {
  it('cada navegación del guion declara qué espera (waitUntil) y cuánto (timeout)', () => {
    // Arrange: las llamadas a page.goto del guion, con sus opciones hasta el paréntesis de cierre.
    const navegaciones = [...GUION.matchAll(/\.goto\(([^\n]*)\)/g)].map((m) => m[1])

    // Act
    const sinEspera = navegaciones.filter((n) => !n.includes('waitUntil'))
    const sinTope = navegaciones.filter((n) => !n.includes('timeout'))

    // Assert: con las opciones por omisión (`load`, 30 s) la segunda visita se agota sin GPU: la página
    // anterior, ocupada con SwiftShader, tarda ~10 s en soltar con la máquina quieta.
    expect(navegaciones.length).toBeGreaterThan(1)
    expect(sinEspera).toEqual([])
    expect(sinTope).toEqual([])
  })

  it('todas las esperas del guion pasan por un solo ayudante que dice qué condición no llegó', () => {
    // Arrange / Act: las esperas que el guion le pide a Playwright. Repartidas, cada una se agota con un
    // TimeoutError pelado; juntas en un ayudante, el mensaje puede decir qué faltaba.
    const esperas = [...GUION.matchAll(/waitForFunction\(/g)]

    // Assert
    expect(esperas).toHaveLength(1)
    expect(GUION.includes('mensajeDeEspera('), 'el guion no dice qué condición no llegó').toBe(true)
  })

  it('mensajeDeEspera nombra las condiciones que no llegaron y las que sí', () => {
    // Arrange
    const estado = { 'window.lab.ready': true, 'los árboles': false, 'las casas': false }

    // Act
    const mensaje = lib.mensajeDeEspera({ que: 'la segunda visita', ms: 300_000, url: 'http://localhost:4173/?sinintro', estado })

    // Assert
    expect(mensaje).toContain('la segunda visita')
    expect(mensaje).toContain('300 s')
    expect(mensaje).toContain('http://localhost:4173/?sinintro')
    expect(mensaje).toMatch(/Falta[^\n]*los árboles/)
    expect(mensaje).toMatch(/Falta[^\n]*las casas/)
    expect(mensaje).toMatch(/Ya estaba[^\n]*window\.lab\.ready/)
    // lo que ya llegó no se cuenta como lo que falta
    expect(mensaje.split('\n').find((l) => l.startsWith('Falta'))).not.toContain('window.lab.ready')
  })

  it('mensajeDeEspera dice que no pudo leer el estado cuando la página no responde', () => {
    // Arrange / Act
    const mensaje = lib.mensajeDeEspera({ que: 'el arranque', ms: 30_000, url: 'http://localhost:4173/', estado: null, causa: 'Target closed' })

    // Assert
    expect(mensaje).toContain('el arranque')
    expect(mensaje).toContain('no se pudo leer el estado')
    expect(mensaje).toContain('Target closed')
  })

  it('mensajeDeEspera avisa cuando todas las condiciones llegaron justo al agotarse la espera', () => {
    // Arrange / Act
    const mensaje = lib.mensajeDeEspera({ que: 'la segunda visita', ms: 1000, url: 'http://x/', estado: { 'window.lab.ready': true } })

    // Assert
    expect(mensaje).toMatch(/Falta[^\n]*nada/)
    expect(mensaje).toMatch(/Ya estaba[^\n]*window\.lab\.ready/)
  })

  it('funcionesDeEspera dice, por nombre, qué condición se cumple y si se cumplen todas', () => {
    // Arrange
    const condiciones = { 'el número': (n) => n > 2, 'siempre': () => true, 'nunca': () => 0 }

    // Act
    const { leer, todas } = lib.funcionesDeEspera(condiciones)

    // Assert
    expect(leer(3)).toEqual({ 'el número': true, siempre: true, nunca: false })
    expect(leer(1)).toEqual({ 'el número': false, siempre: true, nunca: false })
    expect(todas(3)).toBe(false)
    expect(lib.funcionesDeEspera({ 'el número': (n) => n > 2 }).todas(3)).toBe(true)
  })

  it('funcionesDeEspera da funciones que se pueden rearmar desde su texto, como hace Playwright en la página', () => {
    // Arrange: Playwright manda a la página el texto de la función, no la función; un texto suelto lo evalúa
    // como expresión, y `(arg) => …` vale una función (verdadera): la espera terminaba al instante.
    const { leer, todas } = lib.funcionesDeEspera({ 'el número': (n) => n > 2 })

    // Act
    const rearmar = (f) => new Function(`return (${f.toString()})`)()

    // Assert
    expect(typeof leer).toBe('function')
    expect(rearmar(leer)(1)).toEqual({ 'el número': false })
    expect(rearmar(todas)(1)).toBe(false)
    expect(rearmar(todas)(3)).toBe(true)
  })

  it('funcionesDeEspera cuenta como no cumplida la condición que tira un error (la página a medio armar)', () => {
    // Arrange: lo que pasa cuando window.lab todavía no existe y la condición lee una propiedad suya.
    const condiciones = { 'la escena': () => undefined.scene, 'el arranque': () => true }

    // Act
    const { leer, todas } = lib.funcionesDeEspera(condiciones)

    // Assert
    expect(leer(null)).toEqual({ 'la escena': false, 'el arranque': true })
    expect(todas(null)).toBe(false)
  })

  it('funcionesDeEspera no se deja romper por un nombre con comillas', () => {
    // Arrange / Act
    const { leer } = lib.funcionesDeEspera({ 'la "ola" y \'la\' época': () => true })

    // Assert
    expect(leer()).toEqual({ 'la "ola" y \'la\' época': true })
  })

  it('el guion no le pasa un texto a waitForFunction (lo evaluaría como expresión y no esperaría nada)', () => {
    // Arrange / Act
    const primeros = [...GUION.matchAll(/waitForFunction\(\s*(\S)/g)].map((m) => m[1])

    // Assert
    expect(primeros.filter((c) => ['`', "'", '"'].includes(c))).toEqual([])
  })
  // si la espera se agotó porque el hilo de la página está trabado, leer su estado también se trabaría: la
  // lectura del diagnóstico tiene su propio plazo y, si se agota, el guion igual informa y termina (Codex, #497)
  it('conPlazo rechaza con un mensaje propio si la promesa no termina a tiempo', async () => {
    // Arrange: una lectura que nunca vuelve, como la de una página con el hilo principal trabado.
    const nunca = new Promise(() => {})

    // Act / Assert
    await expect(lib.conPlazo(nunca, 20, 'leer el estado')).rejects.toThrow('leer el estado no terminó en 20 ms')
  })

  it('conPlazo devuelve el valor si la promesa termina a tiempo', async () => {
    // Arrange / Act / Assert
    await expect(lib.conPlazo(Promise.resolve({ ciudad: true }), 1000, 'leer')).resolves.toEqual({ ciudad: true })
  })

  it('el guion lee el estado del diagnóstico con plazo, no con un evaluate sin tope', () => {
    // Arrange / Act
    const sinPlazo = [...GUION.matchAll(/^(.*)pagina\.evaluate\(leer\b.*$/gm)].filter((m) => !m[0].includes('conPlazo('))

    // Assert
    expect(GUION).toMatch(/pagina\.evaluate\(leer\b/)
    expect(sinPlazo.map((m) => m[0])).toEqual([])
  })
})

describe('--movil en el guion (#422, D1)', () => {
  // las líneas del guion, sin comentarios: una guardia que leyera un comentario pasaría con el código roto
  const codigo = GUION.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
  const posicion = (patron) => codigo.search(patron)

  it('el contexto sale de opcionesDeContexto y la ventana informada de ventanaDe, sin 1280 × 800 a mano', () => {
    expect(codigo).toMatch(/newContext\(\s*opcionesDeContexto\(\s*MOVIL\s*\)\s*\)/)
    expect(codigo).toMatch(/ventana:\s*ventanaDe\(\s*MOVIL\s*\)/)
    expect(codigo).not.toMatch(/1280/)
  })

  it('frena la CPU y la red con el perfil antes de abrir la página', () => {
    // Arrange / Act
    const cpu = posicion(/Emulation\.setCPUThrottlingRate',\s*\{\s*rate:\s*PERFIL_MOVIL\.cpu/)
    const red = posicion(/Network\.emulateNetworkConditions',\s*condicionesDeRed\(\s*PERFIL_MOVIL\.red\s*\)/)
    const primeraVisita = posicion(/pagina\.goto\(/)

    // Assert
    expect(cpu).toBeGreaterThan(-1)
    expect(red).toBeGreaterThan(-1)
    expect(cpu).toBeLessThan(primeraVisita)
    expect(red).toBeLessThan(primeraVisita)
  })

  it('el guion distingue los literales que la guardia debe pillar de los que deja pasar', () => {
    // el filtro de la guardia de arriba, probado con casos literales: un comentario no cuenta, el código sí
    const limpiar = (texto) => texto.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
    expect(limpiar('// const v = [1280, 800]\nconst x = 1')).not.toMatch(/1280/)
    expect(limpiar('  const v = [1280, 800] // ventana')).toMatch(/1280/)
  })

  it('con --movil no compara con el presupuesto de escritorio, y la medición lo dice', () => {
    expect(codigo).toMatch(/movil:\s*MOVIL/)
    expect(codigo).toMatch(/MOVIL\s*\?\s*\[\]\s*:\s*compararConPresupuesto\(/)
  })

  it('informa la VRAM estimada con estimarVram', () => {
    const inventario = readFileSync(new URL('../../tests/e2e/inventario-vram.mjs', import.meta.url), 'utf8')
    expect(codigo).toMatch(/const vram = await inventarioVram\(pagina\)/)
    expect(inventario).toMatch(/\.\.\.estimarVram\(/)
    expect(codigo).toMatch(/vram[,\s}]/)
  })
})

it('el paseo de La Torre omite la bienvenida y sólo añade datos a petición', () => {
  expect(GUION).toContain("conTorre || bandera('--sin-entrada') ? null")
  expect(GUION).toContain('if (recorridoTorre) medicion.recorridoTorre = recorridoTorre')
})

it('respeta las vistas externas y excluye la lectura de cámaras del tiempo de arranque', () => {
  expect(GUION.indexOf("import('./torre-vistas.json'")).toBeLessThan(GUION.indexOf('const t0 ='))
  expect(GUION.indexOf('Object.assign(VISTAS, vistasTorre)')).toBeLessThan(GUION.indexOf('Object.assign(VISTAS,JSON.parse'))
})

it('espera las hojas del plano incluso si una termina y desencadena otra', async () => {
  const { EventEmitter } = await import('node:events')
  const { vigilarPlano } = await import('../e2e/torre-recorrido.mjs')
  const pagina = new EventEmitter()
  const esperarPlano = vigilarPlano(pagina)
  const hoja = { url: () => 'https://ejemplo.test/plano/f/2-3.webp' }
  const otra = { url: () => 'https://ejemplo.test/plano/1946/chico.webp' }
  pagina.emit('request', hoja)
  pagina.emit('request', { url: () => 'https://ejemplo.test/datos/ciudad.pak' })
  let pasos = 0
  pagina.waitForTimeout = async () => {
    if (++pasos === 1) {
      pagina.emit('requestfinished', hoja)
      pagina.emit('request', otra)
    } else if (pasos === 2) pagina.emit('requestfinished', otra)
    if (pasos > 4) throw Error('Espera sin fin')
  }
  await esperarPlano(5000)
  expect(pasos).toBeGreaterThanOrEqual(3)
  expect(pagina.listenerCount('request')).toBe(0)
})
