#!/usr/bin/env node
// Sustituye solo la época pedida; hereda el modelo anterior sin volver a sortearlo ni encogerlo.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {hitosConPlanta} from '../src/hitos/plantas.js'
import {casasDeManzana,casasDeFila,cantidadPorDistancia} from './manzanas-1772-lib.mjs'
import {integrarManzanasEpoca} from './manzanas-1843-lib.mjs'
import {espacial,techosDeHitos} from './manzanas-completas.mjs'
import {arbolesParaManzanas,sinArbolesBajoTechos,cortarArbolesBajoTechos} from './manzanas-arboles-lib.mjs'
import {codificarArboles} from './arboles-lib.mjs'
import {retirarPorHitos,devolverPorHitos} from './hitos-manzanas.mjs'
import {sueloOcupadoParaAmpliar,resumenDeRetiradas,resumenDeDevueltas,resumenDeSolares,solaresQueActuan,zonasDeArbolado,zonasSinArboles} from './hitos-manzanas-lib.mjs'
import {ajustarAlSolar,nucleosDeCalzada} from './solar-hitos.mjs'
import {despejarArbolado} from './ramal-palo-grande.mjs'
import {reservasDeEpoca,unidadesDeClaros} from './claros-viales.mjs'
import {abrirPlazas} from './plazas-manzanas.mjs'
import {recortarHeredadas} from './heredadas-hitos.mjs'
import {partirPorCalles,huellasHeredadas} from './calles-manzanas.mjs'
import {cuadrasDeEpoca,sustituidasPorCuadras} from './cuadras-1936-lib.mjs'

const [añoTxt,anterior,salida]=process.argv.slice(2),año=Number(añoTxt)
const años=[1772,1843,1889,1911,1936,1946],epoca=años.indexOf(año)+1,previo=años[epoca-2]
if(![4,5,6].includes(epoca)||!anterior||!salida)throw Error('Uso: manzanas-modernas.mjs <1911|1936|1946> carpeta-anterior carpeta-salida')
const leer=async p=>JSON.parse(await readFile(p,'utf8'))
const [datos,heredado,meta,tramos,referenciaCuadras]=await Promise.all([leer(`${anterior}/ciudad.json`),leer(`${anterior}/manzanas-${previo}-informe.json`),leer('fuentes/derivados/1936/mosaico.json'),leer('fuentes/derivados/1936/tramos.json'),leer('tools/geo/referencias/1936-cuadras.json')])
const calzada=nucleosDeCalzada(tramos.tramos,meta.metro)
// Ningún hito sobre una manzana (specs/13, R13): la que un hito ocupa en esta época se retira entera, sea heredada o nueva.
// Las heredadas se retiran antes de ampliar: lo que el plano de la época dibuje en su lugar se mide de nuevo.
// En 1936 y 1946 las calles del plano de 1936 que cruzan una manzana heredada la parten (R13; mecanismo 3 de #245): la que una calle
// cruza se parte por el núcleo de calzada antes de medirla, así cada parte se mide sola (la del Teatro Municipal queda
// retirada por su hito). Los árboles heredados de la franja mueren acá, y las casas heredadas con un décimo o más de la
// huella sobre ella también: no queda ninguna atravesada en la calle.
// Antes, las calles del plano de 1936 leídas a mano que una heredada tapa la abren de fachada a fachada (#275).
const claros=unidadesDeClaros(epoca),apertura=abrirPlazas(heredado.manzanas,claros,meta.metro)
const calles=partirPorCalles(apertura.manzanas,calzada,meta.metro,epoca,{huellas:huellasHeredadas(datos,epoca)})
// Las cuadras que el plano de la época parte en unidades propias (#639): sus heredadas se quitan antes de medir con R13
// (sus casas y árboles mueren acá) y tools/geo/manzanas_modernas.py pone las unidades del plano, que se miden como las demás.
const cuadras=sustituidasPorCuadras(calles.manzanas,cuadrasDeEpoca(referenciaCuadras.cuadras,epoca))
const heredadas=retirarPorHitos(cuadras.quedan,epoca,meta.metro)
// Las que un hito retiró en épocas anteriores: si sigue en pie, siguen retiradas y su suelo no vuelve a edificarse; si
// ya ningún hito las retira, vuelven como manzanas, sin casas (nada dice qué se levantó en el solar).
const {siguen:previas,vuelven:devueltas}=devolverPorHitos(heredado.retiradasPorHito??[],epoca,meta.metro)
// El solar de un hito es de una sola manzana (R13; #245): la heredada que tiene la mayor parte gana lo que quedaba fuera; las
// demás pierden su franja. Los recintos sin dueña quedan registrados, pero no recortan lo que el plano levanta: las manzanas
// nuevas se miden enteras con R13 (un hito grande las retira enteras, como hasta ahora) y después pasan por este ajuste.
const solarHeredado=ajustarAlSolar([...heredadas.quedan,...devueltas],epoca,meta.metro,{calzada,ocupadas:[...heredadas.retiradas,...previas],recortesPrevios:heredado.recortesPorHito??[]})
const idsDevueltas=new Set(devueltas.map(m=>m.id))
heredadas.quedan=solarHeredado.manzanas.filter(m=>!idsDevueltas.has(m.recortadaDe??m.id))
const devueltasAjustadas=solarHeredado.manzanas.filter(m=>idsDevueltas.has(m.recortadaDe??m.id))
const r=spawnSync(process.env.PY??'.venv/bin/python',['tools/geo/manzanas_modernas.py'],{input:JSON.stringify({entrada:`${anterior}/ciudad.json`,heredadas:sueloOcupadoParaAmpliar(heredadas,previas,devueltasAjustadas,solarHeredado),hitos:hitosConPlanta(),epoca,metro:meta.metro}),encoding:'utf8',maxBuffer:128*1024*1024})
if(r.error||r.status!==0)throw Error(r.error?.message??r.stderr)
const seleccion=JSON.parse(r.stdout),propias=retirarPorHitos(seleccion.manzanas,epoca,meta.metro)
const retiradas=[...previas,...heredadas.retiradas,...propias.retiradas]
const solarPropio=ajustarAlSolar(propias.quedan,epoca,meta.metro,{calzada,ocupadas:[...retiradas,...heredadas.quedan,...devueltasAjustadas]})
const aperturaPropia=abrirPlazas(solarPropio.manzanas,claros,meta.metro)
propias.quedan=aperturaPropia.manzanas
// las propias se miden con todo lo demás ocupado: de esa pasada solo cuentan los solares que recortan o ganan algo
const solar={solares:[...solarHeredado.solares,...solaresQueActuan(solarPropio.solares)],recortes:[...solarHeredado.recortes,...solarPropio.recortes],zonas:[...solarHeredado.zonas,...solarPropio.zonas],devueltos:solarHeredado.devueltos}
for(const m of propias.quedan){
 const c=[0,1].map(k=>m.poligono.reduce((s,p)=>s+p[k],0)/4)
 m.distancia=Math.hypot(c[0]-meta.plaza[0],c[1]-meta.plaza[1])*meta.metro
 m.cantidadCasas=Math.max(1,Math.min(48,Math.round(cantidadPorDistancia(m.distancia,m.id)*Math.sqrt(m.areaM2/9216))))
 m.semilla=`${año}-${m.id}`
 // un frente de 1936 es una fila de casas sobre la calle, una por lote (tools/geo/frentes_1936.py)
 if(m.lotes){m.cantidadCasas=m.lotes.length;m.casas=casasDeFila(m,{metro:meta.metro})}
 else m.casas=casasDeManzana(m,{metro:meta.metro})
}
// y la fila de la heredada que entra en un frente en pie se recorta hasta él (o se retira si no le queda fondo)
const trasFrentes=new Map(propias.quedan.flatMap(m=>(m.casasDetras??[]).map(c=>[c.i,c])))
// El mismo contorno protege la vía ante las casas nuevas, las heredadas y los árboles.
const reservas=reservasDeEpoca(epoca)
const reservasViales=reservas.flatMap(r=>r.planta)
const nuevas=espacial('recortar',{manzanas:propias.quedan,reservasViales,indexarHitos:epoca===6,obstaculosHitos:techosDeHitos(meta,epoca),metro:meta.metro})
// Las heredadas que entran en un hito en pie sin que el visor las suprima pierden lo que cae en su recinto (#491).
const {ciudad,informe}=integrarManzanasEpoca(datos,nuevas,epoca,{retiradas:[...heredadas.retiradas,...solar.zonas],abiertas:apertura.zonas,cuadras:cuadras.sustituidas,calles:calles.casas,trasFrentes,recortadas:recortarHeredadas(datos,epoca,meta.metro,{plantas:[...hitosConPlanta(),...reservas]}),metro:meta.metro})
// ningún árbol del patio viejo bajo la crujía nueva de una casa recortada tras un frente (#574)
const completas=sinArbolesBajoTechos([...heredadas.quedan,...devueltasAjustadas,...informe.manzanas].map(m=>({...m,arboles:m.arboles.map(a=>({...a,nace:epoca,muere:epoca===6?0:epoca+1}))})),informe.techosRecortadosTrasFrente)
// Mantener también la vegetación de expansión de 1946 que queda fuera de los nuevos solares.
const archivosArboles=[`${anterior}/arboles.bin`,...(epoca===6?['fuentes/derivados/1946/arboles-base.bin']:[])],arboles=[]
for(const bytes of await Promise.all(archivosArboles.map(p=>readFile(p))))for(let o=0;o<bytes.length;o+=8){const v=bytes.readUInt16LE(o+6);arboles.push({x:bytes.readUInt16LE(o),y:bytes.readUInt16LE(o+2),r:bytes.readUInt16LE(o+4)/10/meta.metro,nace:v&7,muere:(v>>3)&7,silvestre:!!(v&64)})}
const arbolado=cortarArbolesBajoTechos(arbolesParaManzanas(arboles,[],[...zonasDeArbolado(completas,retiradas),...zonasSinArboles([...solar.zonas,...apertura.zonas,...calles.zonas,...cuadras.sustituidas,...informe.techosRecortadosTrasFrente.map(limite=>({limite}))])],{epoca}),informe.techosRecortadosTrasFrente,epoca)
const despejado=despejarArbolado(completas,arbolado,epoca,reservas)
await mkdir(salida,{recursive:true})
const guardar=(n,d)=>writeFile(`${salida}/${n}`,JSON.stringify(d))
await guardar('ciudad.json',ciudad)
await guardar(`manzanas-${año}-informe.json`,{...informe,manzanas:despejado.manzanas,retiradasPorHito:retiradas,solaresDeHitos:solar.solares,recortesPorHito:solar.recortes,devueltosPorHito:solar.devueltos,callesAbiertas:calles.aperturas,clarosAbiertos:[...apertura.aperturas,...aperturaPropia.aperturas],sustituidasPorCuadra:cuadras.sustituidas,cobertura:seleccion.cobertura,descartadasTrasRetiro:seleccion.descartadasTrasRetiro??[],propuestaVisual:true,retiroSolicitadoM:1})
await writeFile(`${salida}/arboles.bin`,codificarArboles(despejado.arboles,meta.metro))
if(epoca===6)await writeFile(`${salida}/arboles-1946.bin`,Buffer.alloc(0)) // incluidos una sola vez en arboles.bin
const resumen={año,manzanas:completas.length,heredadas:heredadas.quedan.length,devueltas:devueltas.length,nuevas:nuevas.length,casasHeredadas:informe.casasHeredadas,casasNuevas:informe.casasNuevas,casasSustituidas:informe.casasSustituidas,casasRetiradasPorHito:informe.casasRetiradasPorHito,casasRetiradasPorCuadra:informe.casasRetiradasPorCuadra,sustituidasPorCuadra:cuadras.sustituidas.map(m=>m.id),casasRecortadasPorHito:informe.casasRecortadasPorHito,casasRetiradasPorCalle:informe.casasRetiradasPorCalle,casasRetiradasPorClaro:informe.casasRetiradasPorPlaza,casasRetiradasTrasFrente:informe.casasRetiradasTrasFrente,casasRecortadasTrasFrente:informe.casasRecortadasTrasFrente,retiradasPorHito:resumenDeRetiradas(retiradas),devueltasPorHito:resumenDeDevueltas(devueltas),solaresDeHitos:resumenDeSolares(solar.solares),partidasPorCalles:calles.partidas}
await guardar('resumen.json',resumen);console.log(resumen)
