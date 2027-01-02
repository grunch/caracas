// node tests/e2e/arbolado.mjs URL carpeta [vistas.json]
// Árboles de calles y patios vistos a pie en cuatro épocas, en Alto y con la GPU. Sin `vistas.json` busca árboles a los
// que se llega caminando y guarda sus cámaras en la carpeta. Con él repite esas mismas cámaras en otra versión.
import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {abrirPagina,argumentosDeChromium,prepararSitio,ponerModo,ponerCamara,ponerEpocaDeToma,esperarDetalle} from './capturas-referencia-pagina.mjs'
const [url,salida,fijas]=process.argv.slice(2)
await mkdir(salida,{recursive:true})
const nav=await chromium.launch({args:argumentosDeChromium(true)})
const errores=[]
try{
  const {pagina:p}=await abrirPagina(nav,{ancho:960,alto:600,semilla:1101})
  p.on('pageerror',e=>errores.push(e.message))
  const sitio=await prepararSitio(p,{url,parametros:'?capture&detalleZona=1&ensayoEpocas&sinintro&sinsw&semillaPaseo=1101'})
  sitio.planos=[]
  await p.waitForFunction(()=>window.lab.arboles&&window.lab.selectorDetalle,null,{timeout:120000})
  await p.evaluate(()=>{const q=new URLSearchParams(location.search);q.delete('capture');window.lab.selectorDetalle.actualizar({params:q});document.querySelector('input[name=detalle][value=alto]').click()})
  await ponerModo(p,'color')
  const plan=fijas?JSON.parse(await readFile(fijas,'utf8')):null, hechas=[]
  for(const [e,año] of [[1,1772],[3,1889],[4,1911],[5,1936]]){
    await ponerEpocaDeToma(p,{año},sitio)
    const ep=await p.evaluate(()=>window.lab.ciudad.U.uEpocaA.value)
    const lista=plan?plan.filter(v=>v.año===año):await p.evaluate(ep=>{
      const c=[]
      for(const g of window.lab.arboles.userData.grupos){
        if(g.silvestre||g.nace>ep||(g.muere&&ep>=g.muere))continue
        const a=g.cerca.instanceMatrix.array
        for(let i=0;i<g.cuantos;i++){const x=a[i*16+12],z=a[i*16+14],r=a[i*16],d=Math.hypot(x,z);if(r>=2.2&&d>90&&d<1300)c.push({x,z,r})}
      }
      const paso=Math.max(1,Math.floor(c.length/40));return c.filter((_,i)=>i%paso===0)
    },ep)
    let n=0
    for(const t of lista){
      if(n>=7)break
      let v=t
      if(!plan){
        await ponerCamara(p,{camara:'a-pie',vista:{x:t.x+8,z:t.z+6,yaw:0}})
        const c=await p.evaluate(()=>window.lab.camera.position.toArray())
        const d=Math.hypot(c[0]-t.x,c[2]-t.z)
        if(d<5||d>17)continue
        v={año,camara:'a-pie',d,arbol:t,vista:{x:c[0],z:c[2],yaw:Math.atan2(c[0]-t.x,c[2]-t.z)}}
      }
      await ponerCamara(p,v)
      await esperarDetalle(p).catch(()=>{})
      await p.evaluate(()=>window.lab.pedirCuadro(6)); await p.waitForTimeout(700)
      await p.screenshot({path:`${salida}/${año}-${n}.png`})
      hechas.push(v);n++
      console.log(año,n,JSON.stringify(v.vista))
    }
  }
  await writeFile(salida+'/vistas.json',JSON.stringify(hechas,null,1))
  console.log('errores',errores.length,errores.slice(0,3))
}finally{await nav.close()}
