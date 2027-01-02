import {puestos} from '../hitos/datos/plaza-bolivar.js'

// Una sonda por metro en la explanada, a tres alturas. Muestreo de la
// semiesfera con densidad cosenoidal. El sol directo sigue siendo dinámico.
const alturas=new Map(puestos.map(({col,row})=>[row*16+col,2.4+(row+col+9)%3*.12+.22]))
const rayos=Array.from({length:40},(_,i)=>{
  const a=i*2.39996323, radio=Math.sqrt((i+.5)/40)
  const d=radio/Math.sqrt(1-radio*radio)
  return [Math.cos(a)*d,Math.sin(a)*d,Math.cos(a),Math.sin(a)]
})

function toldo(x,z,y,sx,sz){
  // Intersección con el plano medio del paño. Confirmar la cota de su fila.
  const col=Math.round((x+sx*(2.74-y))/6.6),fila=Math.round((z+sz*(2.74-y))/8)
  if(Math.abs(col)>4||Math.abs(fila)>3)return false
  const alto=alturas.get(fila*16+col)
  return alto>y && Math.abs(x+sx*(alto-y)-col*6.6)<2.3 && Math.abs(z+sz*(alto-y)-fila*8)<1.7
}

export function irradiancia(x,z,y,mercado){
  let libre=0,dx=0,dz=0,calido=0
  for(const [sx,sz,ux,uz] of rayos){
    if(mercado && toldo(x,z,y,sx,sz)){calido+=.67;continue}
    // Los aleros y muros del perímetro son un segundo emisor difuso.
    if(Math.abs(x+sx*(4.6-y))>43 || Math.abs(z+sz*(4.6-y))>41){
      calido+=.87
      continue
    }
    libre++
    dx+=ux
    dz+=uz
  }
  const k=1/rayos.length
  return [libre*k,.5+dx*k,.5+dz*k,calido*k]
}

const ceder=()=>new Promise(r=>setTimeout(r,0))
export async function hornear(mercado,vigente,pausa=ceder){
  const datos=new Uint8Array(88*88*3*4)
  let i=0
  for(const y of [.2,1.65,3.1]){
    for(let z=-43.5;z<44;z++){
      if((z+43.5)%8===0)await pausa()
      if(!vigente())return null
      for(let x=-43.5;x<44;x++){
        for(const v of irradiancia(x,z,y,mercado))datos[i++]=Math.round(v*255)
      }
    }
  }
  return datos
}
