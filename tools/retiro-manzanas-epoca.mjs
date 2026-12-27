#!/usr/bin/env node
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {casasDeManzana} from './manzanas-1772-lib.mjs'
import {integrarManzanasEpoca} from './manzanas-1843-lib.mjs'
import {espacial,techosDeHitos} from './manzanas-completas.mjs'
import {arbolesParaManzanas} from './manzanas-arboles-lib.mjs'
import {codificarArboles} from './arboles-lib.mjs'
import {retirarPorHitos} from './hitos-manzanas.mjs'
import {resumenDeRetiradas,resumenDeSolares,zonasDeArboladoEpoca} from './hitos-manzanas-lib.mjs'
import {ajustarAlSolar,nucleosDeCalzada} from './solar-hitos.mjs'
import {recortarHeredadas} from './heredadas-hitos.mjs'
import {abrirPlazas,plazasDeReferencia,sueloDeHitos} from './plazas-manzanas.mjs'
import {hitosConPlanta} from '../src/hitos/plantas.js'
import {reservasDeEpoca,unidadesDeClaros} from './claros-viales.mjs'
import {despejarArbolado} from './ramal-palo-grande.mjs'
const [añoTxt,anterior,salida]=process.argv.slice(2),año=Number(añoTxt),epoca=[1772,1843,1889].indexOf(año)+1
if(![2,3].includes(epoca)||!anterior||!salida)throw Error('Uso: retiro-manzanas-epoca.mjs <1843|1889> carpeta-anterior carpeta-salida')
const leer=async p=>JSON.parse(await readFile(p,'utf8'))
const previo=[1772,1843][epoca-2]
const [datos,heredado,base,meta,tramos]=await Promise.all([leer(`${anterior}/ciudad.json`),leer(`${anterior}/manzanas-${previo}-informe.json`),leer(`fuentes/derivados/epocas/manzanas-${año}-informe.json`),leer('fuentes/derivados/1936/mosaico.json'),leer('fuentes/derivados/1936/tramos.json')])
// La base de 1843 y 1889 conserva las cuñas del plano inicial. Sus ids siguen
// descartados aunque ya no haya una manzana que heredar en el informe de retiro.
const { cunasAisladas = [] } = heredado
const ids = new Set([...heredado.manzanas.map(m => m.id), ...cunasAisladas])
const nuevas = base.manzanas.filter(m => !ids.has(m.id))
const r=spawnSync(process.env.PY??'.venv/bin/python',['tools/geo/retiro_manzanas.py'],{input:JSON.stringify({manzanas:nuevas,metros:1,metro:meta.metro}),encoding:'utf8',maxBuffer:128*1024*1024})
if(r.error||r.status!==0)throw Error(r.error?.message??r.stderr)
// Las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; mecanismo 2 de #245): lo que una
// unidad `plaza` de la referencia pisa deja de ser suelo de manzana; sus casas y árboles heredados mueren acá.
// Los caminos del plano que una heredada tapaba la abren igual (#270, tools/claros-viales.mjs).
// en 1889, la plaza «B» y el pasaje del plano de Mestre en la cuadra de San Jacinto (#639)
const referencia=await leer(`tools/geo/referencias/${año===1843?'1843-manzanas':'1889-plazas'}.json`)
const apertura=abrirPlazas(heredado.manzanas,[...plazasDeReferencia(referencia),...unidadesDeClaros(epoca)],meta.metro,sueloDeHitos(hitosConPlanta(),epoca))
// Ningún hito sobre una manzana (specs/13, R13): la que un hito ocupa en esta época se retira entera, sea heredada o nueva.
const heredadas=retirarPorHitos(apertura.manzanas,epoca,meta.metro),propias=retirarPorHitos(JSON.parse(r.stdout),epoca,meta.metro)
const retiradas=[...heredadas.retiradas,...propias.retiradas]
// El solar de un hito es de una sola manzana (R13; #245): la que tiene la mayor parte gana lo que quedaba fuera; las demás pierden su franja.
const solar=ajustarAlSolar([...heredadas.quedan,...propias.quedan],epoca,meta.metro,{calzada:nucleosDeCalzada(tramos.tramos,meta.metro),ocupadas:retiradas,recortesPrevios:heredado.recortesPorHito??[]})
const idsPropias=new Set(propias.quedan.map(m=>m.id)),esPropia=m=>idsPropias.has(m.recortadaDe??m.id)
const heredadasQueQuedan=solar.manzanas.filter(m=>!esPropia(m))
let manzanas=solar.manzanas.filter(esPropia)
for(const m of manzanas)m.casas=casasDeManzana(m,{metro:meta.metro})
const reservas=reservasDeEpoca(epoca)
manzanas=espacial('recortar',{manzanas,reservasViales:reservas.flatMap(r=>r.planta),obstaculosHitos:techosDeHitos(meta,epoca),metro:meta.metro})
// Las heredadas que entran en un hito en pie sin que el visor las suprima pierden lo que cae en su recinto (#491).
const {ciudad,informe}=integrarManzanasEpoca(datos,manzanas,epoca,{retiradas:[...heredadas.retiradas,...solar.zonas],abiertas:apertura.zonas,recortadas:recortarHeredadas(datos,epoca,meta.metro,{plantas:[...hitosConPlanta(),...reservas]})})
const completas=[...heredadasQueQuedan,...informe.manzanas].map(m=>({...m,arboles:m.arboles.map(a=>({...a,nace:epoca,muere:epoca+1}))}))
const porId=new Map(completas.map(m=>[m.id,m])),bytes=await readFile(`${anterior}/arboles.bin`),arboles=[]
for(let o=0;o<bytes.length;o+=8){const v=bytes.readUInt16LE(o+6);arboles.push({x:bytes.readUInt16LE(o),y:bytes.readUInt16LE(o+2),r:bytes.readUInt16LE(o+4)/10/meta.metro,nace:v&7,muere:(v>>3)&7,silvestre:!!(v&64)})}
const despejado=despejarArbolado(completas,arbolesParaManzanas(arboles,[],zonasDeArboladoEpoca(base.manzanas,completas,[...solar.zonas,...apertura.zonas],solar.solares),{epoca}),epoca,reservas)
await mkdir(salida,{recursive:true})
const guardar=(nombre,d)=>writeFile(`${salida}/${nombre}`,JSON.stringify(d))
await guardar('ciudad.json',ciudad)
await guardar(`manzanas-${año}-informe.json`,{...informe,cunasAisladas,manzanas:despejado.manzanas,retiradasPorHito:retiradas,solaresDeHitos:solar.solares,recortesPorHito:solar.recortes,devueltosPorHito:solar.devueltos,plazasAbiertas:apertura.aperturas,propuestaVisual:true,retiroSolicitadoM:1})
await writeFile(`${salida}/arboles.bin`,codificarArboles(despejado.arboles,meta.metro))
const resumen={año,manzanas:completas.length,heredadas:heredado.manzanas.length,nuevas:manzanas.length,excepciones:completas.filter(m=>m.limiteRetiro).map(m=>m.id),casasHeredadas:informe.casasHeredadas,casasNuevas:informe.casasNuevas,casasRetiradasPorHito:informe.casasRetiradasPorHito,casasRecortadasPorHito:informe.casasRecortadasPorHito,casasRetiradasPorPlaza:informe.casasRetiradasPorPlaza,retiradasPorHito:resumenDeRetiradas(retiradas),solaresDeHitos:resumenDeSolares(solar.solares),plazasAbiertas:apertura.aperturas.map(a=>({manzana:a.manzana,plaza:a.plaza,areaM2:Math.round(a.areaM2)}))}
await guardar('resumen.json',resumen);console.log(resumen)
