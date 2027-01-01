import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  estaciones, estacionLaGuaira, MARCO_LA_GUAIRA, PLANTA_LA_GUAIRA, ALTOS_LA_GUAIRA, GALERIA_M, RECORTE_OESTE_M,
  estacionCentral, estacionCentral1889, MARCO_CENTRAL, MARCO_CENTRAL_1889, PLANTA_CENTRAL, PLANTA_CENTRAL_1889,
  ALTOS_CENTRAL, COLUMNAS_CENTRAL,
} from '../../src/hitos/datos/estaciones.js'
import { apoyosDeGaleria } from '../../src/hitos/galeria.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { TONO } from '../../src/hitos/piezas.js'
import { crearCoords } from '../../src/coords.js'
import { PARTES } from '../../src/hitos/partes.js'
import { APOYO, crearLienzo } from '../../src/hitos/lienzo.js'
import { rejillaDeCasas, choca } from '../../src/a-pie.js'
import { rectanguloPx } from '../../src/hitos/datos/marco.js'
import { FICHAS_OESTE } from '../../src/oeste-fichas.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(estaciones, coords)

// Lo leído en los planos calzados (docs/estaciones-integracion.md), en píxeles del mosaico de 1936.
const LECTURAS = {
  laGuaira: {
    esquinas1936: [[6915, 6555], [7030, 6575.5], [7033, 6546]], // suroeste, sureste y noreste del cuerpo de cabecera
    razetti1911: [6980, 6560], // el centro de la barra roja al sur de los dos galpones
    mestre1889: [6899, 6505], // el centro del cuerpo de cabecera de Mestre, calzado
    plaza: [7000, 6600], // la «Plaza Sta. Inez», al sur
    galponEste: [7040, 6420], // el galpón largo del este, donde estaba la marca: sigue siendo casa genérica
    razettiOeste: [6925, 6539], // la punta oeste del borde norte de la barra roja de 1911
    viaGranFerrocarril1911: [[6928, 6500], [6905, 6650]], // el tramo de la vía de 1911 que pasa al oeste de la barra
  },
  central: {
    esquinas1936: [[13291, 7666], [13387, 7690], [13385, 7712], [13286, 7690]], // noroeste, noreste, sureste, suroeste
    resalto1936: [13336, 7708], // el relleno del resalto del frente sur
    anexo1936: [13400, 7712], // el cuerpo chico pegado al este: no se modela
    barraEste1936: [13520, 7742], // la barra larga del este: no se modela
    razetti1911: [13335, 7716], // el centro del edificio rojo del oeste, calzado
    esquinas1889: [[13510, 7599], [13666, 7628], [13659, 7684], [13501, 7654]], // el edificio rosado de Mestre, calzado
    resalto1889: [13577, 7686], // el relleno del resalto de Mestre
  },
}

const vivoEn = (h, e) => h.nace <= e && !(h.muere && h.muere <= e)
const plantaEn = (id, e) => hitosConPlanta().filter((h) => h.id === id && vivoEn(h, e)).flatMap((h) => h.planta)
const dentro = (id, punto, e) => plantaEn(id, e).some((p) => puntoEnPoligono(punto, p))
const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const grados = (eje) => (Math.atan2(eje[1], eje[0]) * 180) / Math.PI

function verticesEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const vs = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) vs.push(i)
  }
  return vs
}

test.each([3,4,5,6])('Caño Amarillo deja libre el paso bajo el alero oeste en la época %i', e => {
  // En la galería el terreno sube hacia el oeste. Con el ancla central el
  // techo acababa a la altura de la cabeza del viajero 12 al girar.
  const vs = verticesEn('estacion-la-guaira', e)
  const origen = coords.aMundo(MARCO_LA_GUAIRA.x, MARCO_LA_GUAIRA.y)
  const [a,b] = MARCO_LA_GUAIRA.eje, n = Math.hypot(a,b)
  const enMarco = (x,z) => [((x-origen.x)*a+(z-origen.z)*b)/n, ((z-origen.z)*a-(x-origen.x)*b)/n]
  const modo = i => datos.hitos[4*i+3], alto = i => datos.posiciones[3*i+1]
  const oeste = -PLANTA_LA_GUAIRA.largo/2 + (e<5 ? RECORTE_OESTE_M : 0)
  const este = PLANTA_LA_GUAIRA.largo/2
  const frente = (PLANTA_LA_GUAIRA.ancho-GALERIA_M)/2
  const alero = vs.filter(i => {
    const [x,z] = enMarco(datos.posiciones[3*i],datos.posiciones[3*i+2])
    return x<oeste+1 && z>7.5 && alto(i)>3
  })
  expect(alero.length).toBeGreaterThan(0)
  // Pendiente sintética de 12 cm por metro, con la misma orientación que el relieve.
  for(const i of alero){
    const [x,z,u,v] = datos.anclas.slice(4*i,4*i+4)
    const [desde,fondo] = enMarco(x,z), [hasta,fin] = enMarco(u,v)
    const alturaLibre = alto(i) - .12*(desde-oeste)
    expect(alturaLibre).toBeGreaterThan(2.5)
    expect(desde).toBeLessThanOrEqual(oeste+.001)
    expect(hasta).toBeGreaterThanOrEqual(este-.001)
    expect(fondo).toBeCloseTo(frente,3)
    expect(fin).toBeCloseTo(frente,3)
  }
  // Proyectar en la misma pendiente que el shader, incluido el recorte
  // a los extremos. El alero sobresale del muro, pero su recta debe
  // seguir pasando por la cabeza de los postes más alejados.
  const puntos = vs.filter(i=>alto(i)>3).map(i=>{
    const [x,z] = enMarco(datos.posiciones[3*i],datos.posiciones[3*i+2])
    const [a,b,c,d] = datos.anclas.slice(4*i,4*i+4)
    const u = Math.max(enMarco(a,b)[0],Math.min(x,enMarco(c,d)[0]))
    return {x,z,y:alto(i),cota:-.12*u}
  })
  const borde = puntos.filter(p=>p.z>7.5)
  const izq = borde.reduce((p,q)=>p.x<q.x?p:q), der = borde.reduce((p,q)=>p.x>q.x?p:q)
  const cabezas = puntos.filter(p=>p.z>7 && Math.abs(p.y-ALTOS_LA_GUAIRA.galeria)<1e-5)
  expect(cabezas.length).toBeGreaterThan(0)
  for(const p of cabezas){
    const techo = izq.cota+(der.cota-izq.cota)*(p.x-izq.x)/(der.x-izq.x)
    expect(Math.abs(techo-p.cota)).toBeLessThan(.001)
  }
  for(const p of puntos)expect(Math.abs(p.cota+.12*p.x)).toBeLessThan(.001)
  const modos = lista => new Set(lista.map(modo))
  expect(modos(vs.filter(i=>alto(i)>1))).toEqual(new Set([APOYO.RASANTE]))
  expect(modos(vs.filter(i=>alto(i)<.01))).toEqual(new Set([APOYO.PIE]))
  expect(modos(vs.filter(i=>alto(i)>.01 && alto(i)<.2))).toEqual(new Set([APOYO.SUELO]))
})

describe('la galería: dónde van los apoyos', () => {
  test('el primero y el último en las puntas, los demás parejos', () => {
    expect(apoyosDeGaleria(10, 3)).toEqual([-5, 0, 5])
    expect(apoyosDeGaleria(10, 2, 0.5)).toEqual([-4.5, 4.5])
    const xs = apoyosDeGaleria(58.4, 14, 0.17)
    const pasos = xs.slice(1).map((x, i) => x - xs[i])
    for (const p of pasos) expect(p).toBeCloseTo(pasos[0], 9)
  })

  test('el techo apoya en los capiteles: no queda luz entre el tope de los apoyos y el agua', () => {
    // sin piso alto, el techo de un agua baja hacia afuera; sobre el borde de adentro del capitel tiene que tocarlo
    const lienzo = crearLienzo()
    PARTES.galeria(lienzo.hito({ origen: { x: 0, z: 0 } }), { largo: 10, fondo: GALERIA_M, alto: ALTOS_LA_GUAIRA.galeria, subida: ALTOS_LA_GUAIRA.subida, apoyos: 3 })
    const { posiciones } = lienzo.datos()
    const ps = Array.from({ length: posiciones.length / 3 }, (_, i) => [posiciones[i * 3 + 1], posiciones[i * 3 + 2]])
    const zs = ps.map(([, z]) => z)
    const [zAfuera, zAdentro] = [Math.max(...zs), Math.min(...zs)] // los bordes del alero
    const yEn = (z0) => Math.max(...ps.filter(([, z]) => Math.abs(z - z0) < 1e-6).map(([y]) => y))
    const techo = (z) => yEn(zAfuera) + ((yEn(zAdentro) - yEn(zAfuera)) * (zAfuera - z)) / (zAfuera - zAdentro)
    const capitel = ps.filter(([y, z]) => Math.abs(y - ALTOS_LA_GUAIRA.galeria) < 1e-6 && z > 0).map(([, z]) => z)
    expect(capitel.length).toBeGreaterThan(0)
    expect(techo(Math.min(...capitel))).toBeLessThanOrEqual(ALTOS_LA_GUAIRA.galeria + 1e-3)
  })

  test('rechaza menos de dos apoyos y un frente que no los cabe', () => {
    expect(() => apoyosDeGaleria(10, 1)).toThrow(/dos apoyos/)
    expect(() => apoyosDeGaleria(10, 2.5)).toThrow(/dos apoyos/)
    expect(() => apoyosDeGaleria(1, 2, 0.5)).toThrow(/no cabe/)
  })
})

describe('las estaciones entran a HITOS', () => {
  test('cada una está una sola vez y pasa la validación', () => {
    for (const h of estaciones) expect(HITOS.filter((x) => x.id === h.id), h.id).toEqual([h])
    expect(validarHitos(estaciones, PLANO)).toEqual([])
  })
})

describe('la estación del ferrocarril de La Guaira en Caño Amarillo (#563)', () => {
  const L = LECTURAS.laGuaira

  test('el marco va girado con el edificio, unos 10° respecto del este del plano', () => {
    expect(Math.hypot(...MARCO_LA_GUAIRA.eje)).toBeCloseTo(1, 3)
    expect(grados(MARCO_LA_GUAIRA.eje)).toBeGreaterThan(9)
    expect(grados(MARCO_LA_GUAIRA.eje)).toBeLessThan(11)
  })

  test('la planta es la del plano de 1936: largo y ancho salen de las esquinas leídas', () => {
    const [so, se, ne] = L.esquinas1936
    expect(PLANTA_LA_GUAIRA.largo).toBeCloseTo(metros(so, se), 0)
    expect(PLANTA_LA_GUAIRA.ancho).toBeCloseTo(metros(se, ne), 0)
    const planta = plantaEn('estacion-la-guaira', 5).at(-1)
    for (const esquina of L.esquinas1936) expect(Math.min(...planta.map((v) => metros(v, esquina)))).toBeLessThan(1.5)
  })

  test('en pie de 1889 a 1946, y nada antes del ferrocarril', () => {
    for (const e of [1, 2]) expect(plantaEn('estacion-la-guaira', e), `época ${e}`).toEqual([])
    for (const e of [3, 4, 5, 6]) expect(dentro('estacion-la-guaira', [MARCO_LA_GUAIRA.x, MARCO_LA_GUAIRA.y], e), `época ${e}`).toBe(true)
    expect(verticesEn('estacion-la-guaira', 2)).toEqual([])
    expect(verticesEn('estacion-la-guaira', 3).length).toBeGreaterThan(0)
  })

  test('antes de 1936, el largo de Razetti: la vía del Gran Ferrocarril de 1911 pasa al oeste, fuera del edificio', () => {
    const [corta] = plantaEn('estacion-la-guaira', 4)
    const larga = plantaEn('estacion-la-guaira', 5).at(-1)
    expect(plantaEn('estacion-la-guaira', 3)).toEqual([corta])
    expect(plantaEn('estacion-la-guaira', 6)).toEqual([corta, larga]) // la corta cabe en la entera
    // el borde oeste corrido lo que se recorta, y el este en el mismo sitio
    const oesteDe = (p) => Math.min(...p.map(([x]) => x))
    const esteDe = (p) => Math.max(...p.map(([x]) => x))
    expect((oesteDe(corta) - oesteDe(larga)) * PLANO.metro).toBeCloseTo(RECORTE_OESTE_M * MARCO_LA_GUAIRA.eje[0], 1)
    expect(esteDe(corta)).toBeCloseTo(esteDe(larga), 6)
    // la punta oeste de la barra de Razetti, a menos de 2 m del borde oeste
    const [x, y] = L.razettiOeste
    const [no, so] = [...corta].sort((p, q) => p[0] - q[0]).slice(0, 2).sort((p, q) => p[1] - q[1])
    const xBorde = no[0] + ((y - no[1]) * (so[0] - no[0])) / (so[1] - no[1])
    expect(Math.abs(xBorde - x) * PLANO.metro).toBeLessThan(2)
    const [a, b] = L.viaGranFerrocarril1911
    for (let t = 0; t <= 1; t += 0.01) {
      const punto = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      expect(puntoEnPoligono(punto, corta), `${punto}`).toBe(false)
    }
    expect(verticesEn('estacion-la-guaira', 4).length).toBe(verticesEn('estacion-la-guaira', 5).length)
  })

  test('la barra roja de Razetti cae dentro; el cuerpo de Mestre, a unos 40 m (el calce de 1889)', () => {
    expect(dentro('estacion-la-guaira', L.razetti1911, 4)).toBe(true)
    const centro = [MARCO_LA_GUAIRA.x, MARCO_LA_GUAIRA.y]
    expect(metros(centro, L.mestre1889)).toBeGreaterThan(30)
    expect(metros(centro, L.mestre1889)).toBeLessThan(50)
  })

  test('no pisa la plaza, el galpón del este ni las vías del patio de ninguna época', () => {
    for (const e of [3, 4, 5, 6]) {
      expect(dentro('estacion-la-guaira', L.plaza, e)).toBe(false)
      expect(dentro('estacion-la-guaira', L.galponEste, e)).toBe(false)
    }
    const [planta] = plantaEn('estacion-la-guaira', 3)
    for (const [anio, vias] of Object.entries(VIAS['la-guaira'])) {
      for (const via of vias) for (const punto of via) expect(puntoEnPoligono(punto, planta), `${anio} ${punto}`).toBe(false)
    }
  })

  test('un piso: nada pasa del techo estimado, y la galería es más baja que el muro', () => {
    const { muro, techo, galeria, subida } = ALTOS_LA_GUAIRA
    expect(galeria + subida).toBeLessThan(muro)
    for (const e of [3, 6]) {
      const ys = verticesEn('estacion-la-guaira', e).map((i) => datos.posiciones[i * 3 + 1])
      expect(Math.max(...ys)).toBeLessThanOrEqual(muro + techo + 0.01)
    }
  })

  test('cuerpo y galerías caben en la planta y los techos son de chapa', () => {
    const [cuerpo, frente, lado] = estacionLaGuaira.partes.filter((p) => p.nace === 5)
    expect(cuerpo).toMatchObject({ tipo: 'cuerpo', techo: 'cuatro', teja: TONO.ZINC })
    expect(cuerpo.largo + GALERIA_M).toBeCloseTo(PLANTA_LA_GUAIRA.largo, 9)
    expect(cuerpo.ancho + GALERIA_M).toBeCloseTo(PLANTA_LA_GUAIRA.ancho, 9)
    expect(frente).toMatchObject({ tipo: 'galeria', largo: PLANTA_LA_GUAIRA.largo, teja: TONO.ZINC })
    expect(frente.b + GALERIA_M / 2).toBeCloseTo(PLANTA_LA_GUAIRA.ancho / 2, 9) // el borde de afuera, en el frente sur
    expect(lado.a + GALERIA_M / 2).toBeCloseTo(PLANTA_LA_GUAIRA.largo / 2, 9) // y en el lado este
  })

  test('la marca de Caño Amarillo apunta al hito y cae sobre él', () => {
    const fila = MARCAS.find((m) => m.id === 'cano-amarillo')
    expect(fila.hito).toBe('estacion-la-guaira')
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    const [marca] = normalizarMarcas([fila], { hitos: HITOS, coords })
    for (const e of [3, 4, 5, 6]) expect(dentro('estacion-la-guaira', [marca.px, marca.py], e)).toBe(true)
  })

  test('cita los planos y la foto con enlace, y dice lo que es estimado y lo que no se modela', () => {
    const { fuente, verificar } = estacionLaGuaira
    expect(fuente).toMatch(/Mestre de 1889 \(https:/)
    expect(fuente).toMatch(/Razetti de 1911 \(https:/)
    expect(fuente).toMatch(/DCN de 1936 \(https:/)
    expect(fuente).toMatch(/digitalcollections\.smu\.edu\/digital\/collection\/lat\/id\/204/)
    const texto = verificar.join(' ')
    expect(texto).toMatch(/estimad/)
    expect(texto).toMatch(/no se copia en fuentes\/imagenes/)
    expect(texto).toMatch(/Los andenes no se dibujan/)
    expect(texto).toMatch(/Gran Ferrocarril/)
  })

  test('la ficha y el dossier dicen que en 1889 y 1911 la planta va más corta por el oeste', () => {
    const { dudas } = FICHAS_OESTE['cano-amarillo']
    expect(dudas).toMatch(new RegExp(`en 1889 y 1911, ${RECORTE_OESTE_M} m más cort`))
    expect(dudas).not.toMatch(/planta del plano de 1936 en las cuatro épocas/)
    expect(readFileSync('docs/rieles-evidencia.md', 'utf8')).toMatch(new RegExp(`en 1889 y 1911, ${RECORTE_OESTE_M} m más corta por el oeste`))
  })

  test('a pie, la galería se camina: chocan el cuerpo cerrado y los postes, no el corredor', () => {
    const plantas = hitosConPlanta().filter((h) => h.id === 'estacion-la-guaira')
    const aMundo = (px, py) => coords.aMundo(px, py)
    const punto = (a, b) => { const [[px, py]] = rectanguloPx(MARCO_LA_GUAIRA, 0, 0, a, b); return coords.aMundo(px, py) }
    const { ancho } = PLANTA_LA_GUAIRA
    for (const e of [4, 5]) {
      const r = rejillaDeCasas({ vertices: new Float32Array(), techos: new Uint32Array() }, e, aMundo, plantas)
      const en = (a, b) => { const { x, z } = punto(a, b); return choca(r, x, z) }
      expect(en(0, 0), `${e}: el cuerpo`).toBe(true)
      expect(en(0, ancho / 2 - GALERIA_M / 2 - 0.4), `${e}: el corredor del frente`).toBe(false)
      expect(en(0, ancho / 2 + 2), `${e}: la calle`).toBe(false)
    }
    // el poste de la esquina sureste del frente, desde 1936
    const r = rejillaDeCasas({ vertices: new Float32Array(), techos: new Uint32Array() }, 5, aMundo, plantas)
    const [xPoste] = apoyosDeGaleria(PLANTA_LA_GUAIRA.largo, 14, 0.12 * 1.4).slice(-1)
    const poste = punto(xPoste, ancho / 2 - 0.12 * 1.4)
    expect(choca(r, poste.x, poste.z)).toBe(true)
  })
})

describe('la estación Santa Rosa del Ferrocarril Central (#564)', () => {
  const C = LECTURAS.central
  const enPie = (id, e) => plantaEn(id, e).length > 0

  test('las plantas salen de las esquinas leídas en cada plano', () => {
    const [no, ne, se, so] = C.esquinas1936
    expect(PLANTA_CENTRAL.largo).toBeCloseTo((metros(no, ne) + metros(so, se)) / 2, 0)
    expect(PLANTA_CENTRAL.ancho).toBeCloseTo((metros(no, so) + metros(ne, se)) / 2, 0)
    const [no9, ne9, se9, so9] = C.esquinas1889
    expect(PLANTA_CENTRAL_1889.largo).toBeCloseTo((metros(no9, ne9) + metros(so9, se9)) / 2, 0)
    expect(PLANTA_CENTRAL_1889.ancho).toBeCloseTo((metros(no9, so9) + metros(ne9, se9)) / 2, 0)
    for (const [esquinas, id, epoca] of [[C.esquinas1936, 'estacion-central', 5], [C.esquinas1889, 'estacion-central-1889', 3]]) {
      const [cuerpo] = plantaEn(id, epoca)
      for (const esquina of esquinas) expect(Math.min(...cuerpo.map((v) => metros(v, esquina))), `${id} ${esquina}`).toBeLessThan(2.5)
    }
  })

  test('en 1889 el edificio de Mestre; desde 1911 el de 1936; nada antes del ferrocarril', () => {
    expect([1, 2, 3, 4, 5, 6].map((e) => enPie('estacion-central-1889', e))).toEqual([false, false, true, false, false, false])
    expect([1, 2, 3, 4, 5, 6].map((e) => enPie('estacion-central', e))).toEqual([false, false, false, true, true, true])
    expect(dentro('estacion-central-1889', C.resalto1889, 3)).toBe(true)
    for (const e of [4, 5, 6]) {
      expect(dentro('estacion-central', C.resalto1936, e), `época ${e}`).toBe(true)
      expect(dentro('estacion-central', C.anexo1936, e)).toBe(false)
      expect(dentro('estacion-central', C.barraEste1936, e)).toBe(false)
    }
    expect(verticesEn('estacion-central-1889', 2)).toEqual([])
    expect(verticesEn('estacion-central-1889', 4)).toEqual([])
    expect(verticesEn('estacion-central', 3)).toEqual([])
    expect(verticesEn('estacion-central', 4).length).toBeGreaterThan(0)
  })

  test('el edificio rojo del oeste de Razetti cae a unos 13 m, dentro del calce de 1911', () => {
    const d = metros([MARCO_CENTRAL.x, MARCO_CENTRAL.y], C.razetti1911)
    expect(d).toBeGreaterThan(10)
    expect(d).toBeLessThan(19.58) // el máximo del calce de 1911 dejando uno fuera
  })

  test('la vista de 1888 distingue el pabellón con torre y el andén abierto del pórtico posterior', () => {
    const alturas = (id, e) => verticesEn(id, e).map(i => datos.posiciones[i * 3 + 1])
    expect(Math.max(...alturas('estacion-central-1889', 3))).toBeGreaterThan(13)
    expect(estacionCentral1889.partes.find(p => p.tipo === 'galeria')).toMatchObject({ giro: Math.PI, piso: 0 })
    expect(Math.max(...alturas('estacion-central', 5))).toBeLessThanOrEqual(12.01)
    expect(estacionCentral.partes.find(p => p.tipo === 'galeria')).toMatchObject({ apoyos: COLUMNAS_CENTRAL, piso: ALTOS_CENTRAL.alto })
  })

  test('las vías del patio no entran en el edificio de su época', () => {
    for (const [anio, id, epoca] of [['1889', 'estacion-central-1889', 3], ['1936', 'estacion-central', 5]]) {
      const plantas = plantaEn(id, epoca)
      for (const via of VIAS.central[anio]) {
        for (const punto of via) expect(plantas.some((p) => puntoEnPoligono(punto, p)), `${anio} ${punto}`).toBe(false)
      }
    }
  })

  test('la estación del Central tiene una marca por época, sobre el edificio de esa época, y nunca dos a la vez (#601)', () => {
    // Arrange: las dos marcas de la estación, con vidas que no se pisan
    const filas = MARCAS.filter((m) => ['fc-central', 'estacion-central-1889'].includes(m.id))
    const marcas = normalizarMarcas(filas, { hitos: HITOS, coords })
    const de = (id) => marcas.find((m) => m.id === id)

    // Act / Assert: en 1889, la de Mestre sobre su planta; desde 1911, la de 1936 sobre la suya
    expect(filas.map((f) => [f.id, f.hito]).sort()).toEqual([['estacion-central-1889', 'estacion-central-1889'], ['fc-central', 'estacion-central']])
    expect([de('estacion-central-1889').nace, de('estacion-central-1889').muere]).toEqual([3, 4])
    expect([de('fc-central').nace, de('fc-central').muere]).toEqual([4, 0])
    for (const e of [3, 4, 5, 6]) {
      const vivas = marcas.filter((m) => m.nace <= e && (m.muere === 0 || e < m.muere))
      expect(vivas, `época ${e}`).toHaveLength(1)
      const [m] = vivas
      expect(dentro(m.hito, [m.px, m.py], e), `${m.id} en la época ${e}`).toBe(true)
    }
    // el punto de 1936 sigue donde estaba: las rutas del tren y el calce no se mueven
    expect([de('fc-central').px, de('fc-central').py]).toEqual([13337, 7690])
  })

  test('el límite R9 «punto fuera del antecedente» de fc-central en 1889 ya no hace falta (#601)', () => {
    const limites = JSON.parse(readFileSync(new URL('../../specs/reglas/limites-1889.json', import.meta.url), 'utf8')).marcas
    expect(limites.filter((l) => l.elemento === 'fc-central' || l.elemento === 'estacion-central-1889')).toEqual([])
  })

  test('cita los planos, Gómez y la FAC con enlace, y dice lo que es estimado y lo que no se modela', () => {
    expect(estacionCentral1889.fuente).toMatch(/Mestre de 1889 \(https:/)
    for (const re of [/Razetti de 1911 \(https:/, /DCN de 1936 \(https:/]) expect(estacionCentral.fuente).toMatch(re)
    for (const h of [estacionCentral1889, estacionCentral]) {
      for (const re of [/hanniagomez\.blogspot\.com/, /fundaayc\.com\/2018/]) expect(h.fuente).toMatch(re)
      const texto = h.verificar.join(' ')
      expect(texto).toMatch(/estimad/)
      expect(texto).toMatch(/sin licencia, solo consulta/)
      expect(texto).toMatch(/no se modela/)
      expect(texto).toMatch(/Quebrada Honda/)
    }
    expect(estacionCentral1889.fuente).toMatch(/Tesis_Carmen_Adams_V_II/)
  })

  test('a pie, el pórtico se camina: chocan el cuerpo y las columnas, no el corredor bajo el piso alto', () => {
    const vacio = { vertices: new Float32Array(), techos: new Uint32Array() }
    const casos = [['estacion-central', 5, MARCO_CENTRAL, PLANTA_CENTRAL]]
    for (const [id, e, marco, { largo, ancho, resalto }] of casos) {
      const plantas = hitosConPlanta().filter((h) => h.id === id)
      const r = rejillaDeCasas(vacio, e, (px, py) => coords.aMundo(px, py), plantas)
      const en = (a, b) => { const [[px, py]] = rectanguloPx(marco, 0, 0, a, b); const { x, z } = coords.aMundo(px, py); return choca(r, x, z) }
      const a0 = resalto.a ?? 0
      const radio = 0.3 * 1.4
      const xs = apoyosDeGaleria(resalto.largo, COLUMNAS_CENTRAL, radio)
      expect(en(0, 0), `${id}: el cuerpo`).toBe(true)
      expect(en(a0 + (xs[1] + xs[2]) / 2, ancho / 2 + resalto.fondo / 2), `${id}: el corredor entre columnas`).toBe(false)
      expect(en(a0 + xs[1], ancho / 2 + resalto.fondo - radio), `${id}: una columna`).toBe(true)
      expect(en(largo / 2 + 3, 0), `${id}: afuera`).toBe(false)
    }
  })
})

describe('el informe de 1891 en las notas de la estación de La Guaira (#762)', () => {
  test('no lo da por «no cotejado»: el catálogo de rieles registra el cotejo de su transcripción', () => {
    // Arrange
    const rieles = JSON.parse(readFileSync(new URL('../../docs/evidencias/rieles.json', import.meta.url), 'utf8'))
    const notas = estacionLaGuaira.verificar.filter((v) => /informe de 1891/.test(v))
    // Act
    const desfasadas = notas.filter((v) => /no cotejad/i.test(v))
    // Assert
    expect(rieles.fuentes.gfv1891.nota).toMatch(/Se cotejó/)
    expect(notas.length).toBeGreaterThan(0)
    expect(desfasadas).toEqual([])
  })
})
