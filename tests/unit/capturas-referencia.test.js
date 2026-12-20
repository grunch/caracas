import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { PILOTO_COLONIAL } from '../../src/detalle-colonial-plan.js'
import {
  CAMARAS, EPOCAS, ESCENAS, MANZANAS_PILOTO, MATRIZ, MODOS, PRIORITARIAS, armarManifiesto, avisosDeToma, centroide, compararManifiestos,
  compararPixeles, crearAleatorio, entradaDeManifiesto, entradaFallida, esquinaMasCercana, estadisticasDeImagen, existeEn,
  guionDeSemilla, leerArgumentos, nombreDeArchivo, parametrosDeUrl, planDeTomas, resolverEscena, vistaDeCamara, yawHacia,
} from '../../tools/capturas-referencia-lib.mjs'

// #824 (T82.G00.5): las cámaras fijas de referencia y su manifiesto. Lo que se prueba aquí es la cuenta pura; el
// navegador lo pone tests/e2e/capturas-referencia.mjs y lo prueba tests/e2e/capturas-referencia.spec.js.

const coords = crearCoords({ ancho: 20000, alto: 16000, metro: 0.5, plaza: [8968.2, 6839] })
// las marcas como las deja normalizarMarcas (src/marcas.js): en metros del mundo, con su vida
const MARCAS = [
  { id: 'plaza-bolivar', x: -2, z: -2.25, nace: 1, muere: 0, fuente: 'P36' },
  { id: 'la-pastora', x: -427.6, z: -986.5, nace: 1, muere: 0, fuente: 'P36' },
  { id: 'el-paraiso', x: -1234.1, z: 1630.5, nace: 4, muere: 0, fuente: 'P11' },
  { id: 'cano-amarillo', x: -989.1, z: -149, nace: 3, muere: 0, fuente: 'P89' },
  { id: 'puente-hierro', x: 235.35, z: 1301.4, nace: 3, muere: 0, fuente: 'P89' },
]
const resolver = (id) => resolverEscena(ESCENAS.find((e) => e.id === id), { aMundo: coords.aMundo, marcas: MARCAS })
const cerca = (a, b, eps = 1e-9) => Math.abs(a - b) < eps

describe('las cámaras y las escenas fijas', () => {
  test('hay cuatro cámaras: aérea, oblicua, intermedia y a pie, de más lejos a más cerca', () => {
    // Arrange
    const orbitales = ['aerea', 'oblicua', 'intermedia'].map((n) => CAMARAS[n])

    // Act
    const nombres = Object.keys(CAMARAS)

    // Assert
    expect(nombres).toEqual(['aerea', 'oblicua', 'intermedia', 'a-pie'])
    expect(orbitales.every((c) => c.tipo === 'orbital')).toBe(true)
    expect(orbitales.map((c) => c.dist)).toEqual([...orbitales.map((c) => c.dist)].sort((a, b) => b - a))
    expect(orbitales.map((c) => c.pitch)).toEqual([...orbitales.map((c) => c.pitch)].sort((a, b) => b - a))
    expect(CAMARAS['a-pie'].tipo).toBe('a-pie')
    expect(Object.isFrozen(CAMARAS) && Object.isFrozen(CAMARAS.aerea)).toBe(true)
  })

  test('se empieza por La Torre, U1772-0080 y U1772-0205', () => {
    expect(PRIORITARIAS).toEqual(['la-torre', 'u1772-0080', 'u1772-0205'])
    expect(ESCENAS.find((e) => e.id === 'la-torre').manzana).toBe('U1772-0095')
  })

  test('las manzanas son las del piloto colonial (src/detalle-colonial-plan.js)', () => {
    expect(Object.fromEntries(PILOTO_COLONIAL.map((m) => [m.id, m.poligono]))).toEqual(MANZANAS_PILOTO)
  })

  test('las seis épocas de la línea de tiempo, 1946 incluida y 1578 fuera', () => {
    expect(EPOCAS.map((e) => e.año)).toEqual([1772, 1843, 1889, 1911, 1936, 1946])
    expect(EPOCAS.map((e) => e.indice)).toEqual([1, 2, 3, 4, 5, 6])
  })

  test('cada fila de la matriz del proyecto tiene escenas o dice por qué no las tiene', () => {
    // Arrange
    const ids = new Set(ESCENAS.map((e) => e.id))

    // Act
    const sinCobertura = MATRIZ.filter((f) => !f.escenas.length && !f.noCubierto)
    const desconocidas = MATRIZ.flatMap((f) => f.escenas).filter((id) => !ids.has(id))
    const huerfanas = ESCENAS.filter((e) => !MATRIZ.some((f) => f.escenas.includes(e.id)))

    // Assert
    expect(MATRIZ).toHaveLength(7)
    expect(sinCobertura).toEqual([])
    expect(desconocidas).toEqual([])
    expect(huerfanas).toEqual([])
  })
})

describe('la geometría de las escenas', () => {
  test('el centroide de un cuadrado es su centro y el de un polígono, el de su área', () => {
    expect(centroide([[0, 0], [10, 0], [10, 10], [0, 10]])).toEqual([5, 5])
    // un triángulo rectángulo: el centroide del área es el promedio de los vértices
    const [x, y] = centroide([[0, 0], [9, 0], [0, 6]])
    expect(cerca(x, 3) && cerca(y, 2)).toBe(true)
  })

  test('la esquina más cercana a un punto', () => {
    expect(esquinaMasCercana([[0, 0], [10, 0], [10, 10], [0, 10]], [12, 11])).toEqual([10, 10])
  })

  test('yawHacia mira en la dirección de la cámara orbital: (−sen yaw, −cos yaw)', () => {
    // hacia el norte (−z) es yaw 0; hacia el este (+x), −π/2
    expect(yawHacia({ x: 0, z: 10 }, { x: 0, z: 0 })).toBeCloseTo(0)
    expect(yawHacia({ x: 0, z: 0 }, { x: 10, z: 0 })).toBeCloseTo(-Math.PI / 2)
  })

  test('La Torre: el objetivo es el centro de la manzana y la esquina, la que mira a la plaza', () => {
    // Act
    const torre = resolver('la-torre')

    // Assert: el vértice suroeste de U1772-0095 (src/hitos/datos/la-torre.js), al noreste de la plaza
    expect(torre.esquina.x).toBeCloseTo((9094.898 - 8968.2) * 0.5, 6)
    expect(torre.esquina.z).toBeCloseTo((6749.251 - 6839) * 0.5, 6)
    expect(torre.objetivo.x).toBeGreaterThan(torre.esquina.x)
    expect(torre.objetivo.z).toBeLessThan(torre.esquina.z)
    expect(torre.vida).toMatchObject({ nace: 1, muere: 0 })
  })

  test('una escena con marca toma de ella el lugar y la vida', () => {
    // Act
    const paraiso = resolver('el-paraiso')

    // Assert
    expect(paraiso.objetivo).toEqual({ x: -1234.1, z: 1630.5 })
    expect(paraiso.vida).toMatchObject({ nace: 4, muere: 0 })
    expect(paraiso.vida.fuente).toContain('el-paraiso')
  })

  test('una marca que falta es un error, no una escena en el origen', () => {
    expect(() => resolverEscena(ESCENAS.find((e) => e.id === 'el-paraiso'), { aMundo: coords.aMundo, marcas: [] }))
      .toThrow(/el-paraiso/)
  })

  test('las cámaras orbitales miran al objetivo con la distancia y la inclinación de su tipo', () => {
    // Arrange
    const torre = resolver('la-torre')

    // Act
    const vista = vistaDeCamara(torre, 'oblicua')

    // Assert
    expect(vista).toEqual({ x: torre.objetivo.x, z: torre.objetivo.z, dist: CAMARAS.oblicua.dist, yaw: torre.yaw, pitch: CAMARAS.oblicua.pitch })
  })

  test('a pie, se para afuera de la esquina, del lado de la plaza, mirando la manzana', () => {
    // Arrange
    const torre = resolver('la-torre')

    // Act
    const pie = vistaDeCamara(torre, 'a-pie')

    // Assert: más lejos del centro de la manzana que la esquina, a `alejamiento` metros de ella
    const d = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
    expect(d(pie, torre.objetivo)).toBeGreaterThan(d(torre.esquina, torre.objetivo))
    expect(d(pie, torre.esquina)).toBeCloseTo(CAMARAS['a-pie'].alejamiento, 6)
    expect(pie.yaw).toBeCloseTo(yawHacia(pie, torre.objetivo), 9)
  })

  test('a pie, sin esquina, se aleja del objetivo hacia atrás de la mirada', () => {
    // Arrange: yaw 0 mira al norte; atrás es el sur (+z)
    const plaza = { ...resolver('plaza-bolivar'), yaw: 0 }

    // Act
    const pie = vistaDeCamara(plaza, 'a-pie')

    // Assert
    expect(pie.x).toBeCloseTo(plaza.objetivo.x, 9)
    expect(pie.z).toBeCloseTo(plaza.objetivo.z + CAMARAS['a-pie'].alejamiento, 9)
    expect(pie.yaw).toBe(0)
  })

  test('una escena puede ajustar una cámara (el valle se mira de mucho más lejos)', () => {
    // Act
    const valle = resolver('valle')

    // Assert
    expect(vistaDeCamara(valle, 'aerea').dist).toBeGreaterThan(5000)
    expect(vistaDeCamara(valle, 'aerea').pitch).toBe(valle.ajustes.aerea.pitch)
  })

  test('una cámara desconocida es un error', () => {
    expect(() => vistaDeCamara(resolver('la-torre'), 'satelite')).toThrow(/satelite/)
  })
})

describe('qué se captura', () => {
  test('existeEn sigue la vida de las marcas: nace incluida, muere excluida, 0 es nunca', () => {
    expect(existeEn({ nace: 4, muere: 0 }, 3)).toBe(false)
    expect(existeEn({ nace: 4, muere: 0 }, 4)).toBe(true)
    expect(existeEn({ nace: 1, muere: 5 }, 5)).toBe(false)
    expect(existeEn({ nace: 1, muere: 5 }, 6)).toBe(false)
  })

  test('el plan marca la escena que no existe en una época, con el motivo, y no la captura', () => {
    // Arrange
    const escenas = [resolver('el-paraiso')]

    // Act
    const plan = planDeTomas({ escenas, camaras: ['aerea'], epocas: EPOCAS, modos: ['color'] })

    // Assert
    expect(plan).toHaveLength(6)
    expect(plan.filter((t) => t.existe).map((t) => t.epoca.año)).toEqual([1911, 1936, 1946])
    const en1889 = plan.find((t) => t.epoca.año === 1889)
    expect(en1889.existe).toBe(false)
    expect(en1889.motivo).toMatch(/1911/)
  })

  test('el plan marca la cámara que una escena no tiene (el valle no se ve a pie)', () => {
    // Act
    const plan = planDeTomas({ escenas: [resolver('valle')], camaras: ['a-pie'], epocas: [EPOCAS[0]], modos: ['color'] })

    // Assert
    expect(plan[0]).toMatchObject({ existe: false, camara: 'a-pie' })
    expect(plan[0].motivo).toBeTruthy()
  })

  test('el plan va por modo y por época, para cambiar lo menos posible entre tomas', () => {
    // Act
    const plan = planDeTomas({ escenas: [resolver('la-torre'), resolver('u1772-0080')], camaras: ['aerea', 'a-pie'], epocas: EPOCAS.slice(0, 2), modos: ['tinta', 'color'] })

    // Assert
    expect(plan).toHaveLength(16)
    expect(plan.slice(0, 4).every((t) => t.modo === 'tinta' && t.epoca.año === 1772)).toBe(true)
    expect(new Set(plan.map((t) => t.id)).size).toBe(16)
    expect(plan[0].archivo).toBe(nombreDeArchivo(plan[0]))
  })

  test('el nombre de archivo lleva año, modo, escena y cámara', () => {
    expect(nombreDeArchivo({ epoca: { año: 1946 }, modo: 'color', escena: 'la-torre', camara: 'a-pie' }))
      .toBe('1946-color-la-torre-a-pie.png')
  })
})

describe('los argumentos y la URL', () => {
  test('por omisión: las tres manzanas prioritarias, las cuatro cámaras, las seis épocas y color', () => {
    // Act
    const o = leerArgumentos([])

    // Assert
    expect(o.escenas).toEqual(PRIORITARIAS)
    expect(o.camaras).toEqual(Object.keys(CAMARAS))
    expect(o.años).toEqual([1772, 1843, 1889, 1911, 1936, 1946])
    expect(o.modos).toEqual(['color'])
    expect(o).toMatchObject({ ancho: 1280, alto: 800, perfil: 'completo', gpu: false, semilla: 1 })
  })

  test('lee cada opción', () => {
    // Act
    const o = leerArgumentos(['--url', 'http://x/', '--carpeta', '/tmp/c', '--escenas', 'todas', '--camaras', 'aerea,a-pie',
      '--años', '1772,1946', '--modos', 'tinta,hoy', '--ancho', '640', '--alto', '400', '--perfil', 'liviano', '--gpu',
      '--semilla', '7', '--sin-recurso', '**/arboles.bin', '--parametros', 'detallecasas=1', '--interfaz'])

    // Assert
    expect(o.escenas).toEqual(ESCENAS.map((e) => e.id))
    expect(o).toMatchObject({
      url: 'http://x/', carpeta: '/tmp/c', camaras: ['aerea', 'a-pie'], años: [1772, 1946], modos: ['tinta', 'hoy'],
      ancho: 640, alto: 400, perfil: 'liviano', gpu: true, semilla: 7, sinRecurso: ['**/arboles.bin'],
      parametros: 'detallecasas=1', interfaz: true,
    })
  })

  test('rechaza lo desconocido en vez de capturar otra cosa', () => {
    expect(() => leerArgumentos(['--escenas', 'la-torre,catedral'])).toThrow(/catedral/)
    expect(() => leerArgumentos(['--camaras', 'dron'])).toThrow(/dron/)
    expect(() => leerArgumentos(['--años', '1578'])).toThrow(/1578/)
    expect(() => leerArgumentos(['--modos', 'sepia'])).toThrow(/sepia/)
    expect(() => leerArgumentos(['--perfil', 'ultra'])).toThrow(/ultra/)
    expect(() => leerArgumentos(['--semilla', 'x'])).toThrow(/semilla/)
    expect(() => leerArgumentos(['--ancho', '0'])).toThrow(/ancho/)
    expect(() => leerArgumentos(['--rapido'])).toThrow(/--rapido/)
    expect(() => leerArgumentos(['--url'])).toThrow(/--url/)
  })

  test('la URL fuerza el perfil y apaga intro, service worker y animación', () => {
    // Act
    const completo = parametrosDeUrl({ perfil: 'completo' })
    const liviano = parametrosDeUrl({ perfil: 'liviano', parametros: 'detallecasas=1' })

    // Assert
    expect(completo).toBe('?capture&sinintro&planos&sinsw&pesado')
    expect(liviano).toBe('?capture&sinintro&planos&sinsw&liviano&detallecasas=1')
  })
})

describe('la semilla', () => {
  test('la misma semilla da la misma serie y otra semilla, otra', () => {
    // Act
    const a = crearAleatorio(1)
    const b = crearAleatorio(1)
    const c = crearAleatorio(2)
    const serieA = [a(), a(), a()]

    // Assert
    expect([b(), b(), b()]).toEqual(serieA)
    expect([c(), c(), c()]).not.toEqual(serieA)
    expect(serieA.every((v) => v >= 0 && v < 1)).toBe(true)
  })

  test('el guion que se inyecta en la página reemplaza Math.random por esa misma serie', () => {
    // Arrange
    const ventana = { Math: { random: () => 0.5 } }

    // Act
    new Function('window', guionDeSemilla(3))(ventana) // eslint-disable-line no-new-func
    const esperado = crearAleatorio(3)

    // Assert
    expect([ventana.Math.random(), ventana.Math.random()]).toEqual([esperado(), esperado()])
  })
})

describe('las imágenes y los avisos', () => {
  const imagen = (pixeles) => Uint8Array.from(pixeles.flatMap(([r, g, b]) => [r, g, b, 255]))

  test('una imagen de un solo color es vacía; una con ciudad, no', () => {
    // Arrange
    const lisa = imagen(Array.from({ length: 100 }, () => [200, 190, 170]))
    const ciudad = imagen(Array.from({ length: 100 }, (_, i) => (i % 3 ? [200, 80, 40] : [240, 230, 210])))

    // Act
    const a = estadisticasDeImagen(lisa)
    const b = estadisticasDeImagen(ciudad)

    // Assert
    expect(a.vacia).toBe(true)
    expect(a.fraccionDominante).toBe(1)
    expect(b.vacia).toBe(false)
  })

  test('avisa del recurso ausente, la carga sin terminar, la ola y la escena vacía', () => {
    // Arrange
    const carga = { listo: true, casasListas: false, olaTerminada: false, pendientes: 2, fallidos: ['404 http://x/datos/arboles.bin'] }

    // Act
    const avisos = avisosDeToma({ carga, imagen: { vacia: true, fraccionDominante: 0.99 } })

    // Assert
    expect(avisos.map((a) => a.tipo)).toEqual(['incompleta', 'incompleta', 'incompleta', 'incompleta', 'vacia'])
    expect(avisos[0].detalle).toContain('arboles.bin')
  })

  test('sin problemas, sin avisos', () => {
    const carga = { listo: true, casasListas: true, olaTerminada: true, pendientes: 0, fallidos: [] }
    expect(avisosDeToma({ carga, imagen: { vacia: false } })).toEqual([])
  })

  test('compararPixeles cuenta los píxeles que pasan la tolerancia', () => {
    // Arrange
    const a = imagen([[10, 10, 10], [20, 20, 20], [30, 30, 30], [40, 40, 40]])
    const b = imagen([[10, 10, 10], [22, 20, 20], [30, 30, 90], [40, 40, 40]])

    // Act
    const exacta = compararPixeles(a, b)
    const tolerante = compararPixeles(a, b, { tolerancia: 2 })

    // Assert
    expect(exacta).toEqual({ iguales: false, distintos: 2, fraccion: 0.5, maxDiferencia: 60 })
    expect(tolerante).toEqual({ iguales: false, distintos: 1, fraccion: 0.25, maxDiferencia: 60 })
    expect(compararPixeles(a, a).iguales).toBe(true)
    expect(() => compararPixeles(a, a.slice(4))).toThrow(/tamaño/)
  })
})

describe('el manifiesto', () => {
  const toma = {
    id: '1946-color-la-torre-aerea', escena: 'la-torre', camara: 'aerea', modo: 'color', epoca: { indice: 6, año: 1946 },
    archivo: '1946-color-la-torre-aerea.png', existe: true, vista: { x: 1, z: 2, dist: 600, yaw: 0.3, pitch: 1.45 },
  }
  const estado = {
    plano: { base: 'plano/1936/8192.webp', epoca: 'plano/1946/chico.webp' }, posicion: [1, 600, 2], objetivo: [1, 0, 2],
    fov: 35, resolucion: { ancho: 1280, alto: 800, dpr: 1 }, perfil: { calidad: 'completo', parametros: '' }, epoca: 6, aPie: null,
  }
  const carga = { listo: true, casasListas: true, olaTerminada: true, pendientes: 0, fallidos: [], esperaMs: 1234 }

  test('cada toma guarda plano, posición, objetivo, FOV, resolución, perfil, modo, época, semilla y carga', () => {
    // Act
    const e = entradaDeManifiesto({ toma, estado, carga, imagen: { vacia: false, fraccionDominante: 0.3 }, semilla: 1 })

    // Assert
    for (const campo of ['plano', 'posicion', 'objetivo', 'fov', 'resolucion', 'perfil', 'modo', 'epoca', 'semilla', 'carga']) {
      expect(e).toHaveProperty(campo)
    }
    expect(e.epoca).toEqual({ indice: 6, año: 1946 })
    expect(e.avisos).toEqual([])
  })

  test('una época que el sitio no puso es un error: no se rotula 1946 lo que es 1936', () => {
    expect(() => entradaDeManifiesto({ toma, estado: { ...estado, epoca: 5 }, carga, imagen: { vacia: false }, semilla: 1 }))
      .toThrow(/1946/)
  })

  test('el resumen cuenta capturadas, no aplica, vacías e incompletas', () => {
    // Arrange
    const buena = entradaDeManifiesto({ toma, estado, carga, imagen: { vacia: false }, semilla: 1 })
    const vacia = { ...buena, id: 'b', avisos: [{ tipo: 'vacia', detalle: '' }] }
    const incompleta = { ...buena, id: 'c', avisos: [{ tipo: 'incompleta', detalle: '' }, { tipo: 'vacia', detalle: '' }] }
    const noAplica = { id: 'd', existe: false, motivo: 'no existe' }

    // Act
    const m = armarManifiesto({ meta: { revision: 'abc', release: 'datos-x' }, tomas: [buena, vacia, incompleta, noAplica] })

    // Assert
    expect(m.resumen).toEqual({ tomas: 4, capturadas: 3, noAplica: 1, vacias: 2, incompletas: 1 })
    expect(m.version).toBe(1)
    expect(m.revision).toBe('abc')
  })

  test('una toma que el sitio no pudo poner queda incompleta, sin imagen, con el error', () => {
    // Act
    const e = entradaFallida({ toma, error: 'no llegó: la época de 1946 en el shader', carga })
    const m = armarManifiesto({ meta: {}, tomas: [e] })

    // Assert
    expect(e).toMatchObject({ id: toma.id, existe: true, archivo: null, modo: 'color', epoca: toma.epoca })
    expect(e.avisos).toEqual([{ tipo: 'incompleta', detalle: 'no se pudo capturar: no llegó: la época de 1946 en el shader' }])
    expect(m.resumen).toEqual({ tomas: 1, capturadas: 0, noAplica: 0, vacias: 0, incompletas: 1 })
  })

  test('dos manifiestos con los mismos parámetros no tienen diferencias; un FOV distinto, sí', () => {
    // Arrange
    const a = armarManifiesto({ meta: {}, tomas: [entradaDeManifiesto({ toma, estado, carga, imagen: { vacia: false }, semilla: 1 })] })
    const b = armarManifiesto({ meta: {}, tomas: [entradaDeManifiesto({ toma, estado: { ...estado }, carga: { ...carga, esperaMs: 99 }, imagen: { vacia: false }, semilla: 1 })] })
    const c = armarManifiesto({ meta: {}, tomas: [entradaDeManifiesto({ toma, estado: { ...estado, fov: 60 }, carga, imagen: { vacia: false }, semilla: 1 })] })

    // Act
    const iguales = compararManifiestos(a, b)
    const distintos = compararManifiestos(a, c)

    // Assert
    expect(iguales).toEqual([])
    expect(distintos).toEqual([{ id: toma.id, campo: 'fov', a: 35, b: 60 }])
  })

  test('una toma que falta en una corrida es una diferencia', () => {
    const a = armarManifiesto({ meta: {}, tomas: [entradaDeManifiesto({ toma, estado, carga, imagen: { vacia: false }, semilla: 1 })] })
    const vacio = armarManifiesto({ meta: {}, tomas: [] })
    expect(compararManifiestos(a, vacio)).toEqual([{ id: toma.id, campo: 'toma', a: 'presente', b: 'ausente' }])
  })
})

test('MODOS: tinta, color y hoy', () => {
  expect(MODOS).toEqual(['tinta', 'color', 'hoy'])
})

test('el silencio de red no alcanza si faltan objetos, el plano o el estado de carga', () => {
  const carga = { listo: false, casasListas: true, olaTerminada: true, pendientes: 0, fallidos: [],
    hitos: false, arboles: false, planoAlDia: false, planoCorrecto: false, estable: false }
  const avisos = avisosDeToma({ carga, imagen: { vacia: false } })
  expect(avisos).toHaveLength(6)
  expect(avisos.every(a => a.tipo === 'incompleta')).toBe(true)
})

test('el comparador omite PNG de escenas que aún no existen y comprueba los demás', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'capturas-referencia-'))
  try {
    cpSync('docs/capturas/capturas-referencia', carpeta, { recursive: true })
    const ruta = join(carpeta, 'manifiesto.json')
    const datos = JSON.parse(readFileSync(ruta, 'utf8'))
    datos.tomas.push({ id: '1772-color-el-paraiso-oblicua', existe: false, archivo: 'ausente.png' })
    writeFileSync(ruta, JSON.stringify(datos))
    const salida = execFileSync(process.execPath, ['tests/e2e/capturas-referencia-comparar.mjs', carpeta, carpeta], { encoding: 'utf8' })
    expect(salida).toContain('igual 1936-color-la-torre-a-pie')
    expect(salida).toContain('las dos corridas coinciden')
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
})
