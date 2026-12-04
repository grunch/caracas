// Comparación con la misma cámara en main y en la rama; seis épocas y tinta.
import {chromium} from '@playwright/test'
import {mkdir,writeFile} from 'node:fs/promises'
const url=process.argv[2]||'http://localhost:5295/'
const destino=process.argv[3]||'docs/capturas/plaza-bolivar/despues'
await mkdir(destino,{recursive:true})
const navegador=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const pagina=await navegador.newPage({viewport:{width:1440,height:900}}),errores=[]
 pagina.on('pageerror',e=>errores.push(e.message))
 await pagina.goto(`${url}?capture&sinintro&sinsw`,{timeout:300000})
 await pagina.waitForFunction(()=>window.lab?.ready&&window.lab.casasListas&&window.lab.lineaDeTiempo&&window.lab.relieve,null,{timeout:300000})
 await pagina.evaluate(()=>{const l=window.lab;l.levantar(true);l.alternarColor(true);l.alternarMarcas(false);l.ciudad.U.uOla.value=1e5})
 for(const [i,anio] of [1772,1843,1889,1911,1936,1946].entries()){
  await pagina.evaluate(e=>window.lab.lineaDeTiempo.elegir(e),i+1)
  await pagina.waitForFunction(e=>window.lab.ciudad.U.uEpocaA.value===e&&window.lab.ciudad.U.uOlaEpoca.value>=9000,i+1,{timeout:180000})
  await pagina.evaluate(()=>{window.lab.cam.jump({x:-6,z:-5,dist:180,yaw:.6,pitch:.9});window.lab.pedirCuadro(4)})
  await pagina.waitForTimeout(1800)
  await pagina.screenshot({path:`${destino}/${anio}.png`,timeout:180000})
 }
 await pagina.evaluate(()=>{window.lab.alternarColor(false);window.lab.pedirCuadro(4)})
 await pagina.waitForTimeout(2000);await pagina.screenshot({path:`${destino}/1946-tinta.png`,timeout:180000})
 await writeFile(`${destino}/resultado.json`,JSON.stringify({errores,url},null,2))
 if(errores.length)throw new Error(errores.join('\n'))
 console.log('Seis épocas y tinta capturadas sin errores de página')
}finally{await navegador.close()}
