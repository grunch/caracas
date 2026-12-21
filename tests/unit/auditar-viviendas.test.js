/**
 * La auditoría de las viviendas por época y zona (T82.G00.2, #821): cómo se cuentan los registros de techo en pie,
 * qué se lee de cada uno (estilo, pisos, vuelo, cubierta, patio, paleta) y en qué etapa cambia o se vuelve uniforme
 * cada dato. Todo con ciudades sintéticas: los números del paquete publicado salen de tools/auditar-viviendas.mjs.
 */
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import {
  NOMBRE_DE_ESTILO, EPOCAS_VISIBLES, RADIO_CENTRO_M, UNIDAD, posicionDeHistoria, registrosDeJson, registrosDePak,
  enPie, lectura, contar, informePorEpoca, perdidas, trazarCasa, primeraEtapaQuePierde, diferenciasConReferencia,
  tablaDeEpocas, tablaDePerdidas, REFERENCIA_1936, TIPOS_DEL_PAK, armarInforme, ETAPAS_DEL_PIPELINE,
} from '../../tools/auditar-viviendas-lib.mjs'
import { partesDeCiudad } from '../../tools/empacar-lib.mjs'
import { codificarPak } from '../../tools/pak.mjs'
import { decodificarPak } from '../../src/pak.js'
import { empacarVida } from '../../src/vida.js'
import { ALA } from '../../src/alas.js'

const PLANO = { metro: 0.5, plaza: [1000, 1000] }
// un cuadrado de 10 px (5 m) con el centro a (dx, dz) metros de la plaza
const cuadrado = (dx, dz) => {
  const [cx, cy] = [PLANO.plaza[0] + dx / PLANO.metro, PLANO.plaza[1] + dz / PLANO.metro]
  return [cx - 5, cy - 5, cx + 5, cy - 5, cx + 5, cy + 5, cx - 5, cy + 5]
}
const byte = (estilo, pisos) => estilo + 16 * pisos

/** Una ciudad JSON como las del pipeline con las casas dadas: { dx, dz, vida, historia, vuelo, paleta, patio }. */
function ciudad(casas) {
  const c = { vertices: [], techos: [], vida: [], historia: [], vuelos: [], paletas: [], marcos: [], alas: [] }
  casas.forEach((casa, k) => {
    const inicio = c.vertices.length / 2
    c.vertices.push(...cuadrado(casa.dx ?? 0, casa.dz ?? 0))
    const ultimo = casa.historia.at(-1)
    c.techos.push([inicio, 4, Math.floor(ultimo / 16), ultimo % 16, casa.semilla ?? 100 + k])
    c.vida.push(casa.vida ?? [1, 0])
    c.historia.push(casa.historia)
    c.vuelos.push(casa.vuelo ?? 255)
    c.paletas.push(casa.paleta ?? 0)
    if (casa.patio !== undefined) {
      c.marcos.push([k, 0, 0, 1, 0, 10, 10, 0, 3, c.alas.length, 2])
      c.alas.push([ALA.FRENTE, 0, 0, 10, 3], [casa.patio ? ALA.PATIO : ALA.SOLAR, 3, 3, 10, 10])
    }
  })
  return c
}

describe('las convenciones del recuento', () => {
  it('los nombres de estilo son los índices de tools/geo/estilos.py', () => {
    const fuente = readFileSync('tools/geo/estilos.py', 'utf8')
    const dict = fuente.match(/^ESTILO = \{([^}]*)\}/m)[1]
    const pares = [...dict.matchAll(/'(\w+)': (\d+)/g)].map(([, nombre, i]) => [Number(i), nombre])
    expect(pares.length).toBe(10)
    for (const [i, nombre] of pares) expect(NOMBRE_DE_ESTILO[i]).toBe(nombre)
  })

  it('cuenta las seis épocas visibles: de 1772 (vida 1) a 1946 (vida 6)', () => {
    expect(EPOCAS_VISIBLES.map((e) => e.año)).toEqual([1772, 1843, 1889, 1911, 1936, 1946])
    expect(EPOCAS_VISIBLES.map((e) => e.epoca)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('la historia tiene seis posiciones (1578…1936): 1946 lee la de 1936', () => {
    expect([0, 1, 5, 6, 9].map(posicionDeHistoria)).toEqual([0, 1, 5, 5, 5])
  })

  it('el centro es el radio en que la centralidad de tools/geo/estilos.py es plena', () => {
    const fuente = readFileSync('tools/geo/estilos.py', 'utf8')
    expect(Number(fuente.match(/^CENTRO_M = \(([\d.]+),/m)[1])).toBe(RADIO_CENTRO_M)
  })

  it('declara la unidad: registros de techo, no casas ni un censo', () => {
    expect(UNIDAD).toMatch(/registro/)
    expect(UNIDAD).toMatch(/no es un censo/)
  })
})

describe('registros de una ciudad JSON', () => {
  const c = ciudad([
    { dx: 10, dz: 0, vida: [1, 3], historia: [16, 16, 17, 17, 17, 17], vuelo: 40, paleta: 5, patio: true },
    { dx: 600, dz: 0, vida: [5, 0], historia: Array(6).fill(byte(4, 3)), patio: false },
    { dx: 0, dz: 0, vida: [2, 0], historia: [16, 16, 16, 16, 16, 16] },
  ])
  const r = registrosDeJson(c, PLANO)

  it('lleva la posición en metros desde la plaza y la vida', () => {
    expect(r[0]).toMatchObject({ x: 10, z: 0, nace: 1, muere: 3, hueco: 0, vuelo: 40, paleta: 5, alaDePatio: true })
    expect(r[1]).toMatchObject({ x: 600, alaDePatio: false, paleta: 0 })
    expect(r[2].alaDePatio).toBe(false)
  })

  it('sin historia, el estilo y los pisos salen del techo; sin vuelos ni paletas, el dato falta (null)', () => {
    const vieja = { vertices: cuadrado(0, 0), techos: [[0, 4, 2, 1, 7]] }
    const [s] = registrosDeJson(vieja, PLANO)
    expect(s.bytes).toBe(null)
    expect(lectura(s, 3)).toEqual({ estilo: 1, pisos: 2 })
    expect(s).toMatchObject({ vuelo: null, paleta: null, nace: 0, muere: 0 })
  })

  it('en pie: nace ≤ época < muere (muere 0: no muere)', () => {
    expect([1, 2, 3].map((e) => enPie(r[0], e))).toEqual([true, true, false])
    expect([4, 5, 6].map((e) => enPie(r[1], e))).toEqual([false, true, true])
  })

  it('la lectura de cada época es la del visor (historiaEnEpoca): 1946 lee el byte de 1936', () => {
    expect(lectura(r[0], 2)).toEqual({ estilo: 1, pisos: 1 })
    expect(lectura(r[1], 6)).toEqual({ estilo: 4, pisos: 3 })
  })
})

describe('registros del paquete', () => {
  it('el pak empacado da los mismos registros que su JSON, con la vida desempacada y el hueco', () => {
    const c = ciudad([
      { dx: 10, vida: [1, 3], historia: [16, 16, 17, 17, 17, 17], vuelo: 40, paleta: 5, patio: true },
      { dx: 600, vida: [5, 0], historia: Array(6).fill(byte(4, 3)), patio: false },
    ])
    const crudo = gunzipSync(codificarPak(partesDeCiudad(c)))
    const partes = decodificarPak(Uint8Array.from(crudo).buffer, TIPOS_DEL_PAK, () => {})
    const delPak = registrosDePak(partes, PLANO)
    const delJson = registrosDeJson(c, PLANO)
    expect(delPak.map(({ x, z, ...resto }) => ({ ...resto, x: Math.round(x), z: Math.round(z) })))
      .toEqual(delJson.map(({ x, z, ...resto }) => ({ ...resto, x: Math.round(x), z: Math.round(z) })))
    // con la vida que deja la supresión de hitos: un hueco en 1843
    const vida = Uint32Array.from([empacarVida({ nace: 1, muere: 3, hueco: 1 << 2 }), partes.vida[1]])
    const conHueco = registrosDePak(partes, PLANO, { vida })
    expect(conHueco[0].hueco).toBe(4)
    expect([1, 2].map((e) => enPie(conHueco[0], e))).toEqual([true, false])
  })
})

describe('el recuento por época y zona', () => {
  const c = ciudad([
    // centro: colonial de un piso con vuelo 0, paleta y patio; nace en 1772
    { dx: 10, vida: [1, 0], historia: Array(6).fill(byte(0, 1)), vuelo: 0, paleta: 3, patio: true },
    // centro: republicana de 2 pisos sin tope de alero desde 1843
    { dx: -20, dz: 30, vida: [2, 0], historia: [16, 16, byte(1, 2), byte(1, 2), byte(1, 2), byte(1, 2)], patio: true },
    // afuera: moderna de 3 pisos (azotea) solo en 1936
    { dx: 900, vida: [5, 6], historia: Array(6).fill(byte(4, 3)), vuelo: 0, paleta: 9, patio: false },
    // afuera: galpón (zinc) desde 1911
    { dx: 0, dz: 1200, vida: [4, 0], historia: Array(6).fill(byte(8, 1)), vuelo: 120 },
  ])
  const r = registrosDeJson(c, PLANO)

  it('cuenta estilos, pisos, vuelos, cubiertas, patios y paletas de lo que está en pie', () => {
    expect(contar(r, 5, 'total')).toEqual({
      registros: 4,
      estilos: { colonial: 1, republicano: 1, moderno: 1, galpon: 1 },
      pisos: { 1: 2, 2: 1, 3: 1 },
      vuelo: { cero: 2, conTope: 1, sinTope: 1, sinDato: 0 },
      cubiertas: { teja: 2, azotea: 1, zinc: 1 },
      patios: { conAla: 2, levantados: 2 },
      paletas: { con: 2, sin: 2, sinDato: 0, distintas: 2, porId: { 3: 1, 9: 1 } },
    })
  })

  it('el centro es lo que está a menos del radio de la plaza; el resto, lo demás', () => {
    expect(contar(r, 5, 'centro').registros).toBe(2)
    expect(contar(r, 5, 'resto').registros).toBe(2)
    expect(contar(r, 6, 'resto').estilos).toEqual({ galpon: 1 })
    expect(() => contar(r, 5, 'barrio')).toThrow(/zona/)
  })

  it('en 1772 solo está la colonial; la republicana lee colonial antes de nacer pero no se cuenta', () => {
    expect(contar(r, 1, 'total')).toMatchObject({ registros: 1, estilos: { colonial: 1 }, pisos: { 1: 1 } })
  })

  it('el informe trae las seis épocas con centro, resto y total', () => {
    const inf = informePorEpoca(r)
    expect(inf.map((x) => x.año)).toEqual([1772, 1843, 1889, 1911, 1936, 1946])
    expect(inf[4].total.registros).toBe(4)
    expect(inf[5].centro.registros + inf[5].resto.registros).toBe(inf[5].total.registros)
  })

  it('la tabla en Markdown muestra los porcentajes de cada época', () => {
    const md = tablaDeEpocas(informePorEpoca(r), 'total')
    expect(md.split('\n')[0]).toMatch(/^\| Época \| Registros \|/)
    expect(md).toMatch(/\| 1936 \| 4 \|/)
    expect(md).toMatch(/colonial 1 · republicano 1 · moderno 1 · galpon 1/)
  })
})

describe('en qué etapa cambia o se vuelve uniforme cada dato', () => {
  // tres etapas: la fuente con estilos variados; una que solo agrega; otra que deja todo colonial
  const fuente = ciudad([
    { dx: 10, vida: [2, 0], historia: [16, 16, 16, 17, 17, 17], vuelo: 255, patio: true },
    { dx: 20, vida: [2, 0], historia: [16, 16, 23, 23, 23, 23], vuelo: 30, patio: true },
  ])
  const uniforme = ciudad([
    { dx: 10, vida: [2, 0], historia: Array(6).fill(16), vuelo: 0, paleta: 4, patio: true },
    { dx: 20, vida: [2, 0], historia: Array(6).fill(16), vuelo: 0, paleta: 4, patio: true },
  ])
  const etapas = [
    { nombre: 'estilos', porEpoca: informePorEpoca(registrosDeJson(fuente, PLANO)) },
    { nombre: 'igual', porEpoca: informePorEpoca(registrosDeJson(fuente, PLANO)) },
    { nombre: 'manzanas', porEpoca: informePorEpoca(registrosDeJson(uniforme, PLANO)) },
  ]

  it('para cada época y dato, la primera etapa que lo cambia y la que lo deja uniforme', () => {
    const p = perdidas(etapas)
    const en1843 = p.find((x) => x.año === 1843)
    expect(en1843.estilos).toEqual({ fuente: 'estilos', cambia: 'manzanas', uniforme: 'manzanas' })
    expect(en1843.vuelo).toEqual({ fuente: 'estilos', cambia: 'manzanas', uniforme: 'manzanas' })
    // los pisos ya eran todos 1: cambian (no) ni se vuelven uniformes en ninguna etapa
    expect(en1843.pisos).toEqual({ fuente: 'estilos', cambia: null, uniforme: null })
    // la paleta aparece en «manzanas»: esa es su fuente
    expect(en1843.paletas.fuente).toBe('manzanas')
  })

  it('detecta la pérdida de variedad aunque todas las casas conserven paleta', () => {
    const etapa = (nombre, paletas) => ({
      nombre, porEpoca: informePorEpoca(registrosDeJson({ ...uniforme, paletas }, PLANO)),
    })
    const p = perdidas([etapa('original', [1, 2]), etapa('reordenada', [2, 1]), etapa('final', [1, 1])])
    expect(p.find((x) => x.año === 1843).paletas).toEqual({ fuente: 'original', cambia: 'final', uniforme: 'final' })
  })

  it('también es uniforme el dato que pasa de un valor único a otro (vuelo sin tope → vuelo 0)', () => {
    const sinTope = ciudad([{ dx: 10, vida: [2, 0], historia: Array(6).fill(16) }, { dx: 20, vida: [2, 0], historia: Array(6).fill(16) }])
    const p = perdidas([{ nombre: 'estilos', porEpoca: informePorEpoca(registrosDeJson(sinTope, PLANO)) }, etapas[2]])
    expect(p.find((x) => x.año === 1843).vuelo).toEqual({ fuente: 'estilos', cambia: 'manzanas', uniforme: 'manzanas' })
    expect(p.find((x) => x.año === 1843).estilos.uniforme).toBe(null)
  })

  it('la tabla de pérdidas nombra la etapa o «—»', () => {
    const md = tablaDePerdidas(perdidas(etapas))
    expect(md).toMatch(/\| 1843 \| manzanas \/ manzanas \|/)
    expect(md).toMatch(/—/)
  })
})

describe('el rastro de una casa por las etapas', () => {
  const etapa = (nombre, casas) => ({ nombre, registros: registrosDeJson(ciudad(casas), PLANO).map((r, k) => ({ ...r, semilla: casas[k].semilla })) })
  const etapas = [
    etapa('fuente', [{ semilla: 7, vida: [1, 0], historia: [16, 16, 17, 18, 18, 18], vuelo: 50, paleta: 2, patio: true }]),
    etapa('hereda', [{ semilla: 7, vida: [1, 0], historia: [16, 16, 16, 18, 18, 18], vuelo: 50, paleta: 2, patio: true }]),
    etapa('recorta', [{ semilla: 7, vida: [1, 3], historia: [16, 16, 16, 18, 18, 18], vuelo: 50, paleta: 2, patio: true },
      { semilla: 7, vida: [3, 0], historia: [16, 16, 16, 18, 18, 18], vuelo: 0, paleta: 2, patio: true }]),
  ]
  const traza = trazarCasa(etapas, (r) => r.semilla === 7)

  it('lee en cada etapa y época el estilo, los pisos, el vuelo, la paleta y el patio de sus registros en pie', () => {
    expect(traza[0].epocas[2]).toEqual({ enPie: 1, estilo: 'republicano', pisos: 1, vuelo: 50, paleta: 2, patio: true })
    expect(traza[2].epocas[3]).toMatchObject({ enPie: 1, estilo: 'guzmancista', vuelo: 0 })
  })

  it('la primera etapa que pierde un dato es la primera que lo lee distinto que la fuente', () => {
    expect(primeraEtapaQuePierde(traza, 2, 'estilo')).toBe('hereda')
    expect(primeraEtapaQuePierde(traza, 3, 'vuelo')).toBe('recorta')
    expect(primeraEtapaQuePierde(traza, 3, 'estilo')).toBe(null)
    expect(primeraEtapaQuePierde(traza, 1, 'paleta')).toBe(null)
  })

  it('no compara una época en las etapas que todavía no la procesaron (hecha)', () => {
    const conHecha = etapas.map((e, k) => ({ ...e, hecha: [6, 1, 6][k] }))
    const corta = { ...conHecha[1], registros: conHecha[1].registros.map((r) => ({ ...r, muere: 2 })) }
    const t = trazarCasa([conHecha[0], corta, conHecha[2]], (r) => r.semilla === 7)
    expect(t[1].hecha).toBe(1)
    expect(primeraEtapaQuePierde(t, 2, 'estilo')).toBe('recorta')
  })

  it('una casa que deja de estar en pie pierde el dato en esa etapa', () => {
    const muerta = [...etapas, etapa('retira', [{ semilla: 7, vida: [1, 4], historia: [16, 16, 16, 18, 18, 18], vuelo: 50, paleta: 2, patio: true }])]
    const t = trazarCasa(muerta, (r) => r.semilla === 7)
    expect(t[3].epocas[5]).toEqual({ enPie: 0 })
    expect(primeraEtapaQuePierde(t, 5, 'estilo')).toBe('retira')
  })
})

describe('las diferencias con los registros que cita #819', () => {
  it('la referencia es la de 1936 en el paquete analizado: 16.163 registros, 16.154 de un piso y 9 de dos', () => {
    expect(REFERENCIA_1936).toEqual({ registros: 16163, pisos: { 1: 16154, 2: 9 }, estilos: { colonial: 16163 }, vueloCero: 16163 })
  })

  it('resta campo por campo', () => {
    const conteo = { registros: 16170, pisos: { 1: 16150, 2: 20 }, estilos: { colonial: 16000, republicano: 170 }, vuelo: { cero: 16163 } }
    expect(diferenciasConReferencia(conteo)).toEqual({
      registros: 7, pisos: { 1: -4, 2: 11 }, estilos: { colonial: -163, republicano: 170 }, vueloCero: 0,
    })
  })
})

describe('el informe entero', () => {
  const c = ciudad([
    { dx: 10, vida: [1, 0], historia: Array(6).fill(byte(0, 1)), vuelo: 0, paleta: 3, patio: true },
    { dx: 900, vida: [5, 0], historia: Array(6).fill(byte(1, 1)), vuelo: 255, paleta: 0, patio: true },
  ])
  const registros = registrosDeJson(c, PLANO)
  const suprimidos = registros.map((r, k) => (k === 1 ? { ...r, hueco: 1 << 6 } : r))
  const paquete = { version: 'datos-X', revision: 'abc', sha: 'f00', shaManifiesto: 'f00', registros, suprimidos, centroIgual: true }
  const porEpoca = informePorEpoca(registros)

  it('sin etapas: el paquete antes y después de la supresión, y las diferencias con #819', () => {
    const { md, json } = armarInforme({ paquete })
    expect(md).toMatch(/`datos-X`/)
    expect(md).toMatch(/coincide con manifiesto.json: sí/)
    expect(md).toMatch(/sale igual a recortar el pak entero: sí/)
    expect(md).toMatch(/\| 1946 \| 2 \| 1 \| 1 \|/) // la supresión del visor
    expect(md).not.toMatch(/Primera etapa/)
    expect(json.diferencias1936.registros).toBe(2 - 16163)
    expect(json.despues[5].total.registros).toBe(1)
  })

  it('con etapas: mide las pérdidas desde «estilos» y nombra el reempacado', () => {
    const etapas = [{ nombre: 'vectorizar', porEpoca }, { nombre: 'estilos', porEpoca }, { nombre: 'retiro-1946', porEpoca }]
    const resumenes = [{ año: 1946, resumen: { casasHeredadas: 4, casasRetiradasPorHito: 1 } }]
    const { md, json } = armarInforme({ paquete: { ...paquete, shaManifiesto: null, centroIgual: null }, etapas, resumenes, reempacado: 'f00' })
    expect(md).toMatch(/desde estilos/)
    expect(md).toMatch(/da el mismo ciudad.pak: sí/)
    expect(md).toMatch(/coincide con manifiesto.json: no se comprobó/)
    expect(md).toMatch(/\| retiro-1946 \| 4 \| — \| — \| 1 \|/)
    expect(json.perdidas[0].estilos.fuente).toBe('estilos')
  })

  it('las etapas del pipeline van de la vectorización a los estilos definitivos', () => {
    expect(ETAPAS_DEL_PIPELINE[0]).toEqual({ paso: 'vectorizar', ruta: '1936/ciudad-1936.json' })
    expect(ETAPAS_DEL_PIPELINE.at(-1)).toEqual({ paso: 'diversidad', ruta: 'retiro1946/diversidad.json' })
    expect(ETAPAS_DEL_PIPELINE.map((e) => e.paso)).toContain('estilos')
  })
})
