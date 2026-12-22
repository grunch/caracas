import { fronton, tejado, TONO } from './piezas.js'
import { MAT } from './lienzo.js'
import { prismas } from './prisma.js'

import { bloque, vano, frente, hollywood } from './frentes-sedes.js'

// `balcones`: en cuántos altos, desde el primero, lleva balcón el estilo «balcon»; sin el dato, en todos.
function fachada(p,largo,alto,pisos,estilo,frente,ejes,balcones=pisos) {
  const torre=estilo==='torre' && frente
  const templo=estilo==='templo'
  const modulos=ejes ?? (torre?5:Math.max(1,Math.floor(largo/(templo?4:3.6))))
  const paso=largo/modulos, piso=alto/pisos
  for(let k=0;k<pisos;k++) {
    const balcon=estilo==='balcon' && k>0 && k<=balcones
    for(let i=0;i<modulos;i++) {
      const x=torre ? [-9,-6,0,6,9][i] : (i+.5)*paso-largo/2
      if(torre && k<2 && i===2) continue
      const puerta=k===0 && (i===Math.floor(modulos/2)||['galeria','balcon'].includes(estilo))
      const w=Math.min(paso*.65,puerta?2.5:1.75)
      vano(p,x,k*piso+(puerta?.12:piso*.22),w,piso*(puerta?.69:.51),
        templo || (puerta && ['banco','balcon','casa'].includes(estilo)),
        TONO.VANO,.07,estilo==='balcon'?MAT.VANO:MAT.LISO)
      if(balcon) vano(p,x,k*piso+.62,w+.48,.68,false,TONO.HIERRO,.58,MAT.VANO)
    }
    if(balcon) bloque(p,0,k*piso+.45,.27,largo,.17,.65,TONO.PIEDRA_CLARA)
  }
  if(torre) {
    vano(p,0,.14,4.2,5.1,true)
    for(const x of [-3.6,3.6]) bloque(p,x,0,.14,.28,alto,.33,TONO.PIEDRA_CLARA)
  }
}

// En plantas convexas un lado recto cubierto por otro cuerpo no necesita
// ventanas. Probar ambos extremos, no el centro (puede dar a un patio).
function medianera(cuerpos,pol,alto,a,b) {
  const dentro = (anillo,[x,y]) => anillo.every(([u,v],i) => {
    const [s,t] = anillo[(i+1)%anillo.length]
    return (s-u)*(y-v)-(t-v)*(x-u) >= 0
  })
  return cuerpos.some(c => c.pol!==pol && c.alto>=alto && dentro(c.pol,a) && dentro(c.pol,b))
}

function envolvente(p,{pol,alto,pisos,estilo,ejes,balcones},detalle,cuerpos) {
  const color=['banco','torre','balcon'].includes(estilo)?TONO.CAL_SOMBRA:TONO.CAL
  prismas(p,{poligonos:[pol],alto,color})
  const [[x,y],[u],[,v]]=pol
  if(estilo==='casa'||estilo==='sala') {
    tejado(p.en((x+u)/2,alto,(y+v)/2),{largo:u-x,ancho:v-y,alto:1.7,
      tipo:'cuatro',alero:0,mat:estilo==='casa'?MAT.TEJA:MAT.LISO,color:estilo==='casa'?TONO.TEJA:TONO.ZINC})
  }
  if(!detalle||!pisos)return
  if (estilo==='hospital') {
    for(let j=1;j<=pisos;j++)
      bloque(p,(x+u)/2,j*alto/pisos-.28,(y+v)/2,u-x+.84,.25,v-y+.84,TONO.PIEDRA_CLARA)
  }
  for(let i=0;i<pol.length;i++) {
    // Los comercios miran al pasaje. Sus espaldas y los laterales de las
    // salas entre medianeras son muros ciegos.
    if (estilo==="galeria" && i===(x<0 ? 3 : 1)) continue
    if (["avila","boyaca","rialto","coliseo","dorado"].includes(estilo) && i!==2) continue
    if (medianera(cuerpos,pol,alto,pol[i],pol[(i+1)%pol.length])) continue
    const [a,b]=pol[i], [c,d]=pol[(i+1)%pol.length]
    const l=Math.hypot(c-a,d-b)
    const q=p.mirando((a+c)/2,0,(b+d)/2,d-b,a-c)
    if (i===2 && frente(q,estilo)) continue
    if (estilo==='curva' && i>0 && i<pol.length-1) {
      vano(q,0,.15,l*.92,3.25)
      vano(q,0,8.6,l+.025,1.25)
    } else if (estilo==='rialto' && i===2) {
      fachada(q.con({muere:6}),l,alto,pisos,estilo,true)
      const nuevo=q.con({nace:6})
      vano(nuevo,0,0,13,3.27)
      for(const h of [4.5,8.4]) {
        for(const x of [-4.1,4.1]) vano(nuevo,x,h,7.6,2.4)
        bloque(nuevo,0,h,.33,17,.82,.75,TONO.CAL)
      }
    } else {
      fachada(q,l,alto,pisos,estilo,i===2,ejes?.[i],balcones)
    }
    vano(q,0,alto-.55,l,.28,false,TONO.PIEDRA,.10)
    if(estilo==='curva' && i>0 && i<pol.length-1)
      bloque(q,0,3.4,.55,l+.16,.4,1.25,TONO.PIEDRA_CLARA)
  }
}

function portada(p,b,ancho,alto) {
  for(const s of [-1,1]) bloque(p,s*(ancho-.7)/2,0,b,.7,alto,.85,TONO.PIEDRA_CLARA)
  bloque(p,0,alto,b,ancho+.5,.65,1,TONO.CAL)
}

export function sedeHistorica(p,{numero,cuerpos}) {
  const detalle=p.estado.nivel!=='lejos'
  for(const c of cuerpos) envolvente(p,c,detalle,cuerpos)
  if(numero===700) tejado(p.en(0,25,7),{largo:10,ancho:11,alto:5,tipo:'cuatro',alero:0,color:TONO.PIZARRA})
  if(numero===697) {
    tejado(p.en(0,6,0,Math.PI/2),{largo:88,ancho:5,alto:1.2,alero:0,mat:MAT.LISO,color:0x9ab3b1})
    for (const s of [-1,1]) {
      const q=p.mirando(0,0,s*43.6,0,s)
      portada(q,0,6.5,7.9)
      if(detalle) {
        bloque(q,0,5,0,5.3,2.9,.28,TONO.CAL)
        vano(q,0,5.12,4.5,.68,true,TONO.HIERRO,.19)
        for(let i=-4;i<=4;i++) vano(q,i*.43,5.14,.07,2.38-.09*i*i,false,TONO.PIEDRA,.22)
      }
    }
    if(detalle) for(let z=-40;z<=40;z+=8) bloque(p,0,5.85,z,5,.15,.13,TONO.HIERRO)
  }
  if(numero===702 && detalle) hollywood(p)
  if(numero===695 && !detalle) bloque(p,0,11.3,12.5,11.4,2,.38,TONO.CAL)
  if(numero===699 && detalle) fronton(p.en(0,4.35,11.7),{ancho:4,alto:1.1})
  if(numero===703) portada(p.con({muere:6}),8,11,12.5)
  if(numero>=701 && numero!==702) {
    const q=numero===703?p.con({nace:6}):p
    const c=cuerpos[0], w=c.pol[1][0]-c.pol[0][0]
    bloque(q,0,3.3,8.8,w*.83,.42,1.9,TONO.PIEDRA_CLARA)
    if(numero===701||numero===703) bloque(q,0,c.alto-.9,8,w*.65,1.8,.65,TONO.CAL)
    if(numero===701) for(const x of [-1,1])
      bloque(q,x*w*.29,3.72,8,.55,c.alto-3,.9,TONO.PIEDRA_CLARA)
  }
}
