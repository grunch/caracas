// Complementa medir-rendimiento: separa memoria retenida de basura pendiente
// de recoger. Ejecutar contra los mismos builds y datos completos.
import {chromium} from '@playwright/test'
import {escenaListaParaHeap} from './escena-lista.mjs'
const [antes,despues]=process.argv.slice(2)
if(!antes||!despues)throw new Error('Uso: node tools/arco-sculta/medir-heap.mjs URL_MAIN URL_RAMA')
const resultados=[]
for(const url of [antes,despues]){
 const b=await chromium.launch({args:['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const p=await b.newPage()
  await p.goto(`${url}?sinintro&sinsw`)
  await p.waitForFunction(()=>window.lab?.ready&&window.lab?.casasListas&&window.lab?.lineaDeTiempo,null,{timeout:180000})
  await p.evaluate(()=>window.lab.lineaDeTiempo.elegir(6))
  // La ola espera el entorno de 1946, pero no los árboles iniciales ni el
  // segundo worker de El Silencio. Sus getters solo se asignan al terminar.
  await p.waitForFunction(escenaListaParaHeap,null,{timeout:180000})
  const cargas=await p.evaluate(()=>({arboles:Boolean(window.lab.arboles),silencioLejos:Boolean(window.lab.hitosSilencioLejos)}))
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('HeapProfiler.collectGarbage')
  resultados.push({url,epoca:1946,cargas,despuesDeGC:await cdp.send('Runtime.getHeapUsage')})
 }finally{await b.close()}
}
console.log(JSON.stringify(resultados,null,2))
