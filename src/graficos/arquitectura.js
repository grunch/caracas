import { crearCopas } from './copa-plaza.js'
import { plazaBolivar } from '../hitos/datos/plaza-bolivar.js'
import { radiosDeFachada } from './detalle-medio.js'
import { corteEn } from './extension.js'
import { peatonesDeFrente } from './peatones.js'
import { crearHabitantes } from './habitantes.js'
import { crearMobiliario } from './comercios.js'
import { Mesh } from 'three'
import { geometria, materialesDePiezas } from './torre-fachadas.js'
import { registrarFrentes, frentesVivos, LADO } from './frentes.js'
import { carpinteria } from './carpinteria.js'

/** Conservar el piloto para tinta y comparaciones. En color usar un solo juego
 * de piezas para toda la ciudad, también en la cuadra de La Torre. */
export function ampliarDetalle(piloto, {U, liviano, pedirCuadro, coords, params, ampliar}) {
  const { grupo } = piloto
  const copas=coords && !params?.getAll('sinDetalle').includes('hojas')
    ? crearCopas(grupo,coords.aMundo(plazaBolivar.x,plazaBolivar.y),
      Math.atan2(plazaBolivar.eje[1],plazaBolivar.eje[0]),U) : null
  const mobiliario=coords ? crearMobiliario(grupo,{coords,U,liviano,params,pedirCuadro,ampliar}) : null
  const celdas = new Map(), visibles = new Map()
  const habitantes=params ? crearHabitantes(grupo,{coords,U,pedirCuadro,liviano,params,ampliar,celdas:visibles}) : null
  const { material,sombra } = materialesDePiezas(U,{value:0})
  let listo=false, ultimo='', pendientes=false
  const alcance=liviano?64:160
  let margen=LADO*.71
  function quitar(id) {
    const lote=visibles.get(id)
    if (lote.mesh) {
      grupo.remove(lote.mesh)
      lote.mesh.geometry.dispose()
    }
    visibles.delete(id)
    return !!lote.mesh
  }
  function crear(id,celda,nivel,epoca) {
    const piezas=[], peatones=[]
    for (const f of frentesVivos(celda,epoca)) {
      if (habitantes) peatones.push(...peatonesDeFrente(f))
      for (const c of carpinteria(f)) if (!c.fino || nivel===2) piezas.push({f,c})
    }
    const mesh=piezas.length ? new Mesh(geometria(piezas,true),material) : null
    if (mesh) {
      mesh.name='Fachadas · '+id
      mesh.frustumCulled=false
      mesh.castShadow=true
      mesh.customDepthMaterial=sombra
      grupo.add(mesh)
    }
    visibles.set(id,{mesh,nivel,epoca,peatones})
    return !!mesh
  }
  return {
    grupo, conFrentes:true,
    fijarTiempo(t){habitantes.fijarTiempo(t);pedirCuadro(3)},
    actores(){return habitantes?.actores()??[]},
    get vista(){return piloto.vista},
    coberturaFrentes(epoca){
      let elegibles=0,cercanos=0,patios=0
      const estilos={}
      for(const [id,celda] of celdas){
        const cerca=visibles.get(id)?.epoca===epoca
        for(const f of frentesVivos(celda,epoca)){
          if(f.patio){patios++;continue}
          elegibles++
          if(cerca)cercanos++
          estilos[f.estilo]=(estilos[f.estilo]??0)+1
        }
      }
      return {elegibles,cercanos,patios,estilos}
    },
    get cuenta(){
      let instancias=0
      for (const {mesh} of visibles.values()) instancias+=mesh?.geometry.instanceCount??0
      return {...piloto.cuenta,instancias,baldosas:visibles.size,pendientes,peatones:habitantes?.peatones??0}
    },
    agregar(paquete){piloto.agregar(paquete); registrarFrentes(celdas,paquete)},
    finalizar(){
      piloto.finalizar()
      for(const celda of celdas.values()) margen=Math.max(margen,celda.radio??0)
      listo=true
    },
    actualizar(camera,epocas,suelo,excluir,paso,altoPx=0,pisos){
      const {medio, fino:finos}=radiosDeFachada(camera,altoPx,liviano)
      if(!listo)return false
      const color=U.uColor.value===1 && U.uHoy.value===0
      const ola=U.uOlaEpoca.value, ancho=U.uAnchoOla.value
      const corte=(d,r)=>color?corteEn(epocas,d,r,ola,ancho):-1
      const {x,y,z}=camera.position
      // El mobiliario y los actores solo se ven a corta distancia.
      const actual=corte(Math.hypot(x,z),alcance+32)
      const clave=[color,medio,...epocas,epocas[0]===epocas[1]?0:ola,Math.round(x),Math.round(y),Math.round(z)].join('/')
      let cambio=piloto.actualizar(camera,color?[]:epocas,suelo,excluir)
      copas?.actualizar(actual,U.uDetalleZona?.value??0,suelo,camera.position)
      if(mobiliario?.actualizar(camera.position,actual)) cambio=true
      if(ultimo===clave && !pendientes) {
        habitantes?.actualizar(camera,actual,suelo,{paso,pisos})
        return cambio
      }
      ultimo=clave
      if(!color){
        habitantes?.actualizar(camera,actual,suelo,{paso,pisos})
        pendientes=false
        for(const id of visibles.keys()) cambio=quitar(id)||cambio
        return cambio
      }
      // Se recalcula la cola desde la posición vigente en cada cuadro.
      const intermedias=[]
      const destinos=new Map(), r=Math.ceil((medio+margen+8)/LADO)
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
        const id=(Math.floor(x/LADO)+u)+','+(Math.floor(z/LADO)+v)
        const celda=celdas.get(id)
        if(!celda)continue
        const d=Math.hypot(x-celda.x,z-celda.z,y-suelo(celda.x,celda.z)-4)
        const radio=celda.radio??LADO*.71
        const previo=visibles.get(id)?.nivel??0
        if(d>medio+radio+(previo?8:0))continue
        const nivel=finos && d<finos+radio+(previo===2?6:0)?2:1
        const epoca=corte(Math.hypot(celda.x,celda.z),Math.max(radio+8,celda.radioEpoca??0))
        if(epoca<=0)continue
        const lote={celda,nivel,d,epoca}
        if(d<=alcance+radio+(previo?8:0)) destinos.set(id,lote)
        else intermedias.push({id,lote,prioridad:d*(previo ? .9 : 1)})
      }
      // Mantener acotada la ampliación, sin multiplicar el mobiliario ni los peatones.
      intermedias.sort((a,b)=>a.prioridad-b.prioridad)
      for(const {id,lote} of intermedias.slice(0,liviano?2:6)){
        destinos.set(id,lote)
      }
      // Retirar piezas caducadas antes de presupuestar los nuevos lotes.
      for(const [id,lote] of visibles) {
        if(destinos.get(id)?.epoca!==lote.epoca) cambio=quitar(id)||cambio
      }
      const cola=[...destinos].filter(([id,t])=>visibles.get(id)?.nivel!==t.nivel).sort((a,b)=>a[1].d-b[1].d)
      const inicio=performance.now()
      while(cola.length){
        const [id,{celda,nivel,epoca}]=cola.shift()
        if(visibles.has(id)) cambio=quitar(id)||cambio
        cambio=crear(id,celda,nivel,epoca)||cambio
        if(performance.now()-inicio>4)break
      }
      habitantes?.actualizar(camera,actual,suelo,{paso,pisos})
      pendientes=cola.length>0
      if(pendientes)pedirCuadro(2)
      return cambio
    },
    liberar(){
      copas?.liberar()
      mobiliario?.liberar()
      habitantes?.liberar()
      for(const id of visibles.keys())quitar(id)
      celdas.clear()
      material.dispose()
      sombra.dispose()
      piloto.liberar()
    },
  }
}
