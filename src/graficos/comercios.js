import { Mesh } from 'three'
import { bancoPlaza, bancos, plazaBolivar, puestos } from '../hitos/datos/plaza-bolivar.js'
import { crearLienzo } from '../hitos/lienzo.js'
import { barra, bulto, caja, tronco, TONO } from '../hitos/piezas.js'
import { geometriaHitos } from '../hitos/geometria.js'
import { crearMaterialHitos, crearMaterialSombraHitos } from '../hitos/material.js'
import { PAVIMENTOS } from './pavimentos.js'

import {armarPuesto,crearTaller,puestosPiloto,recuas} from './taller.js'

export { puestos }
const madera=0x744328, tela=0xe9d7aa, hierro=0x394141
const tonos=[0xbb4224,0x137967,0x245b95,0xd68b19]

// Sólo el vano VIDRIERA en planta baja. El shader decide si el paño lo admite.
export function escaparate(caja,{x,paso,altoPiso,semilla,i}) {
  const ancho=paso-.5, alto=Math.min(2.6,altoPiso-1.1)
  if(ancho<1.5 || alto<1.65) return
  const tono=tonos[(semilla+i)%4]
  const techo=alto+.4
  caja('mostrador',x,.57,.055,ancho,.34,.13,madera)
  for(const lado of [-1,1]) {
    caja('montante',x+lado*(ancho-.08)/2,.4+alto/2,.074,.08,alto,.14,hierro)
    caja('marco',x+lado*ancho/6,.4+alto/2,.127,.04,alto,.055,0x9d855b,true)
  }
  for(let k=0;k<2;k++) {
    const y=.77+k*.53
    caja('estante',x,y,.069,ancho,.055,.155,0xb18c59,true)
    for(let j=-3;j<=3;j++) {
      const h=.14+.055*((semilla+j+4+k)%4)
      caja('mercancía',x+ancho*j/8,y+.028+h/2,.05,ancho*.073,h,.08,tonos[(semilla+j+4+k)%4],true)
    }
  }
  if(techo<2.78 || altoPiso<3.38) return
  for(let j=-3;j<=3;j++) {
    const u=x+ancho*j/7, color=j%2 ? tono : tela
    caja('toldo',u,techo,.28,ancho/7,.085,.58,color)
    caja('faldón',u,techo-.13,.545,ancho/7,.22,.052,color)
  }
  caja('banderola',x+ancho/2-.1,techo+.26,.32,.075,.31,.59,tono,true)
  caja('ribete',x+ancho/2-.1,techo+.45,.3,.1,.052,.62,hierro,true)
}

function mercado(p,liviano,taller,parte) {
  for(const [k,{x,z}] of puestos.entries()) {
    const i=puestosPiloto.indexOf(puestos[k])
    if(parte==='resto' && i>=0 || parte==='pareja' && i<0)continue
    if(taller && i>=0){
      armarPuesto(p.en(x,0,z,i===0?Math.PI:0),taller,1-i)
      continue
    }
    const mesa=p.en(x,.865,z)
    for(let j=-1;j<=1;j++){
      const cesta=mesa.en(j*1.05,0,0)
      tronco(cesta,{radio:.24,radioArriba:.34,alto:.22,color:0xb2874c,lados:6,flota:true})
      bulto(cesta,[0,.22,0],[.31,.17,.31],{color:[0xb84325,0xdbaa41,0x688634][(k+j+3)%3],lados:5})
      if(!liviano) barra(cesta,[-.28,.21,0],[.28,.21,0],{radio:.022,color:tela})
    }
    for(const dx of [-1.46,1.46]) caja(p.en(x+dx,0,z),{ancho:.11,alto:.75,fondo:1.05,color:madera})
    if(liviano) continue
    const lado=p.en(x+1.27,0,z+.98)
    switch(k%4){
      case 0:
        tronco(lado,{radio:.28,alto:.72,color:madera})
        for(const y of [.11,.58]) tronco(lado.en(0,y,0),{radio:.296,alto:.05,color:hierro,flota:true})
        break
      case 1:
        bulto(lado,[0,.36,0],[.34,.4,.29],{color:tela})
        tronco(lado.en(0,.68,0),{radio:.095,alto:.1,color:madera,flota:true})
        break
      case 2:
        caja(lado,{ancho:.7,alto:.43,fondo:.52,color:0xa87946})
        for(const y of [.06,.33]) caja(lado.en(0,y,0),{ancho:.73,alto:.055,fondo:.55,color:madera,flota:true})
        break
      default:
        caja(lado.en(-.26,.47,0),{ancho:1.15,alto:.24,fondo:.52,color:0x965834,flota:true})
        barra(lado,[-.84,.23,-.05],[-.84,.23,.05],{radio:.23,lados:9,color:hierro})
        for(const s of [-1,1]) {
          barra(lado,[.02,0,s*.18],[.02,.49,s*.18],{radio:.035,color:madera})
          barra(lado,[0,.45,s*.18],[.65,.7,s*.18],{radio:.036,color:madera})
        }
    }
  }
}

// Conservar los postes, luminarias y bancos de plaza-bolivar-modelo.
// Sobre los mismos apoyos se agregan aros, remates y los brazos de los bancos.
function jardin(p) {
  for(const x of [-8,8]) for(const z of [-8,8,37,-37]) {
    for(const y of [.57,.84,2.51,3.62]) tronco(p.en(x,y,z),{radio:.17,alto:.08,color:TONO.BRONCE,flota:true})
    for(const dx of [-1.05,0,1.05]){
      const y=dx?3.8:4.5
      tronco(p.en(x+dx,y-.36,z),{radio:.26,alto:.065,color:hierro,flota:true})
      bulto(p,[x+dx,y+.57,z],[.075,.13,.075],{color:TONO.BRONCE})
    }
  }
  for(const {x,z,giro} of bancos) {
    for(const lado of [-1,1]) {
      const {alto,brazo,soporte}=bancoPlaza
      const banco=p.en(x,0,z,giro).en(lado*soporte)
      barra(banco,[0,alto-.025,0],[0,brazo,0],{radio:.035,color:hierro})
      barra(banco,[0,brazo,0],[0,brazo,.51],{radio:.045,color:madera})
    }
  }
}

// Tendido lateral de madera según la fotografía de la calle Real. Sin catenaria.
function tendido(p) {
  const alto=6.15
  for(let j=0;j<4;j++){
    const poste=p.en(j*19,0,1.86)
    tronco(poste,{radio:.092,radioArriba:.065,alto,color:madera,lados:6})
    caja(poste.en(0,alto-.22,0),{ancho:.11,alto:.08,fondo:.86,color:hierro,flota:true})
    for(const z of [-.31,0,.31]){
      tronco(poste.en(0,alto-.16,z),{radio:.056,alto:.16,color:TONO.CAL,flota:true})
      if(j===3)continue
      const punto=t=>[19*t,alto-1.4*t*(1-t),z]
      for(let i=0;i<6;i++) barra(poste,punto(i/6),punto((i+1)/6),{radio:.016,lados:3,color:0x292624})
    }
  }
}
const {a,b}=PAVIMENTOS[0]
export const zonas=[
  {nombre:'Plaza Bolívar',x:plazaBolivar.x,y:plazaBolivar.y,eje:plazaBolivar.eje,nace:1},
  {nombre:'La Pastora',x:a[0],y:a[1],eje:[b[0]-a[0],b[1]-a[1]],nace:5},
]

export function mobiliario(coords,zona,epoca,liviano=false,taller=null,parte='todos') {
  const lienzo=crearLienzo(), antigua=epoca<3
  if(epoca>=zona.nace){
    const plaza=zona===zonas[0]
    const p=lienzo.hito({origen:coords.aMundo(zona.x,zona.y),eje:zona.eje,
      nace:plaza?(antigua?1:3):zona.nace,muere:plaza&&antigua?3:0})
    if(!plaza) tendido(p.sobreTerreno())
    else (antigua?mercado:jardin)(p.en(0,.25,0).siguiendo(),liviano,taller,parte)
  }
  return lienzo.datos()
}

export function crearMobiliario(grupo,{coords,U,liviano,params,pedirCuadro,ampliar}) {
  const taller=ampliar && !liviano && params?.get('realismo')==='1' && !params.getAll('sinDetalle').includes('puestos')
    ? crearTaller(U,pedirCuadro) : null
  let montaje=null, pareja=null
  const material=crearMaterialHitos({U}), sombra=crearMaterialSombraHitos(material)
  const activos=new Map()
  function quitar(zona) {
    const m=activos.get(zona)
    grupo.remove(m)
    m.geometry.dispose()
    activos.delete(zona)
  }
  function poner(datos,nombre,epoca){
    const m=new Mesh(geometriaHitos(datos),material)
    m.name=nombre
    m.frustumCulled=false
    m.castShadow=true
    m.customDepthMaterial=sombra
    m.userData.epoca=epoca
    grupo.add(m)
    return m
  }
  function retirarPareja(){
    if(!pareja)return
    grupo.remove(pareja)
    pareja.geometry.dispose()
    pareja=null
    montaje=null
    U.recuas?.liberar()
    U.recuas=null
    U.uPuestos.value=0
  }
  return {
    actualizar(ojo,epoca) {
      let cambio=false
      for(const zona of zonas) {
        const {x,z}=coords.aMundo(zona.x,zona.y)
        const anterior=activos.get(zona)
        const nuevo=zona===zonas[0] && taller ? taller.actualizar(ojo,epoca) : null
        const separar=taller && zona===zonas[0] && epoca===2
        const cerca=epoca>=zona.nace && Math.hypot(x-ojo.x,z-ojo.z,Math.max(0,Math.abs(ojo.y)-60)) < (liviano?85:155)+(anterior?10:0)
        if(anterior && (!cerca || anterior.userData.epoca!==epoca)){
          if(zona===zonas[0])retirarPareja()
          quitar(zona)
          cambio=true
        }
        if(!cerca)continue
        if(!activos.has(zona)){
          const datos=mobiliario(coords,zona,epoca,liviano,null,separar?'resto':'todos')
          const m=poner(datos,zona.nombre+' · mobiliario',epoca)
          activos.set(zona,m)
          cambio=true
        }
        // Los otros 46 puestos conservan su malla al entrar y salir del taller.
        if(separar && (!pareja || montaje!==nuevo)){
          retirarPareja()
          montaje=nuevo
          pareja=poner(mobiliario(coords,zona,epoca,false,nuevo,'pareja'),'Pareja del mercado',epoca)
          const fijo=activos.get(zona)
          if(nuevo){
            fijo.userData.detalleZona=pareja.userData.detalleZona={}
            U.recuas=recuas(grupo,U,nuevo.modelos,nuevo.fino)
            U.uPuestos.value=1
          }else delete fijo.userData.detalleZona
          cambio=true
        }
      }
      return cambio
    },
    liberar(){
      retirarPareja()
      taller?.liberar()
      for(const zona of activos.keys()) quitar(zona)
      material.dispose()
      sombra.dispose()
    },
  }
}
