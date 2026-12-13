import { sedesHistoricas } from '../../sedes-datos.js'
import { METRO } from './marco.js'

// Plantas locales convexas. +b mira a la calle en las fachadas con portal.
const rect = (x,y,w,d) => [[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]]
const cuerpo = (x,y,w,d,alto,pisos,estilo='liso') => ({pol:rect(x,y,w,d),alto,pisos,estilo})
const sala = (w,d,alto,estilo) => [
  cuerpo(0,4,w,8,alto,3,estilo), cuerpo(0,-d/2,w-2,d,alto-2,0,'sala'),
]
const curva = Array.from({length:9},(_,i) => [11+7*Math.cos(i*Math.PI/16),11+7*Math.sin(i*Math.PI/16)])

const plantas = {
  691: [cuerpo(-36,0,14,76,12,3), cuerpo(-47,0,8,34,10,2,'auditorio'),
    cuerpo(-3,-32,52,12,12,3), cuerpo(7,0,72,12,12,3), cuerpo(7,32,72,12,12,3)],
  692: [cuerpo(-27,0,9,43,8,2), cuerpo(-10,-17,25,9,8,2), cuerpo(-10,17,25,9,8,2),
    cuerpo(-2,0,9,25,8,2), cuerpo(17,17,29,9,8,2),
    {pol:[[2.5,-21.5],[31.5,12.5],[21,12.5],[2.5,-9]],alto:8,pisos:2}],
  693: [cuerpo(2,-25,44,43,13,3,'hospital'), cuerpo(1,18.25,41,43.5,13,3,'hospital'), cuerpo(1,43.25,41,6.5,9,2,'hospital')],
  694: [cuerpo(0,14,29,10,8,2,'clinica'), ...[-10,10].map(x=>cuerpo(x,-4,9,26,8,2))],
  695: [cuerpo(0,0,17,25,11.3,1,'templo')],
  696: [cuerpo(-18,0,27,68,12,3,'balcon'), cuerpo(14,22,19,24,12,3,'balcon')],
  697: [-7,7].map(x=>cuerpo(x,0,9,88,6,1,'galeria')),
  698: [cuerpo(0,0,20,24,9,2,'banco')],
  699: [{...cuerpo(0,5,23,13,5,1,'casa'), ejes:[5,3,7,3]}, cuerpo(-8,-9,7,15,4,1,'casa')],
  700: [cuerpo(0,7,22,12,25,7,'torre'), cuerpo(0,-12,11,26,23,7)],
  701: sala(22,34,15,'avila'),
  702: [{pol:[[-18,8],[18,8],...curva,[-18,18]],alto:13,pisos:3,estilo:'curva'},
    cuerpo(13,-6,10,28,8,2), cuerpo(-5,-8,24,32,11,0,'sala')],
  703: sala(21,29,13,'rialto'),
  704: sala(17,25,11,'coliseo'),
  705: sala(20,28,9,'dorado'),
  706: sala(24,32,14,'boyaca'),
}

// Reservar los patios y pasos frente al generador de casas, sin bloquear al peatón.
const vacios = {
  691: [rect(0,0,86,76)],
  692: [[[-31.5,-21.5],[2.5,-21.5],[31.5,12.5],[31.5,21.5],[-31.5,21.5]]],
  694: [rect(0,1,29,36)],
  696: [rect(0,0,9,72)],
  697: [rect(0,0,5,88)],
  699: [rect(3,-10,14,17)],
  700: [rect(0,-12,22,26)],
}

export const sedes = sedesHistoricas.map(({id,numero,x,y,cuartos,nombre,nace,fuente}) => {
  const angulo = Math.atan(numero===696 ? 0.18 : 0.19)+cuartos*Math.PI/2
  const u=Math.cos(angulo), v=Math.sin(angulo)
  const pixel = pol => pol.map(([a,b])=>[x+(a*u-b*v)/METRO,y+(a*v+b*u)/METRO])
  const cuerpos=plantas[numero]
  const planta=cuerpos.map(c=>pixel(c.pol))
  const suprime=[...planta,...(vacios[numero]??[]).map(pixel)]
  return {id,x,y,nombre,fuente,nace,muere:0,eje:[u,v],planta,suprime,
    // El dibujo escolar de la base es posterior a marzo de 1936 (#692).
    ...(numero===692 ? {suprimePorEpoca:[{poligono:pixel(vacios[692][0]),nace:5,muere:6}]} : {}),
    sinArboles: numero===699 ? planta : suprime,
    verificar:['Parcela y alzados aproximados. Véase docs/sedes-691-706.md.'],
    partes:[{tipo:'sedeHistorica',numero,cuerpos}]}
})
