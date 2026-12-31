// node tests/e2e/vestuario-epocas.mjs archivo.png [puerto]
// La lámina prueba la deformación de cada traje. No introduce bancos en el mercado.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { argumentosDeChromium } from './capturas-referencia-pagina.mjs'

const [path,puerto='5267']=process.argv.slice(2)
if(!path)throw Error('Falta la ruta de la lámina')
const server=await createServer({configFile:false,server:{port:Number(puerto),strictPort:true,host:'127.0.0.1'},
  plugins:[{name:'lamina',configureServer(s){
    s.middlewares.use('/lamina',(_,res)=>{
      res.setHeader('Content-Type','text/html')
      res.end('<!doctype html><meta charset=utf-8><title>Vestuario</title>')
    })
  }}]})
let browser
try{
  await server.listen()
  browser=await chromium.launch({args:argumentosDeChromium(true)})
  const page=await browser.newPage({viewport:{width:1120,height:1104}})
  const errores=[]
  page.on('pageerror',error=>errores.push(error.message))
  page.on('console',m=>{if(m.type()==='error' && !m.text().includes('404'))errores.push(m.text())})
  await page.goto('http://127.0.0.1:'+puerto+'/lamina')
  await page.evaluate(async()=>{
    const { crearPaseantes }=await import('/src/graficos/personas/instancias.js')
    const T=await import('/node_modules/three/build/three.module.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(1000,180)
    const escena=new T.Scene(),cam=new T.PerspectiveCamera(22,1000/180,.1,40)
    cam.position.set(0,.91,5.2)
    const sol=new T.DirectionalLight(0xfff6dd,2.7)
    sol.position.set(-4,7,4)
    escena.add(sol,new T.HemisphereLight(0xffffff,0xb4a994,1.8))
    const modelo=crearPaseantes(escena)
    document.body.style='margin:0;background:#f4f1ea;color:#233734;font:28px Georgia'
    for(const [i,año] of [1772,1843,1889,1911,1936,1946].entries()){
      const fila=document.createElement('div')
      fila.style='display:flex;align-items:center;justify-content:space-around;height:183px;border-bottom:1px solid #cac7bf'
      fila.textContent=año
      const gente=Array.from({length:10},(_,k)=>{
        const asiento=Number(k>=7)
        const paso=k<4?(k%2?-.85:.85):0
        return {a:{tipo:'persona',k,tiempo:2},pose:{paso,fase:.4*paso,asiento,gesto:k===5?.65:0,
          alturaAsiento:.45/(.93+.025*(k%5)),reposo:k===4?1:0},x:(k-4.5)*1.07,y:0,z:0,giro:[.3,-.7,1.3,-1.4,0,.42,2.8,-.7,1.3,0][k]}
      })
      if(modelo.actualizar(gente,cam,180,2,null,null,i+1).size!==10)throw Error('Faltan figuras')
      r.setClearColor(i%2?0xeae6dd:0xf4f1ea)
      r.render(escena,cam)
      const foto=new Image()
      foto.src=r.domElement.toDataURL()
      await foto.decode()
      fila.append(foto)
      document.body.append(fila)
    }
    modelo.liberar()
    r.dispose()
  })
  if(errores.length)throw Error(errores.join('\n'))
  await page.screenshot({path})
}finally{
  await browser?.close()
  await server.close()
}
