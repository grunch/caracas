#!/usr/bin/env node
// Las plazas del plano de la época abren las manzanas heredadas (specs/13, R7; mecanismo 2 de #245): la
// geometría es de tools/geo/plazas_manzanas.py y lo que el pipeline hace con ella, de aplicarAjustes
// (tools/hitos-manzanas-lib.mjs). A diferencia de la franja de un hito, la apertura no vuelve con el tiempo.
import {spawnSync} from 'node:child_process'
import {paraMedir,aplicarAjustes} from './hitos-manzanas-lib.mjs'

const PY=process.env.PY??new URL('../.venv/bin/python',import.meta.url).pathname
const SCRIPT=new URL('./geo/plazas_manzanas.py',import.meta.url).pathname

/** Las plazas de la referencia de la época: solo las unidades `plaza` aprobadas (R7). */
export const plazasDeReferencia=referencia=>(referencia.unidades??[])
 .filter(u=>u.ocupacion==='plaza'&&u.estado==='aprobada').map(u=>({id:u.id,poligono:u.poligono}))

/** Las aperturas con la forma de los recortes que aplicarAjustes y casaEnZonas esperan. */
/**
 * Lo que los hitos en pie en la época le dicen a la apertura: `modeladas`, los claros de los hitos de suelo abierto
 * (`transitable`: la Plaza Mayor, el Parque Carabobo…), que ya son la plaza y no dejan que la unidad de la referencia
 * abra nada; y `recintos`, los de los demás hitos, que no son plaza (un edificio no es espacio abierto).
 */
export function sueloDeHitos(hitos,epoca){
 const enPie=hitos.filter(h=>(h.nace??0)<=epoca&&(!h.muere||h.muere>epoca))
 return {modeladas:enPie.filter(h=>h.transitable).flatMap(h=>h.planta??[]),
  recintos:enPie.filter(h=>!h.transitable).flatMap(h=>h.suprime?.length?h.suprime:h.planta??[])}
}

export const aperturasComoRecortes=aperturas=>aperturas.map(a=>({manzana:a.manzana,hito:`plaza:${a.plaza}`,poligono:a.poligono,areaM2:a.areaM2}))

/**
 * { manzanas, zonas, aperturas } de abrir en las manzanas las plazas del plano de la época. Las casas y los
 * árboles heredados de una apertura mueren en la época, como en una manzana retirada (quien llama pasa las
 * zonas a integrarManzanasEpoca y al arbolado). `modeladas` y `recintos`: los de sueloDeHitos.
 */
export function abrirPlazas(manzanas,plazas,metro,{modeladas=[],recintos=[]}={}){
 if(!plazas.length)return {manzanas,zonas:[],aperturas:[]}
 const r=spawnSync(PY,[SCRIPT],{input:JSON.stringify({manzanas:paraMedir(manzanas),plazas,metro,modeladas,recintos}),encoding:'utf8',maxBuffer:256*1024*1024})
 if(r.error||r.status!==0)throw new Error(r.error?.message??r.stderr)
 const a=JSON.parse(r.stdout)
 const {manzanas:salida,zonas}=aplicarAjustes(manzanas,{manzanas:a.manzanas,recortes:aperturasComoRecortes(a.aperturas),solares:[],ocupados:[]})
 return {manzanas:salida,zonas,aperturas:a.aperturas}
}
