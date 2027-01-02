// node tests/e2e/arbolado.mjs URL carpeta [vistas.json]
// Árboles de calles y patios vistos de cerca en las seis épocas, en Alto y con la GPU: a pie, de cara al sol, a 34 m y desde
// el mapa. Sin `vistas.json` busca árboles a los que se llega caminando y guarda sus cámaras en la carpeta. Con él repite
// esas mismas cámaras en otra versión. Sale con error si la consola se queja o si hay un árbol al lado y no llegan sus hojas.
import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { abrirPagina, argumentosDeChromium, esperarDetalle, ponerCamara, ponerEpocaDeToma, ponerModo, prepararSitio } from './capturas-referencia-pagina.mjs'

const [url, salida, fijas] = process.argv.slice(2)
const EPOCAS = [[1, 1772], [2, 1843], [3, 1889], [4, 1911], [5, 1936], [6, 1946]]
const POR_EPOCA = 2
const SE_LLEGA = [5, 17] // m: a qué distancia del árbol tiene que quedar quien camina hacia él
await mkdir(salida, { recursive: true })
const navegador = await chromium.launch({ args: argumentosDeChromium(true) })
const errores = [], hechas = []

/** Los árboles de la época que dan una buena toma, repartidos por la ciudad. */
const candidatos = (p) => p.evaluate(() => {
  const epoca = window.lab.ciudad.U.uEpocaA.value, lista = []
  for (const g of window.lab.arboles.userData.grupos) {
    if (g.silvestre || g.nace > epoca || (g.muere && epoca >= g.muere)) continue
    const a = g.cerca.instanceMatrix.array
    for (let i = 0; i < g.cuantos; i++) {
      const [x, z, r] = [a[i * 16 + 12], a[i * 16 + 14], a[i * 16]], d = Math.hypot(x, z)
      if (r >= 2.2 && d > 90 && d < 1300) lista.push({ x, z, r })
    }
  }
  const paso = Math.max(1, Math.floor(lista.length / 40))
  return lista.filter((_, i) => i % paso === 0)
})

/** La cámara de quien camina hasta ese lado del árbol y lo mira, o nada si no se llega. */
async function aPieDesde(p, arbol, dx, dz) {
  await ponerCamara(p, { camara: 'a-pie', vista: { x: arbol.x + dx, z: arbol.z + dz, yaw: 0 } })
  const [x, , z] = await p.evaluate(() => window.lab.camera.position.toArray()), d = Math.hypot(x - arbol.x, z - arbol.z)
  return d < SE_LLEGA[0] || d > SE_LLEGA[1] ? null : { camara: 'a-pie', vista: { x, z, yaw: Math.atan2(x - arbol.x, z - arbol.z) } }
}

/** Las cámaras para un árbol, o ninguna si no se puede llegar a él caminando. */
async function tomasDe(p, arbol, año) {
  const pie = await aPieDesde(p, arbol, 8, 6)
  if (!pie) return []
  const [sx, , sz] = await p.evaluate(() => window.lab.ciudad.U.uSol.value.toArray()), largo = Math.hypot(sx, sz)
  // el mapa no baja de 40 m: para tener el árbol a 34, mientras brotan sus hojas, se mira 7 m más allá
  const mapa = (pitch, masAlla) => ({ camara: 'mapa', vista: { x: arbol.x - masAlla * Math.sin(0.6), z: arbol.z - masAlla * Math.cos(0.6), yaw: 0.6, dist: 40, pitch } })
  return Object.entries({ pie, contra: await aPieDesde(p, arbol, (-10 * sx) / largo, (-10 * sz) / largo), paso: mapa(0.45, 7), mapa: mapa(0.58, 0) })
    .filter(([, v]) => v).map(([nombre, v]) => ({ año, nombre, arbol, ...v }))
}

async function tomar(p, v, n) {
  await ponerCamara(p, v)
  await esperarDetalle(p).catch(() => {})
  for (let i = 0; i < 4; i++) { await p.evaluate(() => window.lab.pedirCuadro(6)); await p.waitForTimeout(250) }
  const [hojas, medias] = await p.evaluate(() => ['follaje', 'follaje-medio'].map((n) => window.lab.arboles.getObjectByName(n)).map((m) => (m?.visible ? m.count : 0)))
  const archivo = `${v.año}-${n}-${v.nombre}.png`
  await p.screenshot({ path: `${salida}/${archivo}` })
  console.log(archivo, 'árboles con la copa entera:', hojas, 'y con la media:', medias, JSON.stringify(v.vista))
  return hojas
}

try {
  const { pagina: p } = await abrirPagina(navegador, { ancho: 960, alto: 600, semilla: 1101 })
  p.on('pageerror', (e) => errores.push(e.message))
  p.on('console', (m) => { if (m.type() === 'error' || /^Sin (ramas|hojas)/.test(m.text())) errores.push(m.text().slice(0, 300)) })
  const sitio = await prepararSitio(p, { url, parametros: '?capture&detalleZona=1&ensayoEpocas&sinintro&sinsw&semillaPaseo=1101' })
  sitio.planos = []
  await p.waitForFunction(() => window.lab.arboles && window.lab.selectorDetalle, null, { timeout: 120000 })
  await p.evaluate(() => {
    const q = new URLSearchParams(location.search)
    q.delete('capture')
    window.lab.selectorDetalle.actualizar({ params: q })
    document.querySelector('input[name=detalle][value=alto]').click()
  })
  await ponerModo(p, 'color')
  const plan = fijas ? JSON.parse(await readFile(fijas, 'utf8')) : null
  for (const [, año] of EPOCAS) {
    await ponerEpocaDeToma(p, { año }, sitio)
    let n = 0
    for (const arbol of plan ? [...new Set(plan.filter((v) => v.año === año).map((v) => JSON.stringify(v.arbol)))].map(JSON.parse) : await candidatos(p)) {
      if (n >= POR_EPOCA) break
      const tomas = plan ? plan.filter((v) => v.año === año && JSON.stringify(v.arbol) === JSON.stringify(arbol)) : await tomasDe(p, arbol, año)
      if (!tomas.length) continue
      for (const v of tomas) {
        const hojas = await tomar(p, v, n)
        if (v.nombre === 'pie' && !hojas) errores.push(`${año}-${n}: un árbol al lado y ninguna hoja`)
        hechas.push(v)
      }
      n++
    }
  }
  await writeFile(`${salida}/vistas.json`, JSON.stringify(hechas, null, 1))
} finally {
  await navegador.close()
}
console.log('tomas', hechas.length, 'errores', errores.length, errores.slice(0, 5))
if (errores.length || !hechas.length) process.exitCode = 1
