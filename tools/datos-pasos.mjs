import EPOCAS_COMPLETAS from '../src/manzanas/epocas-completas.json' with {type:'json'}
import { CAMPOS } from './campos-webp-lib.mjs'
import EPOCAS_RETIRO from '../src/manzanas/epocas-retiro.json' with {type:'json'}
const RETIRO_ULTIMO=`fuentes/derivados/retiro${EPOCAS_RETIRO.at(-1)}`
// Los pasos del pipeline de datos (npm run datos, tools/datos.mjs): de qué entradas y de qué código sale cada
// salida. `npm run datos:al-dia` usa la misma lista para avisar cuando el release publicado quedó viejo.
// Al importarse solo enumera las fuentes locales; no ejecuta pasos ni modifica archivos.
import { readFile } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import path from 'node:path'

const RAIZ = path.resolve(import.meta.dirname, '..')
const PY = process.env.PY ?? '.venv/bin/python'
export const D = 'fuentes/derivados/1936'
const E = 'fuentes/derivados/epocas'
// planos de la línea de tiempo que se calzan sobre 1936: [año, carpeta en fuentes/mapas/]
export const CALCES = [
  [1911, '1911-princeton-plano-de-caracas-razetti'],
  [1889, '1889-bnf-mestre'],
  [1843, '1843-nypl-jesurun-facsimil-muller-stapler'],
  [1772, '1772-pares-agi-exato-mapa'],
]
const HOJA = (n) => `fuentes/mapas/1936-archiveorg-caracas-dcn-hoja${n}/original.tif`
const PLANO = ['primero', 'chico', 'medio-4k', 'medio'].map((n) => `public/plano/${n}.webp`)
export const leerJson = async (ruta) => JSON.parse(await readFile(path.join(RAIZ, ruta), 'utf8'))
export const leerJsonSiHay = (ruta) => leerJson(ruta).catch(() => null)
const GEO = (...nombres) => nombres.map((n) => `tools/geo/${n}.py`)
const MANZANAS_1772 = ['tools/manzanas-1772-lib.mjs', 'src/manzanas/cunas-1772.js']
const CODIGO_ARBOLES_VIAS = ['tools/arboles-vias.mjs','tools/arboles-vias-lib.mjs','tools/arboles-lib.mjs','src/arboles.js','src/vida.js','src/epocas.js',
  'src/fichas.js','src/trenes/rutas.js','src/trenes/servicio.js','src/hitos/datos/marco.js','src/hitos/datos/ferrocarriles.js',
  'src/hitos/datos/ferrocarriles-vias.js','src/hitos/datos/ferrocarriles-vias-1889.js','src/hitos/datos/ferrocarriles-vias-1911.js','tools/arboles-agua-lib.mjs']
const CAUCES_1772 = 'tools/geo/referencias/1772-cauces.json' // el agua de 1772 (#977)
const CODIGO_HITOS = readdirSync(new URL('../src/hitos/', import.meta.url), {recursive:true})
  .filter(n=>n.endsWith('.js')).sort().map(n=>`src/hitos/${n}`)
// «Ningún hito sobre una manzana» (specs/13, R13): la medida y la decisión que usan los pasos de retiro
const REGLA_HITOS = ['tools/hitos-manzanas.mjs', 'tools/geo/hitos_manzanas.py', 'tools/solar-hitos.mjs', 'tools/geo/solar_hitos.py']
const OSM_HOY = 'fuentes/derivados/hoy/osm.json'
export const DESCARGAR = process.argv.includes('--descargar') // vuelve a bajar OSM aunque haya caché

export const PASOS = [
  ...[1, 2].map((n) => ({
    id: `cuadricula-${n}`, entradas: [HOJA(n), 'tools/geo/gcp/semillas-1936.json'],
    salidas: [`tools/geo/gcp/1936-hoja${n}.json`, `tools/geo/gcp/1936-hoja${n}-lineas.json`],
    codigo: GEO('cuadricula', 'tps'),
    cmd: () => [PY, 'tools/geo/cuadricula.py', '--semillas', 'tools/geo/gcp/semillas-1936.json', '--hoja', `1936-hoja${n}`],
  })),
  {
    id: 'mosaico',
    entradas: ['tools/geo/mosaico-1936.json', ...[1, 2].flatMap((n) => [`tools/geo/gcp/1936-hoja${n}.json`, `tools/geo/gcp/1936-hoja${n}-lineas.json`])],
    codigo: GEO('mosaico', 'lineas', 'tps'),
    salidas: [`${D}/mosaico.tif`, `${D}/mosaico.json`],
    cmd: () => [PY, 'tools/geo/mosaico.py', '--config', 'tools/geo/mosaico-1936.json'],
  },
  {
    id: 'segmentar', entradas: [`${D}/mosaico.tif`, 'tools/geo/paleta-1936.json'],
    codigo: GEO('segmentar', 'segmentar_arboles', 'segmentar_clases', 'segmentar_color', 'segmentar_marco',
      'segmentar_morfologia', 'segmentar_parametros', 'segmentar_salidas', 'segmentar_texturas', 'segmentar_topologia'),
    salidas: [`${D}/segmentacion/mosaico/clases.png`, `${D}/segmentacion/mosaico/arboles.json`],
    cmd: () => [PY, 'tools/geo/segmentar.py', `${D}/mosaico.tif`, `${D}/segmentacion/mosaico`, '--escala', '0.5'],
  },
  {
    id: 'costura', codigo: GEO('costura'), entradas: [`${D}/mosaico.tif`, `${D}/mosaico.json`, `${D}/segmentacion/mosaico/clases.png`],
    salidas: [`${D}/mosaico-costura.tif`, `${D}/segmentacion/mosaico/clases-costura.png`, `${D}/costura-mascara.png`],
    cmd: () => [PY, 'tools/geo/costura.py', '--mosaico', `${D}/mosaico.tif`, '--meta', `${D}/mosaico.json`,
      '--clases', `${D}/segmentacion/mosaico/clases.png`],
  },
  // --- los planos viejos calzados sobre 1936: solo leen la costura, y calles-nuevas lee el de 1772 ---
  ...CALCES.map(([año, carpeta]) => ({
    id: `calce-${año}`,
    entradas: [`original:${carpeta}`, `fuentes/mapas/${carpeta}/ficha.json`, `tools/geo/gcp/calce-${carpeta}.json`,
      'tools/geo/gcp/plaza-1936.json',
      `${D}/mosaico.json`, `${D}/segmentacion/mosaico/clases-costura.png`],
    salidas: [`fuentes/derivados/${año}/calzado.tif`, `fuentes/derivados/${año}/calzado.json`],
    codigo: GEO('calce', 'calce_correlacion', 'tps'),
    cmd: () => [PY, 'tools/geo/calce.py', carpeta],
  })),
  {
    // la única descarga del pipeline: solo si falta la caché (o con --descargar); sin código propio,
    // así un cambio en hoy.py no vuelve a pedirle a Overpass (vectorizar corta con sus calles las manzanas unidas por un jardín)
    id: 'hoy-osm', entradas: [], salidas: [OSM_HOY], codigo: [],
    cmd: () => [PY, 'tools/geo/hoy.py', '--solo-descargar', '--osm', OSM_HOY, ...(DESCARGAR ? ['--descargar'] : [])],
  },
  {
    // la red de calles de hoy en tramos, cada uno con lo que dicen los planos (¿estaba en 1936?, ¿es nuevo desde
    // 1772?), y lo edificado de 1772 ya corregido: con eso vectorizar arma las cuadras de cada época
    id: 'calles-nuevas',
    entradas: [`${D}/segmentacion/mosaico/clases-costura.png`, `${D}/mosaico.json`, OSM_HOY, 'tools/geo/gcp/1936-wgs84.json', 'tools/geo/calles-historicas.json', 'tools/geo/referencias/1936-calles.json',
      'fuentes/derivados/1772/calzado.tif', 'fuentes/derivados/1772/calzado.json', 'tools/geo/epocas/epocas.json'],
    salidas: [`${D}/tramos.json`, `${D}/edificado-1772.png`],
    codigo: GEO('calles_nuevas', 'calles_historicas', 'caras', 'lados', 'calce_correlacion', 'epocas', 'hoy_osm', 'geo1936', 'ejes_1936', 'calzadas_1936', 'calles_1936'),
    cmd: async () => {
      const { metro } = await leerJson(`${D}/mosaico.json`)
      return [PY, 'tools/geo/calles_nuevas.py', `${D}/segmentacion/mosaico/clases-costura.png`, `${D}/tramos.json`,
        '--osm', OSM_HOY, '--edificado', `${D}/edificado-1772.png`, '--escala', String(metro)]
    },
  },
  {
    id: 'vectorizar', entradas: [`${D}/segmentacion/mosaico/clases-costura.png`, `${D}/mosaico.json`, `${D}/tramos.json`, `${D}/edificado-1772.png`, 'tools/geo/cuadras-1772.json',
      'tools/geo/referencias/1772-red.json', 'tools/geo/referencias/1772-unidades.json',
      'specs/auditoria-1772/edificado-original.json', 'specs/auditoria-1772/edificado-revisado.json',
      'specs/auditoria-1772/limites-calce.json', 'tools/geo/gcp/calce-1772-pares-agi-exato-mapa.json',
      'tools/geo/calles-historicas.json', 'tools/geo/referencias/1772-calles-1936.json'],
    salidas: [`${D}/ciudad-1936.json`, `${D}/patios-de-casas.png`],
    codigo: [...GEO('vectorizar', 'lotes', 'alas', 'cuadra', 'lados', 'caras', 'huellas', 'cuadras_historicas', 'edificado_original', 'calce', 'tps', 'cierre_fase3', 'fachadas'),
      'tools/hitos-planta.mjs', 'src/hitos/plantas.js', ...['catedral', 'iglesias', 'la-pastora', 'civiles', 'panteon', 'plaza-bolivar', 'marco'].map((n) => `src/hitos/datos/${n}.js`)],
    cmd: async () => {
      const { plaza, metro } = await leerJson(`${D}/mosaico.json`)
      return [PY, 'tools/geo/vectorizar.py', `${D}/segmentacion/mosaico/clases-costura.png`, `${D}/ciudad-1936.json`,
        '--escala', String(metro), '--plaza', plaza.join(','), '--patios', `${D}/patios-de-casas.png`,
        '--tramos', `${D}/tramos.json`, '--edificado-1772', `${D}/edificado-1772.png`]
    },
  },
  // --- la línea de tiempo: la ciudad de 1578 y las épocas (los calces van antes, después de la costura) ---
  {
    // plaza-1936.json da las semillas de las esquinas y la ruta de las clases (clases-costura.png)
    id: 'epocas-1578',
    entradas: ['tools/geo/epocas/1578-pimentel.json', 'tools/geo/gcp/plaza-1936.json', `${D}/mosaico.json`,
      `${D}/segmentacion/mosaico/clases-costura.png`],
    salidas: ['fuentes/derivados/1578/ciudad-1578.json'],
    codigo: GEO('epocas_1578', 'vectorizar'),
    cmd: () => [PY, 'tools/geo/epocas_1578.py'],
  },
  {
    id: 'epocas',
    entradas: ['tools/geo/epocas/epocas.json', `${D}/ciudad-1936.json`, 'fuentes/derivados/1578/ciudad-1578.json',
      ...CALCES.map(([año]) => `fuentes/derivados/${año}/calzado.tif`), 'tools/geo/referencias/1772-calles-1936.json',
      'tools/geo/referencias/1772-red.json', 'tools/geo/calles-historicas.json', 'tools/geo/referencias/1772-unidades.json',
      'specs/auditoria-1772/edificado-original.json', 'specs/auditoria-1772/edificado-revisado.json',
      'specs/auditoria-1772/limites-calce.json', 'tools/geo/gcp/calce-1772-pares-agi-exato-mapa.json',
      'tools/geo/referencias/1772-plazuelas.json', 'tools/geo/referencias/1843-manzanas.json'],
    salidas: [`${E}/ciudad-epocas.json`, `${E}/crece.json`, 'public/datos/crece.json', 'public/plano/crece.png'],
    // relieve.bin (tools/geo/relieve.py, fuera de este pipeline) da las cuestas y la altura del monte
    opcionales: ['public/datos/relieve.bin'],
    codigo: [...GEO('epocas', 'valle', 'calce_correlacion', 'vectorizar', 'segmentar_clases', 'calles_1772', 'cuadras_historicas', 'cierre_fase3',
      'cierre_fase4', 'cierre_fase5', 'cierre_fase7', 'fachadas', 'accesos', 'calce', 'edificado_original', 'plazuelas',
      'referencia_1843', 'epocas_1843'),
      'tools/hitos-planta.mjs', 'src/hitos/plantas.js', ...['catedral', 'iglesias', 'la-pastora', 'civiles', 'panteon', 'plaza-bolivar', 'marco'].map((n) => `src/hitos/datos/${n}.js`)],
    cmd: () => [PY, 'tools/geo/epocas.py'],
  },
  {
    id: 'estilos', entradas: [`${E}/ciudad-epocas.json`, `${D}/mosaico.json`], salidas: [`${E}/ciudad-estilos.json`],
    codigo: GEO('estilos'),
    cmd: async () => {
      const { plaza, metro } = await leerJson(`${D}/mosaico.json`)
      return [PY, 'tools/geo/estilos.py', `${E}/ciudad-epocas.json`, `${E}/ciudad-estilos.json`,
        '--escala', String(metro), '--plaza', plaza.join(',')]
    },
  },
  {
    id: 'manzanas-1772',
    entradas: [`${E}/ciudad-estilos.json`, `${D}/mosaico.json`, 'tools/geo/referencias/1772-red.json', 'tools/geo/referencias/1772-unidades.json',
      'tools/geo/referencias/1772-plazuelas.json', 'tools/geo/referencias/1772-frentes-1936.json', 'tools/geo/gcp/calce-1772-pares-agi-exato-mapa.json'],
    salidas: [`${E}/ciudad-manzanas.json`, `${E}/manzanas-1772-informe.json`],
    codigo: ['tools/manzanas-1772.mjs', 'tools/manzanas-completas.mjs', 'tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/plazas_manzanas.py','tools/geo/solar_hitos.py','tools/geo/plazuelas.py','tools/geo/calce.py','tools/geo/tps.py','tools/geo/hitos_manzanas.py','tools/geo/union_robusta.py', 'src/hitos.js', 'src/coords.js', ...CODIGO_HITOS, ...MANZANAS_1772, 'tools/frentes-1772-lib.mjs', 'tools/manzanas-reservas-lib.mjs', 'src/manzanas/plan.js', 'src/manzanas/paleta.js', 'src/manzanas/perimetro.js', 'src/poligono.js', 'src/alas.js'],
    cmd: () => ['node', 'tools/manzanas-1772.mjs', `${E}/ciudad-estilos.json`, `${E}/ciudad-manzanas.json`],
  },
  {
    id: 'manzanas-1843',
    entradas: [`${E}/ciudad-manzanas.json`, `${E}/manzanas-1772-informe.json`, `${D}/mosaico.json`, 'tools/geo/referencias/1843-manzanas.json'],
    salidas: [`${E}/ciudad-manzanas-1843.json`, `${E}/manzanas-1843-informe.json`],
    codigo: ['tools/manzanas-1843.mjs', 'tools/manzanas-1843-lib.mjs','tools/hitos-manzanas-lib.mjs', 'tools/geo/ampliacion_manzanas.py', 'tools/manzanas-completas.mjs', 'tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/hitos_manzanas.py','tools/geo/union_robusta.py', ...MANZANAS_1772, 'tools/frentes-1772-lib.mjs', 'tools/manzanas-reservas-lib.mjs', 'src/hitos.js', 'src/coords.js', ...CODIGO_HITOS, 'src/manzanas/plan.js', 'src/manzanas/paleta.js', 'src/manzanas/perimetro.js', 'src/poligono.js', 'src/alas.js'],
    cmd: () => ['node', 'tools/manzanas-1843.mjs', `${E}/ciudad-manzanas.json`, `${E}/ciudad-manzanas-1843.json`],
  },
  {
    id: 'referencia-1889',
    entradas: ['fuentes/derivados/1889/calzado.tif', 'fuentes/derivados/1889/calzado.json', 'tools/geo/referencias/1889-manzanas-config.json', 'tools/geo/epocas/epocas.json'],
    salidas: [`${E}/referencia-1889.json`],
    codigo: ['tools/geo/manzanas_1889.py', 'tools/geo/epocas.py', 'tools/geo/calce_correlacion.py', 'tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/hitos_manzanas.py','tools/geo/union_robusta.py'],
    cmd: () => [PY, 'tools/geo/manzanas_1889.py', `${E}/referencia-1889.json`],
  },
  {
    id: 'manzanas-1889',
    entradas: [`${E}/ciudad-manzanas-1843.json`, `${E}/manzanas-1843-informe.json`, `${E}/referencia-1889.json`, `${D}/mosaico.json`],
    salidas: [`${E}/ciudad-manzanas-1889.json`, `${E}/manzanas-1889-informe.json`],
    codigo: ['tools/manzanas-1889.mjs', 'tools/manzanas-1843-lib.mjs','tools/hitos-manzanas-lib.mjs', 'tools/geo/ampliacion_manzanas.py', 'tools/manzanas-completas.mjs', 'tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/hitos_manzanas.py','tools/geo/union_robusta.py', ...MANZANAS_1772, 'tools/frentes-1772-lib.mjs', 'tools/manzanas-reservas-lib.mjs', 'src/hitos.js', 'src/coords.js', ...CODIGO_HITOS, 'src/manzanas/plan.js', 'src/manzanas/paleta.js', 'src/manzanas/perimetro.js', 'src/poligono.js', 'src/alas.js'],
    cmd: () => ['node', 'tools/manzanas-1889.mjs', `${E}/ciudad-manzanas-1843.json`, `${E}/ciudad-manzanas-1889.json`],
  },
  {
    id: 'mapa-1946',
    entradas: [`${E}/ciudad-manzanas-1889.json`, 'fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/original.tif',
      'fuentes/mapas/1950-archiveorg-plano-de-caracas-dcn/ficha.json','tools/geo/gcp/1946-cuadricula.json','tools/geo/referencias/1946-reservas.json','public/plano/crece.png'],
    salidas: ['fuentes/derivados/1946/ciudad-1946.json','fuentes/derivados/1946/calzado.json','fuentes/derivados/1946/informe.json',
      'public/datos/1946.json','fuentes/derivados/1946/arboles-base.bin','public/plano/1946/expansion.png','public/plano/1946/crece.png',
      ...['chico','medio','grande'].map(n=>`public/plano/1946/${n}.webp`)],
    codigo: [...GEO('mapa_1946','calce','calce_correlacion','tps'), 'src/hitos.js',...CODIGO_HITOS],
    cmd: () => [PY,'tools/geo/mapa_1946.py'],
  },
  {
    // la ciudad que se publica: la de las épocas, con estilos (la de 1936 sola no tiene "vida")
    id: 'empacar-base', entradas: ['fuentes/derivados/1946/ciudad-1946.json'], salidas: ['fuentes/derivados/retiro1772/base.pak'],
    codigo: ['tools/empacar-ciudad.mjs', 'tools/empacar-lib.mjs', 'tools/pak.mjs', 'src/ciudad.js', 'src/historia-casa.js'],
    cmd: () => ['node', 'tools/empacar-ciudad.mjs', 'fuentes/derivados/1946/ciudad-1946.json', 'fuentes/derivados/retiro1772/base.pak'],
  },
  {
    id: 'jardines', codigo: GEO('jardines'),
    entradas: [`${D}/segmentacion/mosaico/clases-costura.png`, `${D}/segmentacion/mosaico/arboles.json`],
    salidas: [`${D}/segmentacion/mosaico/jardines.json`],
    cmd: () => [PY, 'tools/geo/jardines.py', `${D}/segmentacion/mosaico/clases-costura.png`,
      `${D}/segmentacion/mosaico/arboles.json`, `${D}/segmentacion/mosaico/jardines.json`],
  },
  {
    // crece.png/crece.json (tools/geo/epocas.py, fuera de este pipeline) dan la época de cada árbol si
    // están; sin ellos todos nacen en la primera: son opcionales (si aparecen o cambian, el paso se rehace)
    id: 'arboles-base',
    // y el monte del valle (los árboles silvestres) sale de crece.png (G y B) y de la segmentación de 1936
    entradas: [`${D}/segmentacion/mosaico/arboles.json`, `${D}/segmentacion/mosaico/jardines.json`, `${D}/mosaico.json`,
      'fuentes/derivados/retiro1772/base.pak', `${E}/ciudad-estilos.json`, `${E}/manzanas-1772-informe.json`, `${E}/manzanas-1843-informe.json`, `${E}/manzanas-1889-informe.json`, `${D}/segmentacion/mosaico/clases-costura.png`],
    opcionales: ['public/plano/crece.png', 'public/datos/crece.json'],
    salidas: ['fuentes/derivados/retiro1772/base-arboles.bin'],
    codigo: ['tools/arboles.mjs', 'tools/arboles-lib.mjs', 'tools/manzanas-arboles-lib.mjs', 'tools/empacar-lib.mjs', 'tools/silvestres-lib.mjs', 'src/pak.js', 'src/epocas.js', 'src/alas.js', 'src/techos.js'],
    cmd: () => ['node', 'tools/arboles.mjs', `${D}/segmentacion/mosaico/arboles.json`, `${D}/mosaico.json`,
      `${D}/segmentacion/mosaico/jardines.json`, `${D}/segmentacion/mosaico/clases-costura.png`, '--manzanas-1772', '--manzanas-1843', '--manzanas-1889', '--ciudad', 'fuentes/derivados/retiro1772/base.pak', '--salida', 'fuentes/derivados/retiro1772/base-arboles.bin'],
  },
  {
    id: 'retiro-1772',
    entradas: ['fuentes/derivados/1946/ciudad-1946.json', 'fuentes/derivados/retiro1772/base-arboles.bin', `${D}/mosaico.json`, `${E}/manzanas-1772-informe.json`,
      'tools/geo/referencias/1772-unidades.json', 'fuentes/derivados/1936/edificado-1772.png', 'public/datos/relieve.bin', // las casas de lo que el plano deja de cultivo se quitan (#976)
      'tools/geo/referencias/1772-calles-1936.json', CAUCES_1772], // ni casas ni árboles en las calles (#799, #970, #978) ni en el agua (#977)
    salidas: ['fuentes/derivados/retiro1772/ciudad.json', 'fuentes/derivados/retiro1772/manzanas-1772-informe.json', 'fuentes/derivados/retiro1772/arboles.bin', 'fuentes/derivados/retiro1772/resumen.json', 'fuentes/derivados/retiro1772/contornos-piloto.json'],
    codigo: ['tools/retiro-manzanas-1772.mjs','tools/calles-epoca-lib.mjs',...REGLA_HITOS,'tools/hitos-manzanas-lib.mjs','tools/geo/retiro_manzanas.py','tools/geo/casas_1772.py','tools/manzanas-completas.mjs','tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/union_robusta.py',...MANZANAS_1772,'tools/frentes-1772-lib.mjs','tools/manzanas-reservas-lib.mjs','tools/manzanas-arboles-lib.mjs','tools/arboles-lib.mjs','src/manzanas/retiro-1772-piloto.json','src/manzanas/plan.js','src/manzanas/paleta.js','src/manzanas/perimetro.js','src/poligono.js','src/alas.js','src/hitos.js','src/coords.js',...CODIGO_HITOS],
    cmd: () => ['node','tools/retiro-manzanas-1772.mjs','fuentes/derivados/1946/ciudad-1946.json','fuentes/derivados/retiro1772/base-arboles.bin','fuentes/derivados/retiro1772'],
  },
  ...EPOCAS_RETIRO.slice(1).map((año,i)=>{
    const previo=`fuentes/derivados/retiro${EPOCAS_RETIRO[i]}`,salida=`fuentes/derivados/retiro${año}`
    if(EPOCAS_COMPLETAS.includes(año))return {
      id:`retiro-${año}`,entradas:[`${previo}/ciudad.json`,`${previo}/arboles.bin`,`${previo}/manzanas-${EPOCAS_RETIRO[i]}-informe.json`,`${D}/tramos.json`,`${D}/mosaico.json`,'tools/geo/referencias/1936-sin-manzana.json','tools/geo/referencias/1936-cuadras.json','tools/geo/referencias/claros-viales.json',...(año===1946?['fuentes/derivados/1946/arboles-base.bin',`${D}/segmentacion/mosaico/clases-costura.png`]:[]),...(año===1936?[`${D}/segmentacion/mosaico/clases-costura.png`,`${D}/costura-mascara.png`]:[])],
      salidas:[`${salida}/ciudad.json`,`${salida}/arboles.bin`,`${salida}/manzanas-${año}-informe.json`,`${salida}/resumen.json`,...(año===1946?[`${salida}/arboles-1946.bin`]:[])],
      codigo:['tools/manzanas-modernas.mjs','tools/claros-viales.mjs','tools/plazas-manzanas.mjs','tools/geo/plazas_manzanas.py','tools/ramal-palo-grande.mjs','tools/cuadras-1936-lib.mjs','tools/heredadas-hitos.mjs','tools/heredadas-hitos-lib.mjs','tools/geo/heredadas_hitos.py','tools/calles-manzanas.mjs','tools/geo/calles_manzanas.py',...REGLA_HITOS,'tools/geo/manzanas_modernas.py','tools/geo/frentes_1936.py','tools/geo/ampliacion_manzanas.py','tools/geo/retiro_manzanas.py','tools/geo/caras.py','tools/geo/lados.py','tools/manzanas-1843-lib.mjs','tools/hitos-manzanas-lib.mjs','tools/manzanas-completas.mjs','tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/union_robusta.py',...MANZANAS_1772,'tools/frentes-1772-lib.mjs','tools/manzanas-reservas-lib.mjs','tools/manzanas-arboles-lib.mjs','tools/arboles-lib.mjs','src/manzanas/epocas-completas.json','src/manzanas/plan.js','src/manzanas/paleta.js','src/manzanas/perimetro.js','src/poligono.js','src/alas.js','src/coords.js','src/hitos.js',...CODIGO_HITOS],
      cmd:()=>['node','tools/manzanas-modernas.mjs',String(año),previo,salida]}
    if(año>=1911)return {id:`retiro-${año}`,entradas:[`${previo}/ciudad.json`,`${previo}/arboles.bin`,'fuentes/derivados/1946/ciudad-1946.json','fuentes/derivados/1946/informe.json',`${D}/tramos.json`,`${D}/segmentacion/mosaico/clases-costura.png`,`${D}/mosaico.json`,...(año===1946?['fuentes/derivados/1946/arboles-base.bin']:[])],
      salidas:[`${salida}/ciudad.json`,`${salida}/arboles.bin`,`${salida}/resumen.json`,`${salida}/hitos-fijos.json`,...(año===1946?[`${salida}/arboles-1946.bin`]:[])],
      codigo:['tools/retiro-moderno.mjs','tools/geo/retiro_moderno.py','tools/geo/union_robusta.py','tools/geo/caras.py','tools/geo/lados.py','tools/manzanas-completas.mjs','src/manzanas/epocas-retiro.json','src/hitos.js','src/coords.js','src/poligono.js',...CODIGO_HITOS],
      cmd:()=>['node','tools/retiro-moderno.mjs',String(año),previo,salida]}
    return {id:`retiro-${año}`,entradas:[`${previo}/ciudad.json`,`${previo}/arboles.bin`,`${previo}/manzanas-${EPOCAS_RETIRO[i]}-informe.json`,`${E}/manzanas-${año}-informe.json`,`${D}/mosaico.json`,`tools/geo/referencias/${año===1843?'1843-manzanas':'1889-plazas'}.json`,'tools/geo/referencias/claros-viales.json'],
      salidas:[`${salida}/ciudad.json`,`${salida}/arboles.bin`,`${salida}/manzanas-${año}-informe.json`,`${salida}/resumen.json`],
      codigo:['tools/retiro-manzanas-epoca.mjs','tools/claros-viales.mjs','tools/ramal-palo-grande.mjs','tools/heredadas-hitos.mjs','tools/heredadas-hitos-lib.mjs','tools/geo/heredadas_hitos.py','tools/plazas-manzanas.mjs','tools/geo/plazas_manzanas.py',...REGLA_HITOS,'tools/manzanas-1843-lib.mjs','tools/hitos-manzanas-lib.mjs','tools/geo/retiro_manzanas.py','tools/geo/manzanas_completas.py','tools/geo/ids_manzanas.py','tools/geo/union_robusta.py','tools/manzanas-completas.mjs',...MANZANAS_1772,'tools/frentes-1772-lib.mjs','tools/manzanas-reservas-lib.mjs','tools/manzanas-arboles-lib.mjs','tools/arboles-lib.mjs','src/manzanas/epocas-retiro.json','src/manzanas/plan.js','src/manzanas/paleta.js','src/manzanas/perimetro.js','src/poligono.js','src/alas.js','src/coords.js','src/hitos.js',...CODIGO_HITOS],
      cmd:()=>['node','tools/retiro-manzanas-epoca.mjs',String(año),previo,salida]}
  }),
  {
    id: 'diversidad',
    entradas: [`${RETIRO_ULTIMO}/ciudad.json`, `${D}/mosaico.json`, `${D}/tramos.json`, 'tools/geo/referencias/1772-calles-1936.json'],
    salidas: [`${RETIRO_ULTIMO}/diversidad.json`],
    codigo: GEO('diversidad', 'estilos'),
    cmd: () => [PY, 'tools/geo/diversidad.py', `${RETIRO_ULTIMO}/ciudad.json`, `${D}/mosaico.json`, `${D}/tramos.json`,
      'tools/geo/referencias/1772-calles-1936.json', `${RETIRO_ULTIMO}/diversidad.json`],
  },
  {
    id: 'empacar', entradas: [`${RETIRO_ULTIMO}/diversidad.json`], salidas: ['public/datos/ciudad.pak'],
    codigo: ['tools/empacar-ciudad.mjs','tools/empacar-lib.mjs','tools/pak.mjs','src/ciudad.js', 'src/historia-casa.js'],
    cmd: () => ['node','tools/empacar-ciudad.mjs',`${RETIRO_ULTIMO}/diversidad.json`],
  },
  // sin los árboles que tapan el tren: por época, ninguna copa sobre la vía de una ruta con tren ni sobre el lecho de una vía (#554)
  {
    id: 'arboles-1946', entradas: ['fuentes/derivados/retiro1946/arboles-1946.bin', CAUCES_1772], salidas: ['public/datos/arboles-1946.bin'],
    codigo: CODIGO_ARBOLES_VIAS,
    cmd: () => ['node','tools/arboles-vias.mjs','fuentes/derivados/retiro1946/arboles-1946.bin','public/datos/arboles-1946.bin'],
  },
  {
    id: 'arboles', entradas: [`${RETIRO_ULTIMO}/arboles.bin`, CAUCES_1772], salidas: ['public/datos/arboles.bin'],
    codigo: CODIGO_ARBOLES_VIAS,
    cmd: () => ['node','tools/arboles-vias.mjs',`${RETIRO_ULTIMO}/arboles.bin`,'public/datos/arboles.bin'],
  },
  {
    // los mismos árboles y el mismo relieve, sin pérdida, en el formato que el sitio baja (#614, fase 3.4); los
    // clásicos siguen: los leen las herramientas y los releases anteriores
    id: 'compactar-datos', entradas: ['public/datos/arboles.bin'], opcionales: ['public/datos/relieve.bin'],
    salidas: ['public/datos/arboles-compacto.bin', 'public/datos/relieve-compacto.bin'],
    codigo: ['tools/compactar-datos.mjs', 'tools/compactar-datos-lib.mjs', 'src/datos-compactos.js'],
    cmd: () => ['node', 'tools/compactar-datos.mjs'],
  },
  {
    // con los patios que el vectorizador abrió por regla en las casas de patio: ahí el suelo es de patio
    id: 'suelo', entradas: [`${D}/segmentacion/mosaico/clases-costura.png`, `${D}/patios-de-casas.png`],
    salidas: ['public/plano/suelo.webp', 'public/plano/suelo-2k.webp'],
    codigo: ['tools/suelo.mjs', 'tools/suelo-lib.mjs'],
    cmd: () => ['node', 'tools/suelo.mjs', `${D}/segmentacion/mosaico/clases-costura.png`, `${D}/patios-de-casas.png`],
  },
  {
    // lo que en el plano es letra, cifra o símbolo y no dibujo: en modo color no se marca
    id: 'rotulos', entradas: [`${D}/mosaico-costura.tif`, `${D}/mosaico.json`, 'tools/geo/paleta-1936.json'],
    salidas: [`${D}/segmentacion/mosaico/rotulos.png`],
    codigo: GEO('rotulos', 'segmentar', 'segmentar_color', 'segmentar_morfologia', 'segmentar_parametros'),
    cmd: async () => {
      const { metro } = await leerJson(`${D}/mosaico.json`)
      return [PY, 'tools/geo/rotulos.py', `${D}/mosaico-costura.tif`, `${D}/segmentacion/mosaico/rotulos.png`, '--escala', String(metro)]
    },
  },
  {
    id: 'rotulos-textura', entradas: [`${D}/segmentacion/mosaico/rotulos.png`],
    salidas: ['public/plano/rotulos.webp', 'public/plano/rotulos-2k.webp'],
    codigo: ['tools/rotulos.mjs', 'tools/rotulos-lib.mjs'],
    cmd: () => ['node', 'tools/rotulos.mjs', `${D}/segmentacion/mosaico/rotulos.png`],
  },
  {
    id: 'plano', entradas: [`${D}/mosaico-costura.tif`, `${D}/mosaico.json`],
    // + las teselas de public/plano/f/ según laminas.json (se suman al arrancar, ver pasosCompletos)
    salidas: ['public/plano/laminas.json', 'public/datos/ciudad.json', ...PLANO],
    codigo: ['tools/plano.mjs', 'tools/plano-lib.mjs'],
    cmd: () => ['node', 'tools/plano.mjs', `${D}/mosaico-costura.tif`, `${D}/mosaico.json`],
  },
  {
    // las casas de las cuatro baldosas de la plaza y sus vecinas: lo primero que levanta el sitio (#614, fase 3.2)
    id: 'empacar-centro', entradas: ['public/datos/ciudad.pak', 'public/datos/ciudad.json'], salidas: ['public/datos/ciudad-centro.pak'],
    codigo: ['tools/empacar-centro.mjs', 'tools/empacar-centro-lib.mjs', 'tools/muestra-lib.mjs', 'tools/pak.mjs', 'src/pak.js', 'src/ciudad-centro.js', 'src/ciudad-partes.js', 'src/ciudad.js', 'src/historia-casa.js', 'src/baldosas.js',
      // lo que levanta las casas para comparar (la firma no sigue los imports): si cambia, la comprobación se repite
      'src/alzado.js', 'src/techos.js', 'src/poligono.js', 'src/alas.js', 'src/vida.js', 'src/coords.js', 'src/hitos/suprimir.js', 'src/epocas.js',
      'src/ancla.js', 'src/posicion-compacta.js', 'src/hitos/datos/fases-geometricas.js', 'src/guacamayas/perchas-casas.js'],
    cmd: () => ['node', 'tools/empacar-centro.mjs'],
  },
  {
    // los planos viejos calzados sobre 1936 (pasos calce-<año>): una textura con alfa por época; las
    // salidas según el recorte de cada calzado.json (se suman en pasosCompletos)
    id: 'planos-epocas', salidas: ['public/plano/epocas.json'],
    entradas: [...CALCES.flatMap(([año]) => ['tif', 'json'].map((x) => `fuentes/derivados/${año}/calzado.${x}`)), 'fuentes/derivados/1946/calzado.json'],
    codigo: ['tools/planos-epocas.mjs', 'tools/planos-epocas-lib.mjs'],
    cmd: () => ['node', 'tools/planos-epocas.mjs'],
  },
  {
    // el verde de patios, solares y terreno libre de 1772, 1843 y 1889: distancia firmada a las manzanas del
    // generador de cada época, sin nada de 1936; el sitio anda igual sin él (suelo de tierra, como antes)
    id: 'suelo-manzanas',
    entradas: ['tools/geo/referencias/1772-calles-1936.json', 'tools/geo/referencias/1772-plazuelas-1936.json', CAUCES_1772, `${D}/mosaico.json`, 'fuentes/derivados/retiro1772/manzanas-1772-informe.json', (EPOCAS_RETIRO.includes(1843)?'fuentes/derivados/retiro1843/manzanas-1843-informe.json':`${E}/manzanas-1843-informe.json`), (EPOCAS_RETIRO.includes(1889)?'fuentes/derivados/retiro1889/manzanas-1889-informe.json':`${E}/manzanas-1889-informe.json`)],
    salidas: ['public/plano/suelo-manzanas.png', 'public/datos/suelo-manzanas.json'],
    codigo: ['tools/suelo-manzanas.mjs', 'tools/suelo-manzanas-lib.mjs','tools/calles-epoca-lib.mjs',...MANZANAS_1772,'src/manzanas/medidas-suelo.js', 'src/epocas.js', 'src/marcas-datos.js', 'src/hitos.js', ...CODIGO_HITOS],
    cmd: () => ['node', 'tools/suelo-manzanas.mjs', `${D}/mosaico.json`, 'fuentes/derivados/retiro1772/manzanas-1772-informe.json', (EPOCAS_RETIRO.includes(1843)?'fuentes/derivados/retiro1843/manzanas-1843-informe.json':`${E}/manzanas-1843-informe.json`), (EPOCAS_RETIRO.includes(1889)?'fuentes/derivados/retiro1889/manzanas-1889-informe.json':`${E}/manzanas-1889-informe.json`)],
  },
  {
    id:'suelo-manzanas-modernas',
    entradas:[`${D}/mosaico.json`,...EPOCAS_COMPLETAS.map(a=>`fuentes/derivados/retiro${a}/manzanas-${a}-informe.json`)],
    salidas:['public/plano/suelo-manzanas-modernas.png','public/datos/suelo-manzanas-modernas.json'],
    codigo:['tools/suelo-manzanas-modernas.mjs','tools/suelo-manzanas-lib.mjs','src/manzanas/medidas-suelo.js','src/manzanas/epocas-completas.json','src/marcas-datos.js','src/hitos.js',...CODIGO_HITOS],
    cmd:()=>['node','tools/suelo-manzanas-modernas.mjs'],
  },
  {
    // las calles de 1772 para el suelo de esa época (T33j.8b): un campo de distancia a los ejes de la referencia
    // curada, sin pegar ningún escaneo; el sitio anda igual sin él (suelo liso, sin calles)
    id: 'calles-1772', entradas: ['tools/geo/referencias/1772-calles-1936.json', CAUCES_1772, `${D}/mosaico.json`],
    salidas: ['public/plano/calles-1772.png', 'public/datos/calles-1772.json'],
    codigo: ['tools/calles-epoca.mjs', 'tools/calles-epoca-lib.mjs', 'tools/agua-epoca-lib.mjs'],
    cmd: () => ['node', 'tools/calles-epoca.mjs', '1772', 'tools/geo/referencias/1772-calles-1936.json', `${D}/mosaico.json`],
  },
  {
    // los núcleos de calzada de las calles del plano de 1936 (issue #442): el dato con el que el generador parte
    // las manzanas heredadas y mata las casas que quedan sobre la franja (R13, mecanismo 3 de #245). Se publica
    // para que la guardia de continuidad de R13 lo compruebe contra eso y no contra las calles de OSM de hoy.
    // El sitio no lo lee: 0,44 MB (0,16 MB con gzip) de 120 MB del paquete, medidos el 1-12-2026.
    id: 'calles-1936', entradas: [`${D}/tramos.json`, `${D}/mosaico.json`],
    salidas: ['public/datos/calles-1936.json'],
    codigo: ['tools/calles-nucleos.mjs', 'tools/calles-nucleos-lib.mjs', 'tools/solar-hitos.mjs'], // de solar-hitos solo sale NUCLEO_DE_CALZADA_M
    cmd: () => ['node', 'tools/calles-nucleos.mjs', `${D}/tramos.json`, `${D}/mosaico.json`],
  },
  {
    id: 'campos-webp', entradas: CAMPOS.map(n => `public/plano/${n}.png`),
    salidas: ['public/datos/campos.json', ...CAMPOS.flatMap(n => [`public/plano/${n}.webp`, `public/plano/${n}-2k.webp`])],
    codigo: ['tools/campos-webp.mjs', 'tools/campos-webp-lib.mjs'],
    cmd: () => ['node', 'tools/campos-webp.mjs'],
  },
  {
    id: 'hoy', entradas: [OSM_HOY, `${D}/mosaico.json`, 'tools/geo/gcp/1936-wgs84.json'],
    salidas: ['public/plano/hoy-lejos.webp', 'public/plano/hoy-cerca.webp', 'public/datos/calles.json', 'public/datos/calles.bin'],
    codigo: GEO('hoy', 'hoy_osm', 'geo1936'),
    cmd: () => [PY, 'tools/geo/hoy.py', '--osm', OSM_HOY],
  },
  {
    // las fotos de las fichas: solo las que su ficha permite publicar (tools/fotos-lib.mjs); las entradas (las
    // fichas y los originales que haya) y las salidas (un par de .webp por foto) se suman en pasosCompletos
    id: 'fotos', entradas: [], salidas: ['public/datos/fotos.json'],
    codigo: ['tools/fotos.mjs', 'tools/fotos-lib.mjs', 'src/marcas-datos.js'],
    cmd: () => ['node', 'tools/fotos.mjs'],
  },
  {
    // los créditos del «Acerca»: las fichas de las fuentes que el sitio usa (tools/creditos-lib.mjs); las
    // fichas de los planos y de fuentes/datos/ se suman en pasosCompletos
    id: 'creditos', salidas: ['public/datos/creditos.json'],
    entradas: ['public/datos/crece.json', 'public/datos/fotos.json', 'tools/geo/mosaico-1936.json', 'package.json'],
    codigo: ['tools/creditos.mjs', 'tools/creditos-lib.mjs', 'src/epocas.js', 'src/el-silencio-epoca.js'],
    cmd: () => ['node', 'tools/creditos.mjs'],
  },
]
