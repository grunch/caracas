import { escaparate } from './comercios.js'
import { CARPINTERIA } from '../color-calle.js'
import { MEDIDAS } from '../medidas.js'

export function medidasFrente({ largo, estilo, altoPiso }) {
  const [pano, medio, pie, alto, radio, puerta, , remate] = MEDIDAS[estilo]
  const n = Math.max(1, Math.floor(largo / pano + .3)), paso = largo / n
  const e = altoPiso > 4.6 ? Math.min(altoPiso / 4.6, 1.2) : Math.max(.5, Math.min(1, (altoPiso - remate - .1) / puerta))
  const tope = Math.max(.3, paso / 2 - .3)
  return { n, paso, medio: Math.min(medio, tope), pie: pie*e, dintel: alto*e, radio: Math.min(radio, tope), puerta: puerta*e }
}

const CAL = 0xe8d5b3, PIEDRA = 0xab9070, HIERRO = 0x344038, MADERA = 0x79462a
const lados = [-1, 1]

/** Metros en el marco de la pared. El saliente bajo queda dentro de la holgura de 20 cm del vehículo.
 * La GPU elige el vano con la misma semilla de la fachada. No se levanta un objeto por cada pieza. */
export function carpinteria(f) {
  const piezas = []
  if (f.medianera || f.hasta - f.desde < 1 || f.largo < 1.8 || !f.pisos) return piezas
  const ancho = f.hasta - f.desde, centro = (f.desde+f.hasta)/2
  const alto = f.altoPiso*f.pisos + (f.pretil ?? 0)
  const {n, paso, medio, pie, dintel, radio, puerta} = medidasFrente(f)
  const madera = [MADERA,CARPINTERIA.verde,CARPINTERIA.cedro,CARPINTERIA.azul][f.semilla%4]
  let vano = 0, i = 0, piso = 0
  function caja(tipo,x,y,z,w,h,d,color,fino=false,cerrado=false) {
    if (x-w/2 < f.desde-.001 || x+w/2 > f.hasta+.001 || y+h/2 > alto+.001 || w<=0 || h<=0 || d<=0) return
    if (y-h/2 < 2.4 && z+d/2 > .2) return
    piezas.push({tipo,x,y,z,w,h,d,color,fino,vano,i,n,piso,cerrado})
  }
  if (f.patio) {
    if (ancho < 2.5 || alto < 2.3) return piezas
    const y = Math.min(3.15,alto-.15)
    caja('galería',centro,y,.09,ancho,.2,.21,madera)
    caja('piso',centro,.44,.09,ancho,.09,.2,PIEDRA)
    for (const lado of lados) {
      const x = centro+lado*(ancho/2-.24)
      caja('columna',x,(y+.3)/2,.1,.14,y-.48,.16,madera)
      caja('zapata',x,y-.18,.1,.43,.17,.19,madera,true)
      caja('basa de patio',x,.59,.1,.22,.23,.2,PIEDRA,true)
    }
    if (f.semilla%3===1) {
      caja('maceta',centro-ancho*.32,.59,.1,.22,.22,.18,0x9b4d30,true)
      caja('mata',centro-ancho*.32,.8,.1,.32,.25,.2,0x53642a,true)
    }
    return piezas
  }
  const ornamentado = [2,3,9].includes(f.estilo)
  const sencillo = [6,7,8].includes(f.estilo)
  if (!sencillo) {
    caja('cornisa',centro,alto-.22,.044,ancho,.13,.12,CAL)
    caja('filete',centro,alto-.34,.04,ancho,.055,.105,PIEDRA,true)
  }
  if (ornamentado) caja('friso',centro,alto-.49,.026,ancho,.22,.07,CAL)
  if (f.vuelo > .07 && !f.pretil && alto>2.85) {
    const v = f.vuelo, caida = f.caida ?? v*.6
    caja('alero',centro,alto-caida-.045,v*.5,ancho,.09,v,MADERA)
    const canes = Math.floor(ancho/.62)
    for (let j=0;j<canes;j++) caja('can',f.desde+(j+.5)*ancho/canes,alto-caida-.13,v*.46,.085,.12,v*.92,madera,true)
  }
  for (i=0;i<n;i++) {
    const x=(i+.5)*paso
    if (x<f.desde || x>f.hasta) continue
    vano=0
    if (ornamentado) caja('pilastra',x-paso/2,alto/2,.03,.24,alto-.6,.09,CAL)
    vano=2
    piso=0
    if (x-radio-.14>=f.desde && x+radio+.14<=f.hasta) {
      caja('umbral',x,.045,.07,radio*2,.09,.16,PIEDRA)
      caja('portada',x,puerta+.085,.06,2*radio+.28,.17,.15,CAL)
      for (const lado of lados) {
        caja('jamba',x+lado*(radio+.07),puerta/2,.052,.14,puerta,.13,CAL)
        const u=x+lado*radio*.5
        caja('hoja',u,puerta/2,.009,radio-.018,puerta,.026,madera,true,true)
        for(const t of [.27,.73]) caja('panel',u,puerta*t,.027,radio*.76,puerta*.37,.023,MADERA,true,true)
        caja('herraje',x+lado*.082,puerta*.42,.054,.055,.23,.062,HIERRO,true,true)
      }
    }
    if(f.estilo===4){
      vano=3
      escaparate(caja,{x,paso,altoPiso:f.altoPiso,semilla:f.semilla,i})
    }
    if (x-medio-.14<f.desde || x+medio+.14>f.hasta) continue
    for(piso=0;piso<f.pisos;piso++) {
      const y=piso*f.altoPiso
      const balcon=piso>0 && ((piso===1 && [0,2].includes(f.estilo)) || [3,9].includes(f.estilo))
      if (balcon && f.altoPiso>=2.85) {
        vano=4
        const w=2*medio+.36, d=.54
        if (x-w/2>=f.desde && x+w/2<=f.hasta) {
          caja('losa',x,y+.06,d/2-.01,w,.14,d+.02,PIEDRA)
          caja('pasamanos',x,y+1.04,d-.03,w,.07,.06,HIERRO)
          for(const lado of lados) {
            const u=x+lado*(w/2-.035)
            caja('soporte',u,y-.11,.16,.12,.22,.34,madera)
            caja('pasamanos',u,y+1.04,d/2,.065,.07,d,HIERRO)
            for(let j=1;j<=3;j++) caja('barrote',u,y+.57,j*.13,.035,.91,.04,HIERRO,true)
          }
          for(let j=-4;j<=4;j++) caja('barrote',x+j*(w-.06)/8,y+.57,d-.03,.035,.91,.035,HIERRO,j%4!==0)
        }
      }
      if (balcon && [0,2].includes(f.estilo)) continue
      vano=1
      const h=dintel-pie, cy=y+pie+h/2
      caja('repisa',x,y+pie-.055,.08,medio*2+.28,.11,.19,CAL)
      caja('dintel',x,y+dintel+.065,.06,medio*2+.28,.13,.15,CAL)
      for(const lado of lados) {
        caja('marco',x+lado*(medio+.047),cy,.044,.095,h,.11,madera)
        caja('postigo',x+lado*medio*.81,cy,.016,medio*.36,h,.046,madera,true,true)
        caja('travesaño',x,cy+lado*(h/2-.04),.092,medio*2,.082,.05,madera,true)
      }
      if (!piso && ![4,6,8].includes(f.estilo)) {
        for(let j=-2;j<=2;j++) caja('reja',x+j*medio/3,cy,.111,.03,h-.06,.033,HIERRO,true)
      }
    }
  }
  return piezas
}
