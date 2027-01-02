import { test,expect } from '@playwright/test'
import { abrirPagina, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara } from './capturas-referencia-pagina.mjs'
import { semilla } from '../../tools/escala-lib.mjs'

test('la ola cambia los trajes y el mercado vuelve sin duplicar ocupantes',async({browser,baseURL},info)=>{
  test.setTimeout(480000)
  const {contexto,pagina:p}=await abrirPagina(browser,{ancho:960,alto:600,semilla})
  const errores=[],vistas=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,800))})
  try{
    const sitio=await prepararSitio(p,{url:baseURL+'/',parametros:'?capture&sinintro&sinsw&pesado&detalleZona=1&ensayoEpocas&sombras=0'})
    // La selección usa píxeles de pantalla. La comprobación recorre las
    // nueve vistas con el mismo encuadre y menos píxeles de dibujo.
    await p.evaluate(()=>window.lab.acabado.escalar(.25))
    sitio.planos=[]
    await ponerModo(p,'color')
    await p.evaluate(()=>{
      window.lab.selectorDetalle.actualizar({params:new URLSearchParams('pesado'),memoria:8,porSoftware:false,
        maxTextura:8192,pantalla:{ancho:960,alto:600}})
      document.querySelector('input[name=detalle][value=alto]').click()
      window.lab.detalleColonial.fijarTiempo(7)
    })
    for(const año of [1772,1843,1889,1911,1936,1946,1889,1843,1772]){
      await ponerEpocaDeToma(p,{año},sitio)
      // El comprador del primer plano debe superar los 60 px de altura en Alto
      // también con la rejilla de la muestra y el cupo de SwiftShader.
      const vista=año<1889?{x:-5.5,z:1.5,yaw:.68}:{x:-8.5,z:29,yaw:-.09}
      await ponerCamara(p,{camara:'a-pie',vista})
      await p.waitForFunction(()=>window.lab.detallePlaza().nivel===2,null,{timeout:45000})
      await p.waitForFunction(()=>window.lab.ciudad.U.contactos.uCantidadContactos.value>0,null,{timeout:25000})
      const toma=await p.evaluate(()=>{
        const lotes=[]
        window.lab.scene.traverse(m=>{if(m.visible && m.name.startsWith('Paseantes '))lotes.push([m.name,m.count])})
        // Se crean al ver la primera prenda de cada tipo. Al volver puede
        // cambiar el orden de creación, pero deben coincidir tipos y cantidades.
        lotes.sort(([a],[b])=>a.localeCompare(b))
        return {lotes,actores:window.lab.detalleColonial.actores().filter(a=>a.lugar==='plaza').map(a=>[a.id,a.accion??''])}
      })
      vistas.push({año,...toma})
      await info.attach(año+'-'+vistas.length,{body:await p.screenshot(),contentType:'image/png'})
      const ids=toma.actores.map(a=>a[0])
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.length).toBeGreaterThan(0)
      expect(toma.lotes.length).toBeGreaterThan(0)
      for(const [nombre] of toma.lotes){
        expect(nombre.includes('-ancho-')).toBe(año<1889)
        if(año<1936)expect(nombre).not.toContain('descubierto')
        if(año!==1889)expect(nombre).not.toContain('-copa-')
      }
      if(año<1889)expect(toma.actores.every(a=>!a[1])).toBe(true)
    }
    expect(vistas[0]).toEqual(vistas.at(-1))
    expect(errores).toEqual([])
  }catch(error){
    if(p.isClosed())throw error
    await info.attach("diagnóstico",{body:JSON.stringify(await p.evaluate(()=>[lab.ciudad.U.uEpocaA.value,lab.aPie.estado,lab.detallePlaza(),lab.detalleColonial.actores()])),contentType:"application/json"})
    await info.attach("cámara",{body:await p.screenshot(),contentType:"image/png"})
    throw error
  }finally{
    await info.attach('épocas',{body:JSON.stringify({vistas,errores}),contentType:'application/json'})
    await contexto.close()
  }
})
