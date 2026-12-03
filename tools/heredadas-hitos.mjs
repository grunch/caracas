/**
 * Las casas heredadas que entran en un hito en pie sin que el visor las suprima, recortadas (#491): decide
 * tools/heredadas-hitos-lib.mjs, recorta tools/geo/heredadas_hitos.py. Devuelve lo que integrarManzanasEpoca espera
 * en `recortadas`: índice → huella nueva (o null, si no queda un resto útil). Las que apenas rozan quedan afuera.
 */
import {spawnSync} from 'node:child_process'
import {hitosConPlanta} from '../src/hitos/plantas.js'
import {zonasDeSupresion} from '../src/hitos/suprimir.js'
import {HITOS} from '../src/hitos/datos/index.js'
import {heredadasEnHitos} from './heredadas-hitos-lib.mjs'

const PY=process.env.PY??new URL('../.venv/bin/python',import.meta.url).pathname
const SCRIPT=new URL('./geo/heredadas_hitos.py',import.meta.url).pathname

export function recortarHeredadas(datos,epoca,metro,{plantas=hitosConPlanta(),zonas=zonasDeSupresion(HITOS)}={}){
 const candidatas=heredadasEnHitos(datos,epoca,{plantas,zonas})
 if(!candidatas.length)return new Map()
 const huella=i=>{const [inicio,n]=datos.techos[i];return Array.from({length:n},(_,k)=>datos.vertices.slice((inicio+k)*2,(inicio+k)*2+2))}
 const r=spawnSync(PY,[SCRIPT],{input:JSON.stringify({casas:candidatas.map(c=>({...c,huella:huella(c.i)})),metro}),encoding:'utf8',maxBuffer:128*1024*1024})
 if(r.error||r.status!==0)throw new Error(r.error?.message??r.stderr)
 return new Map(JSON.parse(r.stdout).filter(c=>!c.igual).map(c=>[c.i,c.huella]))
}
