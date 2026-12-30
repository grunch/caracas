import {chromium} from 'playwright'
import {argumentosDeChromium} from './capturas-referencia-pagina.mjs'
// node tests/e2e/medir-paseantes.mjs http://localhost:5497
// Ejecutar contra Vite. Se compara la cobertura de los dos cuerpos, sin la ciudad.
const url=process.argv[2]
if(!url)throw Error('Falta la URL del servidor de desarrollo')
const b=await chromium.launch({args:argumentosDeChromium(true)})
try{
  const p=await b.newPage({viewport:{width:960,height:600}})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))})
  await p.route('**/estudio-1911',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await p.goto(new URL('/estudio-1911',url).href)
  console.log(await p.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js')
    const {crearPaseantes}=await import('/src/graficos/personas/instancias.js')
    const {poseHumana}=await import('/src/graficos/personas/ciclos.js')
    const {silueta}=await import('/src/graficos/personas/siluetas.js')
    const {caminar,reparto}=await import('/src/graficos/habitantes.js')
    const r=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true})
    r.setSize(960,600)
    const gl=r.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info')
    const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'no identificada'
    document.body.append(r.domElement)
    const cam=new T.PerspectiveCamera(50,1.6,.1,40)
    cam.position.set(0,1,0)
    const escena=new T.Scene(), modelo=crearPaseantes(escena)
    const sol=new T.DirectionalLight(0xfff5dd,2.2)
    sol.position.set(-3,5,4)
    escena.add(sol,new T.HemisphereLight(0xfffaff,0xb4a493,1.9))
    const actores=reparto(4).slice(0,12).map((a,i)=>({a,x:(i%6-2.5)*.72,y:0,z:-3-Math.floor(i/6),giro:.25,pose:caminar(a,1)}))
    const pixels=esc=>{r.render(esc,cam); const buf=new Uint8Array(960*600*4);gl.readPixels(0,0,960,600,gl.RGBA,gl.UNSIGNED_BYTE,buf);return buf}
    const medidas=[]
    for(const nivel of [1,2])for(const t of [13.222,14.222,16.222]){
        const ref=new T.Scene(), dos=actores.slice(0,2).map((a,i)=>({...a,x:i-.5,pose:caminar(a.a,t)}))
        for(const actor of dos){
          const {a,x,y,z,giro,pose}=actor
          const g=silueta(a.k%3===1,nivel===2)
          const matrices=poseHumana(pose)
          const {position,hueso,peso}=g.attributes
          for(let i=0;i<position.count;i++){
            const v=new T.Vector3().fromBufferAttribute(position,i)
            const q=v.clone().applyMatrix4(matrices[hueso.getX(i)]).multiplyScalar(peso.getX(i))
            q.addScaledVector(v.applyMatrix4(matrices[hueso.getY(i)]),peso.getY(i))
            position.setXYZ(i,q.x,q.y,q.z)
          }
          const m=new T.Mesh(g,new T.MeshBasicMaterial())
          m.scale.setScalar(.93+.025*(a.k%5))
          m.rotation.y=giro;m.position.set(x,y,z);ref.add(m)
        }
        modelo.actualizar(dos,cam,600,nivel)
        const cpu=pixels(ref),tarjeta=pixels(escena)
        for(const m of ref.children){m.geometry.dispose();m.material.dispose()}
        let delta=0,area=0
        for(let i=3;i<cpu.length;i+=4){if(cpu[i]!==tarjeta[i])delta++;if(cpu[i])area++}
        if(area<2000 || delta>area*.01)throw Error(JSON.stringify({nivel,t,delta,area}))
        medidas.push({nivel,t,delta,area})
    }
    // Descartar el calentamiento. Sincronizar una vez por serie para contar también
    // el trabajo de la tarjeta, sin forzar una lectura completa en cada cuadro.
    const series=[]
    for(const n of [0,1,6,12]){
      const grupo=actores.slice(0,n), nivel=n===6?1:2
      const tiempos=[]
      for(let k=0;k<6;k++){
        const inicio=performance.now()
        for(let i=0;i<90;i++){
          for(const actor of grupo)actor.pose=caminar(actor.a,i/30)
          modelo.actualizar(grupo,cam,600,nivel)
          r.render(escena,cam)
        }
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
        if(k)tiempos.push((performance.now()-inicio)/90)
      }
      if(r.info.render.calls!==Math.min(n,2))throw Error("Número de lotes inesperado")
      series.push({n,llamadas:r.info.render.calls,triangulos:r.info.render.triangles,ms:tiempos.sort((x,y)=>x-y)[2]})
    }
    modelo.liberar()
    r.dispose()
    return {gpu,medidas,series}
  }))

}finally{await b.close()}
