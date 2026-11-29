import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { importarPuentes, nombreEnElPlano } from '../../tools/red-vial-puentes.mjs'
import { redDeEpoca, validarRedVial } from '../../tools/red-vial-lib.mjs'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import { fuentesDePrueba } from './red-vial-ayudas.js'

const planos = {
  1911: { calce: { p90_m: 12, max_m: 20 }, leyenda: '«Puentes sobre el Guaire»: I Sucre (S. 7), II de Hierro (S. 5), III Restaurador (Av. S.)' },
  1936: { calce: { nota: 'Es la base.' } },
  1946: { calce: { p90_m: 3.5, max_m: 5 } },
}
const calce = (puente) => ({ descripcion: 'x', metodo: {}, planos, 'puente-prueba': { cruce: 'calle Sur 5 (Puente de Prueba, 1875)', ...puente } })
const deUnPuente = (puente) => importarPuentes(calce(puente), fuentesDePrueba()).tramos[0]

describe('nombre de un cruce en el plano de su época', () => {
  it('lee el rótulo entre comillas cuando el plano rotula', () => {
    expect(nombreEnElPlano({ dibuja: 'calzada continua rotulada «Puente de Hierro»; no marca las cabezas' }, planos[1936])).toBe('Puente de Hierro')
    expect(nombreEnElPlano({ dibuja: 'símbolo cruzado en X, rótulo «Puente Dolores»' }, planos[1936])).toBe('Puente Dolores')
  })

  it('busca el número romano en la leyenda del plano', () => {
    expect(nombreEnElPlano({ dibuja: 'calzada entre dos pares de pedestales, numerada II; orillas' }, planos[1911])).toBe('de Hierro')
    expect(nombreEnElPlano({ dibuja: 'calzada, numerada I' }, planos[1911])).toBe('Sucre')
  })

  it('devuelve null si el plano numera sin leyenda transcrita o no rotula', () => {
    expect(nombreEnElPlano({ dibuja: 'símbolo rayado del tablero, numerado 14' }, {})).toBeNull()
    expect(nombreEnElPlano({ dibuja: 'calzada, numerada IX' }, planos[1911])).toBeNull()
    expect(nombreEnElPlano({ dibuja: 'no hay puente: la calle llega al río' }, planos[1911])).toBeNull()
  })
})

describe('importar los cruces del Guaire como tramos con etapas', () => {
  it('un puente con las dos cabezas leídas es un tramo medible, con el error del calce de ese plano', () => {
    const t = deUnPuente({ 1911: { dibuja: 'calzada, numerada II', cabeza_norte: { mosaico: [10, 20] }, cabeza_sur: { mosaico: [12, 80] } } })
    expect(t).toMatchObject({ id: 'puente:prueba', tipo: 'puente' })
    expect(t.etapas).toHaveLength(1)
    expect(t.etapas[0]).toMatchObject({
      anio: 1911, estado: 'existente', certeza: 'documentada', documento: 'plano1911', nombre: 'de Hierro',
      puntos: [[10, 20], [12, 80]], error_m: 12, ancho_m: null, contradicciones: [],
      fecha_hecho: { tipo: 'levantamiento', desde: 1911, hasta: 1911 },
    })
  })

  it('una calzada rotulada sin cabezas existe pero no se mide; conserva el ancho que da el plano', () => {
    const t = deUnPuente({ 1946: { dibuja: 'calzada continua rotulada «Puente Soublette»; no marca las cabezas', cabeza_norte: null, cabeza_sur: null, ancho_de_calzada_m: 19.5 } })
    expect(t.etapas[0]).toMatchObject({ anio: 1946, estado: 'existente', medible: false, nombre: 'Puente Soublette', ancho_m: 19.5, error_m: 3.5 })
    expect(t.etapas[0].puntos).toBeUndefined()
    expect(t.etapas[0].punto_del_eje).toBeNull()
    expect(t.etapas[0].fecha_hecho).toEqual({ tipo: 'levantamiento', desde: 1946, hasta: 1946 })
  })

  it('«no hay puente» en el plano es ausencia documentada, no falta de datos', () => {
    const t = deUnPuente({ 1911: { dibuja: 'no hay puente: la calle llega al río por las dos orillas', cabeza_norte: null, cabeza_sur: null } })
    expect(t.etapas[0]).toMatchObject({ anio: 1911, estado: 'ausente', certeza: 'documentada', nombre: null })
  })

  it('si el plano no llega al lugar, la etapa es desconocida; si el calce ahí es extrapolado, la ausencia es dudosa', () => {
    const fuera = deUnPuente({ 1911: { dibuja: 'no hay puente: es de 1933', cobertura: 'fuera del plano: no llega', cabeza_norte: null, cabeza_sur: null } })
    expect(fuera.etapas[0]).toMatchObject({ anio: 1911, estado: 'desconocido', certeza: 'dudosa', medible: false })
    expect(fuera.etapas[0].nota).toMatch(/cobertura: fuera del plano/)
    const lejos = deUnPuente({ 1911: { dibuja: 'no hay puente: solo el río', cobertura: 'extrapolada: GCP a 510 m', cabeza_norte: null, cabeza_sur: null } })
    expect(lejos.etapas[0]).toMatchObject({ anio: 1911, estado: 'ausente', certeza: 'dudosa' })
  })

  it('con cabezas, el error es el mayor entre el del calce del plano y el que el cruce declara (adoptado.error_m)', () => {
    const conSimbolo = deUnPuente({ 1936: { dibuja: 'símbolo rotulado «Puente de Prueba»', cabeza_norte: { mosaico: [1, 2] }, cabeza_sur: { mosaico: [1, 80] } }, adoptado: { error_m: 7 } })
    expect(conSimbolo.etapas[0].error_m).toBe(7)
    const enCalzado = deUnPuente({ 1911: { dibuja: 'calzada, numerada II', cabeza_norte: { mosaico: [1, 2] }, cabeza_sur: { mosaico: [1, 80] } }, adoptado: { error_m: 7 } })
    expect(enCalzado.etapas[0].error_m).toBe(12)
    const sinCabezas = deUnPuente({ 1936: { dibuja: 'calzada rotulada «Puente de Prueba»', eje: { punto: [1, 2], direccion: [0, 1] } }, adoptado: { error_m: 7 } })
    expect(sinCabezas.etapas[0].error_m).toBe(1)
  })

  it('una contradicción declarada en el calce entra a la etapa, con su fuente secundaria; sin fuente conocida, falla', () => {
    const contra = { asunto: 'fecha', estado: 'pendiente', afirmaciones: [{ dice: 'el plano lo dibuja', fuente: 'plano1936' }, { dice: 'la bibliografía lo fecha después', fuente: 'biblio' }] }
    const biblio = { tipo: 'actual', anios: [1936], url: 'https://ejemplo.org/biblio', fecha_documento: { desde: 2024, hasta: 2024 } }
    const red = importarPuentes({ ...calce({ 1936: { dibuja: 'calzada rotulada «Puente de Prueba»', eje: { punto: [1, 2], direccion: [0, 1] }, contradicciones: [contra] } }), fuentes_secundarias: { biblio } }, fuentesDePrueba())
    expect(red.tramos[0].etapas[0]).toMatchObject({ certeza: 'dudosa', contradicciones: [contra] })
    expect(red.fuentes.biblio).toEqual(biblio)
    expect(() => importarPuentes(calce({ 1936: { dibuja: 'calzada rotulada «Puente de Prueba»', eje: { punto: [1, 2], direccion: [0, 1] }, contradicciones: [contra] } }), fuentesDePrueba())).toThrow(/biblio/)
  })

  it('si el plano lo dibuja más lejos del de 1936 que el error máximo de su calce, es dudoso y queda la contradicción', () => {
    const t = deUnPuente({ 1911: {
      dibuja: 'calzada, numerada III', cabeza_norte: { mosaico: [10, 20] }, cabeza_sur: { mosaico: [12, 80] },
      desvio_del_centro_de_1936_m: { a_lo_largo_del_eje: 77.7, hacia: 'norte', de_traves: 19.5, de_traves_hacia: 'este' },
    } })
    const [e] = t.etapas
    expect(e.certeza).toBe('dudosa')
    expect(e.contradicciones).toHaveLength(1)
    expect(e.contradicciones[0]).toMatchObject({ asunto: 'posición del cruce', estado: 'pendiente' })
    expect(e.contradicciones[0].afirmaciones.map((a) => a.fuente)).toEqual(['plano1911', 'plano1936'])
    expect(e.contradicciones[0].afirmaciones[0].dice).toMatch(/77,7 m/)
  })

  it('un desvío dentro del error del calce no es una contradicción', () => {
    const t = deUnPuente({ 1911: {
      dibuja: 'calzada, numerada II', cabeza_norte: { mosaico: [10, 20] }, cabeza_sur: { mosaico: [12, 80] },
      desvio_del_eje_de_1936_m: { cabeza_norte: 1.5, cabeza_sur: 2.3, hacia: 'este' },
    } })
    expect(t.etapas[0].certeza).toBe('documentada')
    expect(t.etapas[0].contradicciones).toEqual([])
  })

  it('no agrega etapas para los planos que el calce no leyó', () => {
    const t = deUnPuente({ 1936: { dibuja: 'calzada continua rotulada «Puente de Prueba»', eje: { punto: [1, 2], direccion: [0, 1] } } })
    expect(t.etapas.map((e) => e.anio)).toEqual([1936])
    expect(t.etapas[0].punto_del_eje).toEqual([1, 2])
  })

  it('no toca el calce de entrada', () => {
    const entrada = calce({ 1911: { dibuja: 'calzada, numerada II', cabeza_norte: { mosaico: [10, 20] }, cabeza_sur: { mosaico: [12, 80] } } })
    const antes = structuredClone(entrada)
    importarPuentes(entrada, fuentesDePrueba()).tramos[0].etapas[0].puntos[0][0] = 99
    expect(entrada).toEqual(antes)
  })
})

describe('los cruces reales (docs/puentes-guaire-calce.json)', () => {
  const real = JSON.parse(readFileSync(new URL('../../docs/puentes-guaire-calce.json', import.meta.url), 'utf8'))
  const red = importarPuentes(real, fuentesDePrueba())
  const etapaDe = (id, anio) => red.tramos.find((t) => t.id === id).etapas.find((e) => e.anio === anio)

  it('importa los once cruces calzados y el resultado es un registro válido', () => {
    expect(() => validarRedVial(red)).not.toThrow()
    expect(red.tramos.map((t) => t.id)).toEqual([
      'puente:hierro', 'puente:sucre', 'puente:dolores', 'puente:restaurador', 'puente:19-diciembre', 'puente:ayacucho',
      'puente:paraiso', 'puente:bolivar', 'puente:san-agustin', 'puente:mohedano', 'puente:lara',
    ])
  })

  it('con cabezas, el error no baja del que el calce declara para el cruce: los símbolos no están a escala', () => {
    expect(etapaDe('puente:paraiso', 1936).error_m).toBe(7)
    expect(etapaDe('puente:paraiso', 1936).nota).toMatch(/símbolo no a escala/)
    expect(etapaDe('puente:mohedano', 1936).error_m).toBe(3)
    expect(etapaDe('puente:dolores', 1936).error_m).toBe(8)
    expect(etapaDe('puente:paraiso', 1911).error_m).toBe(12.04) // el p90 del calce de 1911, mayor que los 7 m del cruce
    expect(etapaDe('puente:hierro', 1936).error_m).toBe(1) // sin cabezas: la lectura sobre el plano base
  })

  it('la contradicción 1936/1940 del Mohedano entra al registro con su fuente secundaria', () => {
    const e = etapaDe('puente:mohedano', 1936)
    expect(e.certeza).toBe('dudosa')
    expect(e.contradicciones).toHaveLength(1)
    expect(e.contradicciones[0]).toMatchObject({ asunto: 'fecha de construcción', estado: 'pendiente' })
    expect(e.contradicciones[0].afirmaciones.map((a) => a.fuente)).toEqual(['plano1936', 'fac-120'])
    expect(red.fuentes['fac-120']).toMatchObject({ tipo: 'actual', url: 'https://fundaayc.com/2024/08/04/sabia-usted-120/' })
  })

  it('los cinco cruces restantes: El Paraíso existe en 1911 con el nombre de la leyenda; los otros cuatro no', () => {
    expect(etapaDe('puente:paraiso', 1911).nombre).toBe('El Paraíso')
    expect(etapaDe('puente:paraiso', 1911).estado).toBe('existente')
    expect(etapaDe('puente:paraiso', 1911).certeza).toBe('documentada') // el desvío (4,2 m) cabe en el error del calce
    expect(etapaDe('puente:paraiso', 1936).puntos).toEqual([[6994, 9244], [6977, 9318]])
    // Bolívar: el plano de 1911 no llega al lugar → desconocido; Mohedano y Lara: ausentes, pero con calce extrapolado → dudosa
    expect(etapaDe('puente:bolivar', 1911)).toMatchObject({ estado: 'desconocido', certeza: 'dudosa' })
    expect(etapaDe('puente:bolivar', 1911).nota).toMatch(/cobertura: fuera del plano/)
    expect(etapaDe('puente:san-agustin', 1911)).toMatchObject({ estado: 'ausente', certeza: 'documentada' })
    for (const id of ['puente:mohedano', 'puente:lara']) expect(etapaDe(id, 1911), id).toMatchObject({ estado: 'ausente', certeza: 'dudosa' })
    expect(etapaDe('puente:san-agustin', 1936).nombre).toBeNull() // dibujado sin rótulo
    expect(etapaDe('puente:san-agustin', 1946).nombre).toBe('Puente Sn. Agustín')
    expect(etapaDe('puente:mohedano', 1936).puntos).toEqual([[12325.5, 8860], [12308, 8945]])
    expect(etapaDe('puente:lara', 1946).punto_del_eje).toEqual([4436.75, 10140])
  })

  it('cada cruce lleva el nombre de cada época, no uno solo', () => {
    expect([1911, 1936, 1946].map((a) => etapaDe('puente:dolores', a).nombre)).toEqual(['Dolores', 'Puente Dolores', 'Puente Soublette'])
    expect([1911, 1936].map((a) => etapaDe('puente:19-diciembre', a).nombre)).toEqual(['19 de Diciembre', 'Puente 9 de Diciembre'])
    expect(etapaDe('puente:hierro', 1889).nombre).toBeNull()
  })

  it('el Ayacucho (1924) está ausente en 1911 porque el plano no lo dibuja', () => {
    expect(etapaDe('puente:ayacucho', 1911).estado).toBe('ausente')
    expect(etapaDe('puente:ayacucho', 1936).estado).toBe('existente')
  })

  it('Dolores, Restaurador y 19 de Diciembre quedan dudosos en 1911: el plano los dibuja lejos de 1936', () => {
    for (const id of ['puente:dolores', 'puente:restaurador', 'puente:19-diciembre']) {
      expect(etapaDe(id, 1911).certeza, id).toBe('dudosa')
      expect(etapaDe(id, 1911).contradicciones.length, id).toBe(1)
    }
    expect(etapaDe('puente:hierro', 1911).certeza).toBe('documentada')
  })

  it('donde el plano no marca las cabezas queda un punto del eje para ubicar el cruce', () => {
    expect(etapaDe('puente:ayacucho', 1936).punto_del_eje).toEqual([6726, 9180])
    expect(etapaDe('puente:ayacucho', 1946).punto_del_eje).toEqual([6721, 9180])
    expect(etapaDe('puente:restaurador', 1936).punto_del_eje).toBeNull() // el calce da ahí solo la dirección
  })

  it('ningún cruce tiene etapa en 1772 ni en 1843: el calce no leyó esos planos', () => {
    for (const t of red.tramos) expect(t.etapas.some((e) => e.anio < 1889)).toBe(false)
  })
})

describe('cobertura del registro del proyecto con los cruces', () => {
  it('1889, 1911, 1936 y 1946 dejan de estar vacías, cada una con lo que su plano acredita', async () => {
    const red = await registroDelProyecto()
    const cuenta = (anio) => {
      const c = redDeEpoca(red, anio)
      const puentes = (lista) => lista.filter((x) => (x.tramo ?? x).startsWith('puente:')).length
      return { tramos: puentes(c.tramos), inferidos: puentes(c.inferidos), sinMedir: puentes(c.sinMedir), ausentes: puentes(c.ausentes) }
    }
    expect(cuenta(1889)).toEqual({ tramos: 2, inferidos: 0, sinMedir: 0, ausentes: 0 })
    // 1911: Hierro, Sucre y El Paraíso con cabezas; Dolores, Restaurador y 19 de Diciembre dudosos (inferidos); los demás no existen
    expect(cuenta(1911)).toEqual({ tramos: 3, inferidos: 3, sinMedir: 0, ausentes: 4 }) // Bolívar queda «desconocido»: el plano no llega
    // 1936: cabezas en Dolores y El Paraíso; Mohedano con cabezas pero dudoso (contradicción 1936/1940); punto del eje en los otros ocho
    expect(cuenta(1936)).toEqual({ tramos: 2, inferidos: 1, sinMedir: 8, ausentes: 0 })
    expect(cuenta(1946)).toEqual({ tramos: 0, inferidos: 0, sinMedir: 9, ausentes: 0 })
  })
})
