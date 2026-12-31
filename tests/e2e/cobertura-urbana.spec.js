import { test,expect } from '@playwright/test'
import { abrirPagina, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara } from './capturas-referencia-pagina.mjs'
import { semilla } from '../../tools/escala-lib.mjs'

// Las vistas alejadas de la plaza necesitan el release entero. El resultado de
// esta inspección debe leerse junto con los recorridos y las pruebas de controles.
test('cobertura completa de frentes, perfiles y cambios de época',async({browser,baseURL},info)=>{
  test.setTimeout(1200000)
  const {contexto,pagina:p}=await abrirPagina(browser,{ancho:960,alto:600,semilla})
  const errores=[],filas=[]
  p.on('pageerror',e=>errores.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,900))})
  try{
    const sitio=await prepararSitio(p,{url:baseURL+'/',parametros:'?capture&sinintro&sinsw&pesado&detalleZona=1&ensayoEpocas'})
    sitio.planos=[]
    await ponerModo(p,'color')
    await p.waitForFunction(()=>!!window.lab.selectorDetalle)
    await p.evaluate(()=>{
      window.lab.selectorDetalle.actualizar({params:new URLSearchParams('pesado'),memoria:8,porSoftware:false,
        maxTextura:8192,pantalla:{ancho:960,alto:600}})
      window.lab.detalleColonial.fijarTiempo(7)
    })
    // En CI dibuja el procesador y un cuadro entero cuesta segundos. Nada de lo que se comprueba depende de los
    // píxeles: con el 35 % de cada lado sale lo mismo en la mitad del tiempo.
    if(process.env.CI)expect(await p.evaluate(()=>window.lab.acabado.escalar(.35))).toBe(true)
    async function muestra(año,zona,perfil,nivel){
      await p.evaluate(perfil=>document.querySelector('input[name=detalle][value='+perfil+']').click(),perfil)
      await p.waitForFunction(n=>{
        const l=window.lab,d=l.detallePlaza()
        l.pedirCuadro(2)
        return d.nivel===n && !d.preparando && !l.detalleColonial.cuenta.pendientes
      },nivel,{timeout:60000})
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
      const dato=await p.evaluate(contar=>{
        const l=window.lab,e=l.ciudad.U.uEpocaA.value
        const estado={...l.detallePlaza(),...l.detalleColonial.cuenta,epoca:e}
        let hojas=0,figuras=0
        l.scene.traverse(o=>{
          if(o.visible && o.name.startsWith('Paseantes '))figuras+=o.count
          if(o.visible && o.name==='Hojas de la plaza')hojas+=o.count
        })
        return {...estado,hojas,figuras,actores:l.detalleColonial.actores().map(a=>[a.lugar,a.id]),
          frentes:contar?l.detalleColonial.coberturaFrentes(e):null}
      },perfil==='alto' && zona==='torre')
      filas.push({año,zona,perfil,...dato})
      expect(dato.fallidos).toBe(0)
      expect(dato.bytes).toBeLessThanOrEqual([0,2,6][nivel]*2**20)
      expect(dato.figuras).toBeLessThanOrEqual(6*nivel)
      if(zona!=='torre'||año<1889||!nivel)expect(dato.hojas).toBe(0)
      if(zona==='torre'){
        expect(dato.baldosas).toBeGreaterThan(0)
        if(dato.frentes)expect(dato.frentes.cercanos).toBeGreaterThan(0)
      }
      if(zona==='estacion' && process.env.DATOS_COMPLETOS==='1')expect(dato.actores.some(a=>a[0]==='estacion')).toBe(año>=1889)
      if(perfil!=='medio' && perfil!=='auto')await info.attach([año,zona,perfil].join('-'),
        {body:await p.screenshot(),contentType:'image/png'})
    }
    for(const año of [1772,1843,1889,1911,1936,1946]){
      await ponerEpocaDeToma(p,{año},sitio)
      await ponerCamara(p,{camara:'a-pie',vista:{x:51.866,z:-36.866,yaw:-.96185}})
      for(const [perfil,nivel] of [['auto',2],['bajo',0],['medio',1],['alto',2]])await muestra(año,'torre',perfil,nivel)
      await ponerCamara(p,{vista:{x:-998,z:-138,yaw:-.17,dist:40,pitch:.32}})
      await muestra(año,'estacion','alto',2)
      await ponerCamara(p,{vista:{x:-438,z:-798,yaw:0,dist:55,pitch:.51}})
      await muestra(año,'pastora','alto',2)
      await ponerCamara(p,{vista:{x:0,z:0,dist:2500,yaw:0,pitch:1}})
      await muestra(año,'valle','alto',0)
    }
    expect(filas).toHaveLength(42)
    expect(errores).toEqual([])
  }finally{
    await info.attach('cobertura',{body:JSON.stringify({filas,errores}),contentType:'application/json'})
    await contexto.close()
  }
})
