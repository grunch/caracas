#!/usr/bin/env node
// El solar de un hito es de una sola manzana, en toda época (specs/13, R13; #245): la decisión es de
// tools/geo/solar_hitos.py y lo que el pipeline hace con ella, de aplicarAjustes (tools/hitos-manzanas-lib.mjs).
import {spawnSync} from 'node:child_process'
import {hitosConPlanta} from '../src/hitos/plantas.js'
import {paraMedir,aplicarAjustes} from './hitos-manzanas-lib.mjs'

const PY=process.env.PY??new URL('../.venv/bin/python',import.meta.url).pathname
const SCRIPT=new URL('./geo/solar_hitos.py',import.meta.url).pathname
export const NUCLEO_DE_CALZADA_M=4 // como tools/geo/vectorizar.py: el ancho que ninguna calle deja de tener

/** Los núcleos de calzada de las calles del plano de 1936 (`en1936` en tramos.json), en px: ningún solar entra ahí. */
export function nucleosDeCalzada(tramos,metro){
 const r=spawnSync(PY,['-c',`import json,sys
from shapely.geometry import LineString
from shapely.ops import unary_union
d=json.load(sys.stdin)
u=unary_union([LineString(t['linea']).buffer(d['ancho']/2,cap_style='flat') for t in d['tramos'] if t['en1936'] and len(t['linea'])>1])
ps=[u] if u.geom_type=='Polygon' else list(getattr(u,'geoms',[]))
json.dump([[list(v) for v in p.exterior.coords[:-1]] for p in ps if not p.is_empty],sys.stdout)`],
  {input:JSON.stringify({tramos,ancho:NUCLEO_DE_CALZADA_M/metro}),encoding:'utf8',maxBuffer:256*1024*1024})
 if(r.error||r.status!==0)throw new Error(r.error?.message??r.stderr)
 return JSON.parse(r.stdout)
}

/**
 * { manzanas, zonas, ocupados, devueltos, solares, recortes } de ajustar las manzanas al solar de los hitos en pie en la época.
 * `recortesPrevios`: las franjas que recortaron épocas anteriores (`recortesPorHito` del informe anterior): las de un hito que
 * ya no está vuelven a su manzana (`devueltos`); las demás siguen en `recortes`, que es lo que el informe de esta época guarda.
 */
export function ajustarAlSolar(manzanas,epoca,metro,{calzada=[],ocupadas=[],recortesPrevios=[],hitos=hitosConPlanta()}={}){
 const r=spawnSync(PY,[SCRIPT],{input:JSON.stringify({manzanas:paraMedir(manzanas).map((m,i)=>({...m,reservas:manzanas[i].reservas??[]})),hitos,epoca,metro,calzada,ocupadas:paraMedir(ocupadas),recortesPrevios}),encoding:'utf8',maxBuffer:256*1024*1024})
 if(r.error||r.status!==0)throw new Error(r.error?.message??r.stderr)
 const ajustes=JSON.parse(r.stdout)
 return {...aplicarAjustes(manzanas,ajustes),solares:ajustes.solares,recortes:ajustes.recortes}
}
