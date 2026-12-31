import { validarZona } from '../../tools/rendimiento/limites-detalle.mjs'
import { expect, test } from '@playwright/test'
import { abrirPagina, prepararSitio, ponerEpocaDeToma, ponerModo, ponerCamara } from './capturas-referencia-pagina.mjs'
import { entrarAlModo } from './entrar-modo.js'
import { planEscala, semilla } from '../../tools/escala-lib.mjs'

const banco = { camara:'a-pie', vista:{x:-9.88,z:18.83,yaw:.167} }
const toma = id => planEscala().find(t => t.id === id)

// Contar lo que llegó al árbol de la escena, independientemente del selector.
function inspeccionar() {
  const { scene, renderer, detalleColonial, detallePlaza, nivelDetalle, ciudad } = window.lab
  let figuras=0, hojas=0, lotes=0
  scene.traverse(m=>{
    if(m.name.startsWith('Paseantes ')) {
      lotes++
      if(m.visible) figuras+=m.count
    }
    if(m.name==='Hojas de la plaza' && m.visible) hojas+=m.count
  })
  return { ...detallePlaza(), figuras, hojas, lotes, ...renderer.info.memory,
    preferencia:nivelDetalle.preferencia, año:ciudad.U.uEpocaA.value,
    anclas:ciudad.U.contactos?.uCantidadContactos.value ?? 0,
    sentados:detalleColonial.actores().filter(a=>a.accion==='sentado').map(a=>a.id) }
}

test('plaza de 1911, modos de dibujo y valle liberan los detalles cercanos',async({browser,baseURL},info)=>{
  test.setTimeout(420000)
  const {contexto,pagina:p}=await abrirPagina(browser,{ancho:960,alto:640,semilla})
  const errores=[], traza=[], solicitudes=[]
  p.on('request',r=>solicitudes.push(r.url()))
  p.on('pageerror',e=>errores.push(e.message))
  p.on('console',m=>{if(m.type()==='error') errores.push(m.text().slice(0,300))})
  try {
    const sitio=await prepararSitio(p,{url:baseURL+'/',parametros:'?capture&sinintro&planos&sinsw&pesado&detalleZona=1&sombras=0',interfaz:true})
    // Se comprueban el árbol visible y sus recursos. La pasada de sombras y
    // el tamaño del búfer se prueban en las capturas a resolución completa.
    // En SwiftShader cada cuadro extra de la interfaz costaba varios segundos.
    await p.evaluate(()=>window.lab.acabado.escalar(.5))
    await ponerModo(p,'color')
    await ponerEpocaDeToma(p,{año:1911},sitio)
    await ponerCamara(p,banco)
    await p.evaluate(()=>window.lab.detalleColonial.fijarTiempo(14))
    expect((await p.evaluate(inspeccionar)).nivel).toBe(0)
    // Simular un equipo capaz incluso en SwiftShader. El bloqueo real de
    // capturas se verifica arriba. Esta prueba no acredita rendimiento móvil.
    await p.evaluate(()=>window.lab.selectorDetalle.actualizar({
      params:new URLSearchParams('pesado'),pantalla:{ancho:960,alto:640},
      recomendado:'bajo',memoria:8,maxTextura:8192,porSoftware:false,
    }))
    async function elegir(valor) {
      const antes=await p.evaluate(()=>window.lab.aPie.estado)
      await p.getByRole('button',{name:'Calidad gráfica'}).evaluate(b=>b.click())
      const radio=p.getByRole('radio',{name:valor,exact:true})
      await radio.evaluate(r=>r.click())
      await expect(radio).toBeChecked()
      await p.keyboard.press('Escape')
      expect(await p.evaluate(()=>window.lab.aPie.estado)).toEqual(antes)
    }
    async function observar(etapa,nivel,conBanco=false) {
      await p.waitForFunction(n=>window.lab.detallePlaza().nivel===n,nivel,{timeout:45000})
      if(conBanco && nivel)await p.waitForFunction(
        ()=>(window.lab.ciudad.U.contactos?.uCantidadContactos.value ?? 0)>0,null,{timeout:45000})
      const estado=await p.evaluate(inspeccionar)
      traza.push({etapa,...estado})
      validarZona(estado,etapa==='inicio'?solicitudes:[])
      if(conBanco && nivel)expect(estado.bytes).toBeGreaterThan(0)
      expect(estado.fallidos).toBe(0)
      if(!nivel)expect(estado.bytes).toBe(0)
      expect(estado.anclas).toBe(estado.figuras*2)
      expect(estado.figuras).toBeLessThanOrEqual(nivel*6)
      if(!nivel)expect(estado.lotes).toBe(0)
      if(conBanco && nivel) {
        expect(estado.sentados).toContain(6)
        expect(estado.figuras).toBeGreaterThan(0)
        expect(estado.hojas).toBeGreaterThan(0)
      }
      if(!nivel)expect(estado.hojas).toBe(0)
      return estado
    }
    await elegir('Bajo')
    await observar('inicio',0)
    await elegir('Medio')
    const medio=await observar('medio',1,true)
    await elegir('Alto')
    const primero=await observar('alto',2,true)
    expect(primero.hojas).toBeGreaterThan(medio.hojas)
    await p.evaluate(t=>window.lab.detalleColonial.fijarTiempo(t),toma('marcha-parada').t)
    await ponerCamara(p,{camara:'a-pie',vista:{x:-10,z:36.6,yaw:-.16}})
    expect((await observar('paseantes',2)).figuras).toBeGreaterThan(0)
    await p.evaluate(()=>window.lab.detalleColonial.fijarTiempo(14))
    await ponerCamara(p,toma('plaza-contraluz'))
    expect((await observar('copas',2)).hojas).toBeGreaterThan(0)
    await ponerCamara(p,toma('torre-oblicua'))
    await observar('esquina de La Torre',2)
    for(const modo of ['tinta','hoy','color']) {
      await ponerModo(p,modo)
      await observar(modo,modo==='color'?2:0)
    }
    await ponerCamara(p,{vista:{x:-13,z:0,dist:200,yaw:0,pitch:.9}})
    await entrarAlModo(p,{boton:'manejar',modo:'enCoche'})
    await observar('coche',2)
    await p.keyboard.press('Escape')
    await p.waitForFunction(()=>!window.lab.enCoche.activo)
    await ponerCamara(p,toma('valle'))
    await observar('valle',0)
    await p.setViewportSize({width:390,height:680})
    await p.emulateMedia({reducedMotion:'reduce'})
    await ponerCamara(p,banco)
    const regreso=await observar('regreso',2,true)
    // El encuadre vertical deja fuera los bancos laterales.
    expect(regreso.sentados).toContain(6)
    expect(regreso.año).toBe(primero.año)
    expect(regreso.preferencia).toBe('alto')
    await elegir('Bajo')
    // El ocupante se simplifica donde estaba. Al cambiar de época se retira.
    expect((await observar('fin',0)).sentados).toEqual(regreso.sentados)
    await ponerEpocaDeToma(p,{año:1843},sitio)
    await ponerCamara(p,banco)
    expect((await observar('mercado',0)).sentados).toEqual([])
    expect(errores).toEqual([])
  } finally {
    await info.attach('recorrido',{body:JSON.stringify({traza,errores},null,2),contentType:'application/json'})
    await contexto.close()
  }
})
