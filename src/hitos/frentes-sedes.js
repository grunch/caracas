import { MAT } from './lienzo.js'
import { caja, deTriangulos, disco, fronton, tronco, TONO } from './piezas.js'

export const bloque = (p,x,h,z,ancho,alto,fondo,color) =>
  caja(p.en(x,h,z),{ancho,alto,fondo,color,flota:h>0})

// Un vano plano evita seis caras por ventana. El arco se abre sobre el dintel.
export function vano(p,x,y,w,h,arco=false,color=TONO.VANO,z=.07,mat=MAT.LISO) {
  const borde=[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z]]
  const n=arco ? (w>2.5 ? 8 : 6) : 1
  for(let i=1;i<=n;i++) {
    const a=Math.PI*i/n
    borde.push([x+Math.cos(a)*w/2,y+h+(arco?Math.sin(a)*w*.42:0),z])
  }
  // Una banda UV para cada superficie. Conservar la altura extra del arco.
  const banda = color===TONO.HIERRO ? -2 : arco ? 2 : 0
  const uv = ([a,b]) => [(a-x)/w+.5, (b-y)/h+banda]
  const caras = borde.slice(2).map((v,i)=>{
    const t=[borde[0],borde[i+1],v]
    return mat===MAT.VANO ? [...t,...t.map(uv)] : t
  })
  p.geo(deTriangulos(caras),{color,mat,flota:true})
}

// Trazos sobre una retícula de 4 por 6. Los pares son coordenadas x,y.
// Ni el dibujo de los tipos ni los colores tienen valor documental.
const trazos = {
  A:'00 26 40|12 32', B:'00 06 36 45 44 33 03|33 42 41 30 00',
  C:'45 36 16 05 01 10 30 41', D:'00 06 26 44 42 20 00',
  E:'46 06 00 40|03 33', M:'00 06 23 46 40', N:'00 06 40 46',
  P:'00 06 36 45 44 33 03', S:'46 16 05 04 13 33 42 41 30 00', T:'06 46|26 20',
  H:'00 06|03 43|46 40', I:'20 26', L:'06 00 40',
  O:'01 05 16 36 45 41 30 10 01', V:'06 20 46', W:'06 10 23 30 46',
  Y:'06 23 46|23 20', Á:'00 26 40|12 32|27 38',
}
function letra(p, caracter, escala, relieve = false) {
  const caras = []
  for (const trazo of trazos[caracter].split('|')) {
    const puntos = trazo.split(' ').map(([x,y]) => [(Number(x)-2)*escala, Number(y)*escala])
    for (let i=1; i<puntos.length; i++) {
      const [x,y] = puntos[i-1], [u,v] = puntos[i]
      const k = .42*escala / Math.hypot(u-x,v-y)
      const a = (u-x)*k, b = (v-y)*k
      const f = [[x+b,y-a,0],[u+b,v-a,0],[u-b,v+a,0],[x-b,y+a,0]]
      caras.push([f[0],f[1],f[2]], [f[0],f[2],f[3]])
      if (relieve) {
        const fondo = f.map(([u,v]) => [u,v,-.13])
        for (let j=0; j<4; j++) {
          const m=(j+1)%4
          caras.push([f[j],fondo[j],fondo[m]], [f[j],fondo[m],f[m]])
        }
      }
    }
  }
  p.geo(deTriangulos(caras), { color: TONO.HIERRO, flota:true })
}

function rotulo(p, texto, escala, relieve) {
  Array.from(texto).forEach((c,i) =>
    letra(p.en((i-(texto.length-1)/2)*6*escala,0,0), c, escala, relieve))
}

const claro = TONO.PIEDRA_CLARA
function aro(p,x,y,r) {
  disco(p.en(x,y,0),{radio:r*1.22,color:claro,lados:6})
  disco(p.en(x,y,0),{radio:r,color:TONO.VANO,lados:6,saliente:.09})
}
function sinagoga(p) {
  bloque(p,0,0,.15,11.4,13.3,.38,TONO.CAL)
  for(const x of [-3.5,0,3.5]) {
    const q=p.en(x,0,.34)
    vano(q,0,.1,2.65,2.42,true,TONO.PIEDRA)
    vano(q,0,.1,2.05,2.38,true,TONO.VANO,.1)
    vano(q,0,5.4,1.63,4.24,true,TONO.PIEDRA)
    vano(q,0,5.4,1.36,4.17,true,TONO.VANO,.1)
    vano(q,0,5.4,.06,4.7,false,claro,.12)
  }
  bloque(p,0,4.4,.38,11.6,.85,.56,claro)
  for(let x=-5; x<=5; x+=.5) vano(p,x,4.8,.12,.16,false,TONO.HIERRO,.68)
}

function banco(p) {
  vano(p,0,0,8,4,false,TONO.HIERRO)
  for(const x of [-6.4,6.4]) {
    bloque(p,x,0,.32,6.4,9.2,.7,claro)
    const q=p.en(x,0,.68)
    vano(q,0,0,2.1,3.5)
    vano(q,0,4.35,2.1,2.5,true)
    bloque(q,0,4,.4,3.9,.32,.96,claro)
    bloque(q,0,5,.8,3.9,.15,.16,claro)
    for(let j=-3;j<=3;j++) vano(q,j*.54,4.28,.16,.77,false,claro,.84)
    bloque(q,0,8.6,.13,6.85,.42,.51,TONO.CAL)
    fronton(q.en(0,9,0),{ancho:3,alto:.95,fondo:.36})
  }
}

function boyaca(p) {
  vano(p,0,0,24,3.5,false,TONO.HIERRO)
  for (const x of [-10,-3,0,3,10]) {
    vano(p,x,.08,2.4,3.05,false,0x8e8872,.10)
    vano(p,x,.10,2.25,2.88,false,0x42545a,.12)
    vano(p,x,.10,.07,2.88,false,0x8e8872,.14)
  }
  vano(p,0,3.65,17,8.85,false,0x647478)
  for(const x of [-6,-2,2,6])
    tronco(p.en(x,3.72,.65),{alto:8.75,radio:.78,lados:10,color:claro,flota:true})
  bloque(p,0,12.45,.64,18,1.55,1.65,TONO.CAL)
  for(let i=-2;i<=2;i++) aro(p.en(0,0,1.47),i*3.4,13.2,.39)
  for(const x of [-10,10]) for(const y of [5,8.2,11.4]) aro(p,x,y,.49)
  bloque(p,0,3.68,1.65,18.6,1.25,.25,TONO.CAL)
  rotulo(p.en(0,5.04,1.72),'BOYACÁ',.24,true)
}

function pimentel(p) {
  const nombre=p.en(0,5.94,.13)
  rotulo(nombre.con({muere:6}),"PIMENTEL",.2)
  rotulo(nombre.con({nace:6}),"COLISEO",.2)
  vano(p,0,.05,11.1,3.12)
  for(const x of [-6.8,6.8]) {
    bloque(p,x,0,.12,2.3,11,.4,claro)
    const q=p.en(x,0,.34)
    vano(q,0,10.85,2.3,.23,true,claro)
    aro(q.en(0,0,.07),0,11,.45)
    vano(q,0,4.1,1.3,3.8,true,TONO.CAL_SOMBRA)
  }
  for(let i=-3;i<=3;i++) vano(p,i*1.52,8,1.22,.63,true,TONO.CAL_SOMBRA)
}

export function frente(p, estilo) {
  switch(estilo) {
    case 'templo': sinagoga(p); break
    case 'banco': banco(p); break
    case 'boyaca': boyaca(p); break
    case 'coliseo': pimentel(p); break
    case 'clinica':
      for(let i=-4;i<=4;i++) {
        const x=i*3.1
        vano(p,x,i ? .7 : 0,1.9,i ? 2.5 : 3.2)
        vano(p,x,4.15,2.1,2.28,true,TONO.CAL_SOMBRA)
        vano(p,x,4.15,1.75,1.86,false,TONO.VANO,.1)
        bloque(p,x,3.75,.15,2.35,.42,.47,claro)
      }
      break
    case 'avila':
      vano(p,0,0,11,3.25)
      for(const y of [5.1,8.1,12.6]) vano(p,0,y,11,1.55)
      for(const x of [-9,-7.6,7.6,9]) vano(p,x,3.7,.8,10)
      rotulo(p.en(0,10.25,.17),'ÁVILA',.24)
      break
    case 'dorado':
      vano(p,0,0,4.2,3.1)
      for(const s of [-1,1]) {
        aro(p,s*3.6,5.85,.62)
        vano(p,s*8,4,1,1.2)
      }
      bloque(p,0,3.65,.15,3,5.65,.38,claro)
      bloque(p,0,3.65,.38,1.7,6.35,.35,TONO.CAL)
      break
    default: return false
  }
  return true
}

// Nueve letras sobre el cuarto de círculo, de izquierda a derecha al
// mirar desde la calle. El vuelo salva la cuerda de cada paño facetado.
export function hollywood(p) {
  Array.from('HOLLYWOOD').forEach((c,i) => {
    const a=(8-i)*Math.PI/16
    const u=Math.cos(a), v=Math.sin(a)
    letra(p.mirando(11+7.15*u,11,11+7.15*v,u,v),c,.195)
  })
}
