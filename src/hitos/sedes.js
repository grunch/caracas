import { caja, deTriangulos, tejado, TONO } from './piezas.js'
import { MAT } from './lienzo.js'
import { prismas } from './prisma.js'

const bloque = (p,x,h,z,ancho,alto,fondo,color) =>
  caja(p.en(x,h,z),{ancho,alto,fondo,color,flota:h>0})

// Un vano plano evita seis caras por ventana. El arco se abre sobre el dintel.
function vano(p,x,y,w,h,arco=false,color=TONO.VANO,z=.07) {
  const borde=[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z]]
  const n=arco?8:1
  for(let i=1;i<=n;i++) {
    const a=Math.PI*i/n
    borde.push([x+Math.cos(a)*w/2,y+h+(arco?Math.sin(a)*w*.42:0),z])
  }
  p.geo(deTriangulos(borde.slice(2).map((v,i)=>[borde[0],borde[i+1],v])),{color,flota:true})
}

function fachada(p,largo,alto,pisos,estilo,frente,ejes) {
  const torre=estilo==='torre' && frente
  const templo=estilo==='templo'
  const modulos=ejes ?? (torre?5:Math.max(1,Math.floor(largo/(templo?4:3.6))))
  const paso=largo/modulos, piso=alto/pisos
  for(let k=0;k<pisos;k++) {
    const balcon=estilo==='balcon' && k>0
    for(let i=0;i<modulos;i++) {
      const x=(i+.5)*paso-largo/2
      if(torre && k<2 && i===2) continue
      const puerta=k===0 && (i===Math.floor(modulos/2)||['galeria','balcon'].includes(estilo))
      const w=Math.min(paso*.65,puerta?2.5:1.75)
      vano(p,x,k*piso+(puerta?.12:piso*.22),w,piso*(puerta?.69:.51),
        templo || (puerta && ['banco','balcon','casa'].includes(estilo)))
      if(balcon) vano(p,x,k*piso+.62,w+.48,.68,false,TONO.HIERRO,.58)
    }
    if(balcon) bloque(p,0,k*piso+.45,.27,largo,.17,.65,TONO.PIEDRA_CLARA)
  }
  if(torre) {
    vano(p,0,.14,4.2,5.1,true)
    for(const x of [-6.6,-2.2,2.2,6.6]) bloque(p,x,0,.14,.28,alto,.33,TONO.PIEDRA_CLARA)
  }
}

function envolvente(p,{pol,alto,pisos,estilo,ejes},detalle) {
  const color=['banco','torre','balcon'].includes(estilo)?TONO.CAL_SOMBRA:TONO.CAL
  prismas(p,{poligonos:[pol],alto,color})
  const [[x,y],[u],[,v]]=pol
  if(estilo==='casa'||estilo==='sala') {
    tejado(p.en((x+u)/2,alto,(y+v)/2),{largo:u-x,ancho:v-y,alto:1.7,
      tipo:'cuatro',alero:0,mat:estilo==='casa'?MAT.TEJA:MAT.LISO,color:estilo==='casa'?TONO.TEJA:TONO.ZINC})
  }
  if(!detalle||!pisos)return
  for(let i=0;i<pol.length;i++) {
    const [a,b]=pol[i], [c,d]=pol[(i+1)%pol.length]
    const l=Math.hypot(c-a,d-b)
    const q=p.mirando((a+c)/2,0,(b+d)/2,d-b,a-c)
    fachada(q,l,alto,pisos,estilo,i===2,ejes?.[i])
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
  for(const c of cuerpos) envolvente(p,c,detalle)
  if(numero===700) tejado(p.en(0,25,7),{largo:10,ancho:11,alto:5,tipo:'cuatro',alero:0,color:TONO.PIZARRA})
  if(numero===697) {
    tejado(p.en(0,6,0,Math.PI/2),{largo:88,ancho:5,alto:1.2,alero:0,mat:MAT.LISO,color:0x9ab3b1})
    for(const s of [-1,1]) portada(p,s*43.6,6.5,7.9)
    if(detalle) for(let z=-40;z<=40;z+=8) bloque(p,0,5.85,z,5,.15,.13,TONO.HIERRO)
  }
  if(numero===706 && detalle) boyaca(p)
  if(numero===695) portada(p,12.5,7,9.3)
  if(numero===698) portada(p,12,9,9)
  if(numero===703) portada(p.con({muere:6}),8,11,12.5)
  if(numero>=701 && numero!==702) {
    const q=numero===703?p.con({nace:6}):p
    const c=cuerpos[0], w=c.pol[1][0]-c.pol[0][0]
    bloque(q,0,3.3,8.8,w*.83,.42,1.9,TONO.PIEDRA_CLARA)
    bloque(q,0,c.alto-.9,8,w*.65,1.8,.65,TONO.CAL)
    if(numero===706||numero===701) for(const x of [-1,1])
      bloque(q,x*w*.29,3.72,8,.55,c.alto-3,.9,TONO.PIEDRA_CLARA)
  }
}

// Rótulo en relieve sobre el parapeto. Cada fila codifica tres columnas,
// como en el Continental. Agrupar los trazos horizontales reduce las cajas.
function boyaca(p) {
  const letras = ['65656','75557','55222','25755','74447','25755']
  letras.forEach((filas,i) => {
    const x = (i-2.5)*1.7
    Array.from(filas).forEach((fila,j) => {
      const h = 14.39-j*.24
      if (fila === '7' || fila === '6') {
        bloque(p, x-(fila==='6'?.19:0),h,8.38,fila==='6'?.76:1.14,.24,.14,TONO.HIERRO)
      } else {
        for(let k=0;k<3;k++) if(fila & (4 >> k))
          bloque(p,x+(k-1)*.38,h,8.38,.38,.24,.14,TONO.HIERRO)
      }
    })
  })
  bloque(p,4.54,14.67,8.38,.28,.16,.14,TONO.HIERRO)
}
