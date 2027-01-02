// node tests/e2e/piloto-v14.mjs URL carpeta [--video] [--sondas] [mercado torre banco valle]
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {escenas,ruta,sonda,figurasListas} from '../../tools/piloto-v14.mjs'
import {abrirPagina,argumentosDeChromium,prepararSitio,ponerModo,ponerCamara,ponerEpocaDeToma,esperarDetalle} from './capturas-referencia-pagina.mjs'

function instrumentar(sonda){
  const gl=WebGL2RenderingContext.prototype
  const {shaderSource,useProgram}=gl
  const sitios=new WeakMap()
  window.piloto={vista:0,programas:0}
  gl.shaderSource=function(shader,fuente){shaderSource.call(this,shader,sonda(fuente))}
  gl.useProgram=function(programa){
    useProgram.call(this,programa)
    if(!programa)return
    if(!sitios.has(programa)){
      const u=this.getUniformLocation(programa,'uVistaPiloto')
      sitios.set(programa,u)
      if(u)window.piloto.programas++
    }
    const u=sitios.get(programa)
    if(u)this.uniform1i(u,window.piloto.vista)
  }
}

const [url,salida,...opciones]=process.argv.slice(2)
assert(url && salida,'Faltan URL y directorio de salida')
const seleccion=opciones.filter(x=>!x.startsWith('--'))
const canales=['color','albedo','normales','profundidad','directa','indirecta']
const sondas=opciones.includes('--sondas')
const errores=[]
await mkdir(salida,{recursive:true})
const navegador=await chromium.launch({args:argumentosDeChromium(true)})
try{
  const {pagina:p}=await abrirPagina(navegador,{ancho:960,alto:600,semilla:1101})
  p.on('pageerror',e=>errores.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,600))})
  if(sondas)await p.addInitScript({content:`(${instrumentar})(${sonda})`})
  const sitio=await prepararSitio(p,{url,parametros:'?capture&detalleZona=1&ensayoEpocas&sinintro&sinsw&semillaPaseo=1101'+(process.env.PARAMETROS??'')})
  sitio.planos=[]
  await p.waitForFunction(()=>!!window.lab.selectorDetalle)
  await p.evaluate(()=>{
    const params=new URLSearchParams(location.search)
    params.delete('capture')
    window.lab.selectorDetalle.actualizar({params})
    document.querySelector('input[name=detalle][value=alto]').click()
  })
  await ponerModo(p,'color')
  const registro={url,semilla:1101,ancho:960,alto:600,navegador:navegador.version(),tomas:[]}
  for(const nombre of seleccion.length?seleccion:Object.keys(escenas)){
    const escena=escenas[nombre]
    assert(escena,'Escena desconocida '+nombre)
    const reloj=nombre==='banco'?14:7
    await ponerEpocaDeToma(p,escena,sitio)
    await ponerCamara(p,escena)
    await p.evaluate(t=>window.lab.detalleColonial.fijarTiempo(t),reloj)
    await esperarDetalle(p)
    await p.waitForFunction(()=>window.lab.casasListas && window.lab.acabado.estado.escala===1)
    const opcionesLuz=new URLSearchParams(process.env.PARAMETROS)
    const piloto=opcionesLuz.get('realismo')==='1'
    const activo=efecto=>piloto && !opcionesLuz.getAll('sinDetalle').includes(efecto)
    const rebote=nombre==='mercado' && activo('rebote')
    // Admitir como base versiones del visor anteriores a la carpintería.
    const puestos=nombre==='mercado' && activo('puestos') && await p.evaluate(()=>!!window.lab.ciudad.U.uPuestos)
    await p.waitForFunction(figurasListas,{nombre,rebote,puestos},{timeout:60000})
    for(const canal of sondas?canales:['color']){
      const datos=await p.evaluate(async i=>{
        const l=window.lab, r=l.renderer
        if(window.piloto)window.piloto.vista=i
        const pases=[], render=r.render
        // Tiempo de envío de CPU por pasada, sin forzar una espera de GPU.
        r.render=function(...args){
          const d=r.getRenderTarget(), inicio=performance.now()
          const resultado=render.apply(this,args)
          pases.push({destino:d?[d.width,d.height]:'pantalla',ms:performance.now()-inicio})
          return resultado
        }
        try{
          l.pedirCuadro(6)
          for(let j=0;j<5;j++){
            pases.length=0
            await new Promise(requestAnimationFrame)
          }
          return {posicion:l.camera.position.toArray(),escala:l.acabado.estado.escala,
            nivel:l.nivelDetalle.efectivo,detalle:l.detallePlaza(),rebote:l.ciudad.U.rebote?.uniforms.uConRebote.value??0,
            puestos:l.ciudad.U.uPuestos?.value??0,programas:window.piloto?.programas,pases}
        }finally{r.render=render}
      },canales.indexOf(canal))
      assert.equal(datos.nivel,'alto')
      assert.equal(datos.escala,1)
      if(rebote)assert.equal(datos.rebote,1,'Falta el rebote de la plaza')
      if(puestos)assert.equal(datos.puestos,1,'Faltan los puestos del mercado')
      if(sondas)assert(datos.programas>0,'Falta la sonda de luz física')
      registro.tomas.push({nombre,...escena,reloj,canal,...datos})
      await p.screenshot({path:salida+'/'+nombre+'-'+canal+'.png'})
    }
    if(sondas)await p.evaluate(()=>{window.piloto.vista=0})
    if(nombre==='mercado'&&opciones.includes('--video')){
      // 480 muestras a 24 Hz. Avanzar por tiempo de escena, no por la velocidad de captura.
      await mkdir(salida+'/ruta',{recursive:true})
      await p.evaluate(()=>{
        const l=window.lab
        window.pasoOriginal=l.aPie.update
        window.ojo=l.camera.position.y
      })
      try{
        for(let i=0;i<480;i++){
          const vista=ruta(i/24)
          const escala=await p.evaluate(async({x,z,yaw,t})=>{
            const l=window.lab
            l.aPie.update=()=>{
              l.camera.position.set(x,window.ojo,z)
              l.camera.lookAt(x-Math.sin(yaw),window.ojo,z-Math.cos(yaw))
              l.camera.updateMatrixWorld()
              return false
            }
            l.detalleColonial.fijarTiempo(t)
            l.pedirCuadro(4)
            for(let j=0;j<3;j++)await new Promise(requestAnimationFrame)
            return l.acabado.estado.escala
          },{...vista,t:reloj+i/24})
          assert.equal(escala,1)
          await p.screenshot({path:salida+'/ruta/'+String(i).padStart(4,'0')+'.png'})
        }
      }finally{
        await p.evaluate(()=>{window.lab.aPie.update=window.pasoOriginal})
      }
    }
    console.log(nombre,registro.tomas.at(-1).posicion)
  }
  await writeFile(salida+'/registro.json',JSON.stringify({...registro,errores},null,2))
  assert.deepEqual(errores,[])
}finally{await navegador.close()}
