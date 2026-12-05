// Qué tren corre en cada época (#554, T82.TREN.2): src/trenes/servicio.js.
import { describe, test, expect } from 'vitest'
import { LINEAS_SERVICIO, AÑOS, servicio, tablaDeServicio, rutasConTren } from '../../src/trenes/servicio.js'
import { RUTAS, RUTAS_FUERA } from '../../src/trenes/rutas.js'
import { AÑOS_DE_EPOCA } from '../../src/fichas.js'
import RIELES from '../../docs/evidencias/rieles.json'

const EPOCAS = AÑOS_DE_EPOCA.map((_, e) => e)
const lineasEn = (epoca) => rutasConTren(epoca).map((r) => r.linea)
const tramo = (linea) => RIELES.tramos.find((t) => t.id === linea.evidencia)

describe('la tabla «Qué tren corre en cada época» de #554', () => {
  test('en 1578, 1772 y 1843 no corre ningún tren', () => {
    // Arrange
    const sinTren = [0, 1, 2]
    // Act
    const lineas = sinTren.map(lineasEn)
    // Assert
    expect(lineas).toEqual([[], [], []])
  })

  test('en 1889 corren La Guaira y el Central; el Gran Ferrocarril no, porque abre en 1890', () => {
    expect(lineasEn(3)).toEqual(['la-guaira', 'central'])
    const gf = servicio('gran-ferrocarril', 3)
    expect(gf.corre).toBe(false)
    expect(gf.motivo).toMatch(/1890/)
    // la contradicción de la ficha sigue abierta: queda fuera, pero sin presentarlo como certeza
    expect(gf.incierto).toBe(true)
    expect(gf.fuentes).toEqual(['plano1889', 'css', 'cil'])
  })

  test('en 1911 y 1936 corren los tres', () => {
    expect(lineasEn(4)).toEqual(['la-guaira', 'central', 'gran-ferrocarril'])
    expect(lineasEn(5)).toEqual(['la-guaira', 'central', 'gran-ferrocarril'])
  })

  test('en 1946 corren los tres; el Central, como reconstrucción probable (circula hasta 1953)', () => {
    // Arrange
    const epoca = 6
    // Act
    const central = servicio('central', epoca)
    // Assert
    expect(lineasEn(epoca)).toEqual(['la-guaira', 'central', 'gran-ferrocarril'])
    expect(central.corre).toBe(true)
    expect(central.probable).toBe(true)
    expect(central.incierto).toBe(true)
    expect(central.motivo).toMatch(/reconstrucción probable/)
    expect(central.motivo).toMatch(/1953/)
    expect(central.motivo).toMatch(/ilustrativo/)
    expect(central.fuentes).toEqual(expect.arrayContaining(['fsr', 'cil21', 'f46', 'stiles49', 'plano1946']))
  })

  test('solo el Central de 1946 va como reconstrucción probable', () => {
    const probables = tablaDeServicio().filter((f) => f.probable).map((f) => [f.linea, f.año])
    expect(probables).toEqual([['central', 1946]])
    for (const f of tablaDeServicio()) expect(typeof f.probable, `${f.linea} ${f.epoca}`).toBe('boolean')
  })

  test('el Central muere en 1953, probable (inferida en la ficha): FAC y Cilento', () => {
    const central = LINEAS_SERVICIO.find((l) => l.linea === 'central')
    expect([central.muere.año, central.muere.certeza, central.muere.incierto]).toEqual([1953, 'inferida', true])
    expect(central.muere.fuentes).toEqual(['fsr', 'cil21'])
    expect(central.sinResolver).toEqual([])
    expect(servicio('central', 5).probable).toBe(false)
  })

  test('la tabla completa, época por época', () => {
    const tabla = tablaDeServicio()
    expect(tabla).toHaveLength(LINEAS_SERVICIO.length * EPOCAS.length)
    const marca = (linea, epoca) => (tabla.find((f) => f.linea === linea && f.epoca === epoca).corre ? '✅' : '—')
    expect(EPOCAS.map((e) => LINEAS_SERVICIO.map((l) => marca(l.linea, e)).join(' '))).toEqual([
      '— — —', '— — —', '— — —', '✅ ✅ —', '✅ ✅ ✅', '✅ ✅ ✅', '✅ ✅ ✅',
    ])
  })

  test('cada fila de la tabla trae su año, su motivo y al menos una fuente', () => {
    for (const f of tablaDeServicio()) {
      expect(f.año, `${f.linea} ${f.epoca}`).toBe(AÑOS_DE_EPOCA[f.epoca])
      expect(f.motivo.length, `${f.linea} ${f.epoca}`).toBeGreaterThan(10)
      expect(f.fuentes.length, `${f.linea} ${f.epoca}`).toBeGreaterThan(0)
      expect(typeof f.incierto).toBe('boolean')
    }
  })
})

describe('cuadra con las rutas (src/trenes/rutas.js)', () => {
  test('toda ruta que existe es de una línea y época con tren', () => {
    for (const r of RUTAS) expect(servicio(r.linea, r.epoca).corre, r.id).toBe(true)
  })

  test('las líneas y épocas de RUTAS_FUERA no llevan tren', () => {
    for (const f of RUTAS_FUERA) expect(servicio(f.linea, f.epoca).corre, `${f.linea} ${f.epoca}`).toBe(false)
  })

  test('toda línea y época con tren tiene su ruta', () => {
    for (const f of tablaDeServicio().filter((x) => x.corre)) {
      expect(RUTAS.some((r) => r.linea === f.linea && r.epoca === f.epoca), `${f.linea} ${f.epoca}`).toBe(true)
    }
  })

  test('rutasConTren devuelve las rutas mismas, sin copiarlas, y acepta otras rutas', () => {
    expect(rutasConTren(4).every((r) => RUTAS.includes(r))).toBe(true)
    const falsas = [{ linea: 'gran-ferrocarril', epoca: 3 }, { linea: 'central', epoca: 5 }]
    expect(rutasConTren(3, falsas)).toEqual([])
    expect(rutasConTren(5, falsas)).toEqual([falsas[1]])
  })
})

describe('cada fecha sale de docs/evidencias/rieles.json', () => {
  test('los años de las épocas son los de la línea de tiempo (src/fichas.js)', () => {
    expect(AÑOS).toEqual(AÑOS_DE_EPOCA)
  })

  test('cada línea apunta a su tramo de evidencia', () => {
    for (const l of LINEAS_SERVICIO) expect(tramo(l), l.linea).toBeTruthy()
  })

  test('cada fuente citada existe en la ficha de evidencias', () => {
    const citadas = LINEAS_SERVICIO.flatMap((l) => [
      ...l.nace.fuentes, ...l.muere.fuentes, ...l.sinResolver.flatMap((s) => s.fuentes), ...l.probables.flatMap((p) => p.fuentes),
      ...l.contradicciones.flatMap((c) => c.afirmaciones.map((a) => a.fuente)),
    ])
    for (const f of citadas) expect(Object.keys(RIELES.fuentes), f).toContain(f)
  })

  test('nace y muere repiten una afirmación de su tramo, con sus mismas fuentes', () => {
    for (const l of LINEAS_SERVICIO) {
      const t = tramo(l)
      const afirmaciones = [
        ...t.cronologia.map((c) => ({ dice: c.dice, fuentes: c.fuentes, año: c.fecha?.desde, certeza: c.certeza })),
        ...t.contradicciones.flatMap((c) => c.afirmaciones.map((a) => ({ dice: a.dice, fuentes: [a.fuente] }))),
      ]
      for (const fecha of [l.nace, l.muere]) {
        const igual = afirmaciones.find((a) => a.dice === fecha.dice)
        expect(igual, `${l.linea}: «${fecha.dice}»`).toBeTruthy()
        expect(igual.fuentes, `${l.linea}: «${fecha.dice}»`).toEqual(fecha.fuentes)
        expect(fecha.dice, `${l.linea}`).toContain(String(fecha.año))
        // si la afirmación es de la cronología, el año es el de su fecha estructurada, no solo uno que el texto nombre
        if (igual.año !== undefined) expect(fecha.año, `${l.linea}: «${fecha.dice}»`).toBe(igual.año)
        if (igual.certeza !== undefined) expect(fecha.certeza, `${l.linea}: «${fecha.dice}»`).toBe(igual.certeza)
      }
    }
  })

  test('las contradicciones son las pendientes del tramo, sin quitar ni agregar', () => {
    for (const l of LINEAS_SERVICIO) {
      const pendientes = tramo(l).contradicciones.filter((c) => c.estado === 'pendiente')
      expect(l.contradicciones, l.linea).toEqual(pendientes.map(({ asunto, afirmaciones }) => ({ asunto, afirmaciones })))
    }
  })

  test('la guardia del año pilla una fecha corrida que el texto también nombra (1950 en vez de 1951)', () => {
    const lg = tramo(LINEAS_SERVICIO[0]).cronologia.find((c) => c.dice === LINEAS_SERVICIO[0].muere.dice)
    expect(LINEAS_SERVICIO[0].muere.dice).toContain('1950')
    expect(lg.fecha.desde).toBe(1951)
    expect(lg.fecha.desde).not.toBe(1950)
  })

  test('cada año sin resolver es una contradicción pendiente o algo desconocido de su tramo', () => {
    for (const l of LINEAS_SERVICIO) {
      const t = tramo(l)
      const texto = JSON.stringify([...t.contradicciones.filter((c) => c.estado === 'pendiente'), ...t.desconocido])
      for (const s of l.sinResolver) expect(texto, `${l.linea} ${s.año}`).toContain(String(s.año))
    }
  })

  test('cada año probable es una etapa de su tramo que existe con certeza inferida, y sus fuentes la sostienen', () => {
    for (const l of LINEAS_SERVICIO) {
      for (const p of l.probables) {
        const etapa = tramo(l).etapas.find((e) => e.anio === p.año)
        expect([etapa?.estado, etapa?.certeza], `${l.linea} ${p.año}`).toEqual(['existente', 'inferida'])
        for (const f of etapa.fuentes) expect(p.fuentes, `${l.linea} ${p.año}`).toContain(f)
        // nace antes y muere después: probable no tapa una fecha que diga que no corría
        expect(l.nace.año < p.año && l.muere.año > p.año, `${l.linea} ${p.año}`).toBe(true)
      }
    }
  })

  test('el ancho de vía de 1,067 m del Central sale del informe de Stiles (1949)', () => {
    const t = tramo(LINEAS_SERVICIO.find((l) => l.linea === 'central'))
    const ancho = t.cronologia.find((c) => /1,067 m/.test(c.dice))
    expect(ancho.fuentes).toEqual(['stiles49'])
    expect(ancho.cita).toMatch(/1·067 metres/)
    expect(ancho.cita).toMatch(/Caracas to Ocumare del Tuy/)
  })

  test('lo dudoso queda marcado como incierto', () => {
    for (const l of LINEAS_SERVICIO) {
      for (const fecha of [l.nace, l.muere]) expect(fecha.incierto, `${l.linea} ${fecha.año}`).toBe(fecha.certeza !== 'documentada')
    }
    expect(LINEAS_SERVICIO.find((l) => l.linea === 'la-guaira').muere.incierto).toBe(true)
    expect(LINEAS_SERVICIO.find((l) => l.linea === 'gran-ferrocarril').muere.incierto).toBe(false)
  })
})

describe('entradas que no existen', () => {
  test('una línea desconocida o una época fuera de la tabla no corre', () => {
    expect(servicio('tranvia', 4).corre).toBe(false)
    expect(servicio('la-guaira', 7).corre).toBe(false)
    expect(servicio('la-guaira', -1).corre).toBe(false)
    expect(rutasConTren(99)).toEqual([])
  })

  test('los datos están congelados', () => {
    expect(Object.isFrozen(LINEAS_SERVICIO)).toBe(true)
    expect(Object.isFrozen(LINEAS_SERVICIO[0].nace)).toBe(true)
    expect(Object.isFrozen(tablaDeServicio()[0])).toBe(true)
  })
})
