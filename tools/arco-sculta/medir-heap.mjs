// Complementa medir-rendimiento: separa memoria retenida de basura pendiente
// de recoger. Ejecutar contra los mismos builds y datos completos.
import {chromium} from '@playwright/test'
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
  await p.waitForFunction(()=>window.lab.ciudad.U.uEpocaA.value===6&&window.lab.ciudad.U.uOlaEpoca.value>=9000,null,{timeout:180000})
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('HeapProfiler.collectGarbage')
  resultados.push({url,epoca:1946,despuesDeGC:await cdp.send('Runtime.getHeapUsage')})
 }finally{await b.close()}
}
console.log(JSON.stringify(resultados,null,2))
