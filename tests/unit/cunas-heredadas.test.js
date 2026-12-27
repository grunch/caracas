import { afterEach, expect, test, vi } from 'vitest'

// Ejecutar los tres pasos de retiro sobre informes sintéticos en memoria.
// La geometría ya está recortada, sin hitos ni aperturas que cambien las parcelas.
const archivos = vi.hoisted(() => new Map())
vi.mock('../../src/hitos/plantas.js', () => ({ hitosConPlanta: () => [] }))
vi.mock('../../src/hitos/datos/index.js', () => ({ HITOS: [] }))
vi.mock('node:fs/promises', () => ({
  readFile: ruta => {
    if (!archivos.has(ruta)) throw new Error(`Falta la entrada de prueba ${ruta}`)
    return archivos.get(ruta)
  },
  mkdir: () => {},
  writeFile: (ruta, contenido) => archivos.set(ruta, contenido),
}))
vi.mock('node:child_process', () => ({
  spawnSync: (_, [paso], { input }) => {
    const { manzanas } = JSON.parse(input)
    const resultado = paso.endsWith('retiro_manzanas.py') ? manzanas
      : paso.endsWith('hitos_manzanas.py') ? { decisiones: manzanas.map(({id}) => ({id, retirar:false})) }
      : paso.endsWith('solar_hitos.py') ? { manzanas:[], recortes:[], solares:[], ocupados:[] }
      : paso.endsWith('plazas_manzanas.py') ? { manzanas:[], aperturas:[] }
      : []
    return { status:0, stdout:JSON.stringify(resultado) }
  },
}))
vi.mock('../../tools/manzanas-completas.mjs', () => ({
  techosDeHitos: () => [],
  espacial: (_, { manzanas }) => manzanas.map(m => ({
    ...m, casas: m.casas.map(c => ({ ...c, huella:m.limite })), arboles:[],
  })),
}))

const argv = process.argv
afterEach(() => {
  process.argv = argv
  vi.restoreAllMocks()
  archivos.clear()
})

const guardar = (ruta, valor) => archivos.set(ruta, JSON.stringify(valor))
const informe = año => JSON.parse(archivos.get(`${año}/manzanas-${año}-informe.json`))
const parcela = (id, x) => {
  const poligono = [[x,0],[x+20,0],[x+20,20],[x,20]]
  return { id, poligono, limite:poligono, cantidadCasas:1, distancia:100 }
}
const cuna = { ...parcela('V1772-00000-00000-0-0', 0), limite:[[0,0],[20,20],[0,20]] }
const vecina = parcela('U1772-0001', 40)
const nueva1843 = parcela('U1843-0001', 80)
const nueva1889 = parcela('M1889-0001', 120)

async function retirar(año, anterior, manzanas) {
  guardar(`fuentes/derivados/epocas/manzanas-${año}-informe.json`, { manzanas })
  vi.resetModules()
  if (año === 1772) {
    process.argv = ['node', 'retiro', 'ciudad.json', 'arboles.bin', '1772']
    await import('../../tools/retiro-manzanas-1772.mjs')
  } else {
    process.argv = ['node', 'retiro', String(año), String(anterior), String(año)]
    await import('../../tools/retiro-manzanas-epoca.mjs')
  }
  return informe(año).manzanas.map(m => m.id)
}

test.each([false, true])('las ampliaciones respetan los descartes de 1772 (informe antiguo: %s)', async antiguo => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  guardar('ciudad.json', { vertices:[], techos:[], vida:[], historia:[] })
  archivos.set('arboles.bin', Buffer.alloc(0))
  guardar('fuentes/derivados/1936/mosaico.json', { metro:.5 })
  guardar('fuentes/derivados/1936/tramos.json', { tramos:[] })
  guardar('src/manzanas/retiro-1772-piloto.json', {})
  guardar('tools/geo/referencias/1772-calles-1936.json', { tramos:[{ medible:true, puntos:[[0,100],[100,100]] }] })
  guardar('tools/geo/referencias/1772-cauces.json', { reserva:[], agua_1936:[] })
  for (const referencia of ['1772-unidades','1843-manzanas','1889-plazas']) guardar(`tools/geo/referencias/${referencia}.json`, { unidades:[] })

  const base = antiguo ? [vecina] : [cuna, vecina]
  expect(await retirar(1772, null, base)).toEqual([vecina.id])
  if (antiguo) guardar('1772/manzanas-1772-informe.json', { manzanas:informe(1772).manzanas })
  expect(await retirar(1843, 1772, [...base, nueva1843])).toEqual([vecina.id, nueva1843.id])
  expect(await retirar(1889, 1843, [...base, nueva1843, nueva1889])).toEqual([vecina.id, nueva1843.id, nueva1889.id])
}, 60_000)
