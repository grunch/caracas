#!/usr/bin/env node
// En 1936 y 1946 las calles del plano de 1936 que cruzan una manzana heredada la parten (specs/13, R13; mecanismo 3 de #245):
// la geometría es de tools/geo/calles_manzanas.py y lo que el pipeline hace con ella, de aplicarAjustes
// (tools/hitos-manzanas-lib.mjs). La franja de calzada no vuelve nunca: la calle es del plano.
import {spawnSync} from 'node:child_process'
import {paraMedir,aplicarAjustes} from './hitos-manzanas-lib.mjs'

const PY=process.env.PY??new URL('../.venv/bin/python',import.meta.url).pathname
const SCRIPT=new URL('./geo/calles_manzanas.py',import.meta.url).pathname
export const CALLE_1936='calle-1936' // quien abre la franja, en las zonas que matan casas y árboles
export const EPOCA_DEL_PLANO=5 // 1936: desde esa época las calles del plano parten las manzanas heredadas
/** ¿La levantó el plano de 1936 o uno posterior (`M5-…`, `M6-…`)? Sus casas son el dato: no se parte. */
export const esDelPlano=m=>{const e=/^M(\d)-/.exec(m.recortadaDe??m.id);return !!e&&Number(e[1])>=EPOCA_DEL_PLANO} // `M1889-…` es de 1889

/** Las franjas con la forma de los recortes que aplicarAjustes y casaEnZonas esperan. */
export const franjasComoRecortes=aperturas=>aperturas.map(a=>({manzana:a.manzana,hito:CALLE_1936,poligono:a.poligono,areaM2:a.areaM2}))

/** Las franjas como zonas sin árboles, con sus huecos: lo que un circuito de calles encierra no es franja. */
export const zonasDeFranjas=aperturas=>aperturas.map(a=>({id:a.manzana,hito:CALLE_1936,poligono:a.poligono,huecos:a.huecos??[]}))

/** { manzana: [partes nuevas] } de las manzanas partidas, para el resumen del paso. */
export const resumenDePartidas=manzanas=>Object.fromEntries(Object.entries(Object.groupBy(manzanas.filter(m=>m.recortadaDe),m=>m.recortadaDe)).map(([id,partes])=>[id,partes.map(p=>p.id)]))

/**
 * [[índice, huella]] de las casas generadas que la época hereda (las mismas que integrarManzanasEpoca copia como
 * heredadas): las candidatas a morir sobre una franja de calzada.
 */
export function huellasHeredadas(datos,epoca){
 const salida=[]
 datos.vida.forEach(([n,f],i)=>{
  if(!(datos.paletas?.[i]>0&&n>=1&&n<epoca&&f===epoca))return
  const [inicio,k]=datos.techos[i]
  salida.push([i,Array.from({length:k},(_,j)=>datos.vertices.slice((inicio+j)*2,(inicio+j)*2+2))])
 })
 return salida
}

/**
 * { manzanas, zonas, aperturas, partidas, casas } de partir las manzanas heredadas por los núcleos de calzada de 1936
 * (`nucleosDeCalzada`). Antes de la época del plano no hace nada, y las que levantó el propio plano no se parten.
 * `casas`: los índices de las `huellas` (huellasHeredadas) con un décimo o más sobre lo abierto: mueren en la época. Las casas y los árboles heredados de las franjas
 * mueren en la época (quien llama pasa las zonas a integrarManzanasEpoca y al arbolado).
 */
export function partirPorCalles(manzanas,calzada,metro,epoca,{huellas=[]}={}){
 if(epoca<EPOCA_DEL_PLANO||!calzada.length)return {manzanas,zonas:[],aperturas:[],partidas:{},casas:new Set()}
 const r=spawnSync(PY,[SCRIPT],{input:JSON.stringify({manzanas:paraMedir(manzanas),calzada,metro,salvo:manzanas.filter(esDelPlano).map(m=>m.id),huellas}),encoding:'utf8',maxBuffer:256*1024*1024})
 if(r.error||r.status!==0)throw new Error(r.error?.message??r.stderr)
 const a=JSON.parse(r.stdout)
 const {manzanas:salida}=aplicarAjustes(manzanas,{manzanas:a.manzanas,recortes:franjasComoRecortes(a.aperturas),solares:[],ocupados:[]})
 return {manzanas:salida,zonas:zonasDeFranjas(a.aperturas),aperturas:a.aperturas,partidas:resumenDePartidas(a.manzanas),casas:new Set(a.casas)}
}
