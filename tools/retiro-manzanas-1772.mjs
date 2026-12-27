#!/usr/bin/env node
// Piloto aislado: no ejecuta los integradores de épocas posteriores ni publica datos.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {esManzanaResidual,casasDeManzana,casasDeManzana1772,integrarManzanas1772,ANCHO_CALLE_1772_M,RETIRO_CALLE_1772_M} from './manzanas-1772-lib.mjs'
import {espacial,techosDeHitos} from './manzanas-completas.mjs'
import {areaConSigno} from '../src/poligono.js'
import {arbolesParaManzanas,sinArbolesEnCalzada} from './manzanas-arboles-lib.mjs'
import {codificarArboles} from './arboles-lib.mjs'
import {retirarPorHitos} from './hitos-manzanas.mjs'
import {resumenDeRetiradas,resumenDeSolares} from './hitos-manzanas-lib.mjs'
import {ajustarAlSolar,nucleosDeCalzada} from './solar-hitos.mjs'
import {tramosDibujables} from './calles-epoca-lib.mjs'
const [entrada,arbolesEntrada,salida,distancia=String(RETIRO_CALLE_1772_M)]=process.argv.slice(2)
if(!entrada||!arbolesEntrada||!salida)throw Error('Uso: node tools/retiro-manzanas-1772.mjs ciudad-final.json arboles.bin carpeta-salida [metros=1.2]')
const leer=async p=>JSON.parse(await readFile(p,'utf8'))
const EDIFICADO_1772='fuentes/derivados/1936/edificado-1772.png' // lo que el plano de 1772 pinta edificado, ya calzado
const RELIEVE='public/datos/relieve.bin' // con él se quitan las alas que el terreno taparía
const [datos,base,meta,tramos,calles1772,unidades,cauces]=await Promise.all([leer(entrada),leer('fuentes/derivados/epocas/manzanas-1772-informe.json'),leer('fuentes/derivados/1936/mosaico.json'),leer('fuentes/derivados/1936/tramos.json'),leer('tools/geo/referencias/1772-calles-1936.json'),leer('tools/geo/referencias/1772-unidades.json'),leer('tools/geo/referencias/1772-cauces.json')])
if(cauces.huella_calce!==calles1772.huella_calce)throw Error('Los cauces y las calles de 1772 tienen calces distintos: regenerar las referencias')
const agua=[...cauces.reserva,...cauces.agua_1936] // el lecho con su orilla: ni casas ni árboles (#977)
const r=spawnSync(process.env.PY??'.venv/bin/python',['tools/geo/retiro_manzanas.py'],{input:JSON.stringify({manzanas:base.manzanas,metros:Number(distancia),metro:meta.metro}),encoding:'utf8',maxBuffer:128*1024*1024})
if(r.error||r.status!==0)throw Error(r.error?.message??r.stderr)
// Ningún hito sobre una manzana (specs/13, R13): la que un hito ocupa se retira entera, sin casas, árboles ni suelo.
const {quedan,retiradas}=retirarPorHitos(JSON.parse(r.stdout),1,meta.metro)
// El solar de un hito es de una sola manzana (R13; #245): la que tiene la mayor parte gana lo que quedaba fuera; las demás pierden su franja.
const solar=ajustarAlSolar(quedan,1,meta.metro,{calzada:nucleosDeCalzada(tramos.tramos,meta.metro),ocupadas:retiradas})
let manzanas=solar.manzanas
// Solo la 1772 que se ve: la cuenta de casas de las demás épocas sigue siendo cantidadPorDistancia (#974, R12).
const parciales=new Set(unidades.unidades.filter(u=>u.ocupacion==='parcial').map(u=>u.id)),areaM2=m=>Math.abs(areaConSigno(m.limite??m.poligono))*meta.metro**2
manzanas=manzanas.map(m=>{const cantidadCasas=casasDeManzana1772({id:m.id,distancia:m.distancia,areaM2:areaM2(m)}),n={...m,cantidadCasas,parcial:parciales.has(m.id)};return {...n,casas:casasDeManzana(n,{metro:meta.metro})}})
// Ninguna casa ni árbol de 1772 en las calles que dibuja el sitio, de pared a pared (R2 y R4, #799, #970): las mismas que pinta el suelo
// (public/plano/calles-1772.png, tools/calles-epoca-lib.mjs), no las de la referencia de la fase 3.
const ejesCalzada=tramosDibujables(calles1772).map(t=>t.puntos)
manzanas=espacial('recortar',{manzanas,obstaculosHitos:techosDeHitos(meta,1),metro:meta.metro,ejesCalzada,nucleoCalzadaM:ANCHO_CALLE_1772_M,agua,depurar1772:EDIFICADO_1772,relieve:RELIEVE})
// El lindero y la calzada ya recortaron cada huella. No heredar el fragmento,
// sus árboles de patio ni su mancha de suelo como una manzana completa.
const cunas = manzanas.filter(m => esManzanaResidual(m, meta.metro))
const cunasAisladas = cunas.map(m => m.id)
const descartadas = new Set(cunas)
manzanas = manzanas.filter(m => !descartadas.has(m))
const {ciudad,informe}=integrarManzanas1772(datos,manzanas,{metro:meta.metro,reemplazarTodo:true})
const bytes=await readFile(arbolesEntrada),arboles=[]
for(let o=0;o<bytes.length;o+=8){const vida=bytes.readUInt16LE(o+6);arboles.push({x:bytes.readUInt16LE(o),y:bytes.readUInt16LE(o+2),r:bytes.readUInt16LE(o+4)/10/meta.metro,nace:vida&7,muere:(vida>>3)&7,silvestre:!!(vida&64)})}
const arbolesDe=new Map(manzanas.map(m=>[m.id,m.arboles]))
const zonas=base.manzanas.map(m=>({...m,arboles:arbolesDe.get(m.id)??[]}))
const nuevos=sinArbolesEnCalzada(arbolesParaManzanas(arboles,[],zonas),{ejes:calles1772.tramos.map(t=>t.puntos),anchoM:ANCHO_CALLE_1772_M,metro:meta.metro,epoca:1})
await mkdir(salida,{recursive:true})
const versionados=await leer('src/manzanas/retiro-1772-piloto.json'),ids=Object.keys(versionados)
const guardar=(n,d)=>writeFile(path.join(salida,n),JSON.stringify(d))
const contornos=Object.fromEntries(manzanas.filter(m=>ids.includes(m.id)).map(m=>[m.id,[{vida:[1,2],poligono:m.poligono}]]))
await guardar('contornos-piloto.json',contornos)
if(Number(distancia)===RETIRO_CALLE_1772_M&&!isDeepStrictEqual(contornos,versionados))throw Error('Contornos de balcones desactualizados: revisar y copiar contornos-piloto.json a src/manzanas/retiro-1772-piloto.json antes de publicar.')
await guardar('ciudad.json',ciudad)
await guardar('manzanas-1772-informe.json',{...informe,cunasAisladas,retiradasPorHito:retiradas,solaresDeHitos:solar.solares,recortesPorHito:solar.recortes,propuestaVisual:true,retiroSolicitadoM:Number(distancia)})
await writeFile(path.join(salida,'arboles.bin'),codificarArboles(nuevos,meta.metro))
const recortadas=manzanas.filter(m=>m.recorteCalzadaM2>0)
const quitadas=k=>manzanas.reduce((s,m)=>s+(m.depuradas?.[k]??0),0)
const resumen={retiroM:Number(distancia),depuradas:{cunasAisladas,restos:quitadas('restos'),sinEdificar:quitadas('sinEdificar'),alasEnCuna:quitadas('alasEnCuna'),alasEnterradas:quitadas('alasEnterradas')},recorteCalzada:{manzanas:recortadas.length,m2:Math.round(recortadas.reduce((s,m)=>s+m.recorteCalzadaM2,0))},ajustadas:manzanas.filter(m=>m.retiroAplicadoM>0).length,excepciones:manzanas.filter(m=>m.limiteRetiro).map(m=>({id:m.id,motivo:m.limiteRetiro})),casas:informe.casasNuevas,retiradasPorHito:resumenDeRetiradas(retiradas),solaresDeHitos:resumenDeSolares(solar.solares)}
await guardar('resumen.json',resumen);console.log(JSON.stringify(resumen,null,2))
