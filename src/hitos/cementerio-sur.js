import {CylinderGeometry,PlaneGeometry,Shape,ShapeGeometry,SphereGeometry} from 'three'
import {AVENIDAS_SUR_INICIALES,CALLES_SUR_1936,CAMPOS_NORTE_1946,CONTORNO_SUR_1936,CONTORNO_SUR_INICIAL} from './datos/cementerio-sur.js'
import {subdividirRecinto} from './hijos-dios.js'
import {MAT} from './lienzo.js'

const COLOR={tierra:0x829568,camino:0xc7b99a,piedra:0xc3bba8,claro:0xf6ead2,hoja:0x486644,tronco:0x6b543a}
// Medidas de las piezas tipológicas y los 2 m libres al borde de la franja de 1946. El margen se mide desde la
// HUELLA de cada pieza y no desde su centro (CodeRabbit en #403): el radio circunscrito de la sepultura con su placa
// y el de la copa del árbol, que es lo que más sobresale del tronco.
const MARGEN_BORDE=2,SEP_ANCHO=1.35,SEP_FONDO=2.4,PLACA_ANCHO=1.45,PLACA_ALTO=.65,PLACA_RETIRO=1.1,RADIO_COPA=1.25
const RADIO_SEPULTURA=Math.max(Math.hypot(SEP_ANCHO/2,SEP_FONDO/2),Math.hypot(PLACA_ANCHO/2,PLACA_RETIRO))
function local(p){return [(p[0]-7100)/2,(p[1]-12500)/2]}
function emitir(p,g,color){p.sobreTerreno().geo(g,{color})}
// la losa de una sepultura: un plano horizontal de w × d a la altura y (la pieza no tiene alzado)
function losa(p,w,d,x,y,z,color){emitir(p,new PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),color)}
function placaVertical(p,w,h,x,y,z,color){emitir(p,new PlaneGeometry(w,h).translate(x,y,z),color)}
function suelo(p,contorno){
 const s=new Shape(),pts=contorno.map(([x,z])=>local([x,z]));s.moveTo(pts[0][0],-pts[0][1]);
 for(const [x,z] of pts.slice(1))s.lineTo(x,-z);s.closePath();
 const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1]),ancho=Math.max(...xs)-Math.min(...xs),fondo=Math.max(...zs)-Math.min(...zs)
 // El piso baja hasta el DEM por vértice; evita dejar una losa horizontal suspendida sobre las laderas.
 const g=subdividirRecinto(new ShapeGeometry(s,1).rotateX(-Math.PI/2).translate(0,-.05,0),20)
 p.sobreTerreno().geo(g,{color:[ancho/2,fondo/2,-1],mat:MAT.JARDIN,flota:true})
}
function camino(p,a,b,ancho){
 const [x0,z0]=a,[x1,z1]=b,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),paso=16;
 const g=new PlaneGeometry(l,ancho,Math.ceil(l/paso),1).rotateX(-Math.PI/2)
 g.rotateY(Math.atan2(-dz,dx)).translate((x0+x1)/2,.02,(z0+z1)/2);emitir(p,g,COLOR.camino)
}
function dentro([x,z],poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c}
function distancia(p,a,b){const [x,z]=p,[ax,az]=a,[bx,bz]=b,dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l));return Math.hypot(x-(ax+f*dx),z-(az+f*dz))}
export function recortarTramo(a,b,poly){
 const dx=b[0]-a[0],dz=b[1]-a[1],ts=[0,1]
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const c=poly[j],d=poly[i],ex=d[0]-c[0],ez=d[1]-c[1],den=dx*ez-dz*ex
  if(Math.abs(den)<1e-8)continue
  const t=((c[0]-a[0])*ez-(c[1]-a[1])*ex)/den,u=((c[0]-a[0])*dz-(c[1]-a[1])*dx)/den
  if(t>0&&t<1&&u>=0&&u<=1)ts.push(t)
 }
 ts.sort((x,y)=>x-y)
 const tramos=[]
 for(let i=0;i<ts.length-1;i++){const t0=ts[i],t1=ts[i+1],m=(t0+t1)/2;if(t1-t0>1e-7&&dentro([a[0]+dx*m,a[1]+dz*m],poly))tramos.push([[a[0]+dx*t0,a[1]+dz*t0],[a[0]+dx*t1,a[1]+dz*t1]])}
 return tramos
}

/** Modelo integrado con piezas ligeras. Perímetros 1889/1911 interpretativos; 1936 y 1946 son calco aproximado de
 * su plano. La fase de 1946 suma los campos del norte con las mismas calles de 1936: los caminos a trazos del plano
 * de 1946 no se dibujan. */
export function cementerioSur(p,{fase='ampliado'}={}){
 const norte=fase==='norte-1946',extendido=fase!=='inicial',contorno=norte?CAMPOS_NORTE_1946:extendido?CONTORNO_SUR_1936:CONTORNO_SUR_INICIAL;
 // en la franja de 1946 no se dibuja ningún camino: los del plano van a trazos y no consta que estuvieran hechos
 const viasSinRecortar=norte?[]:(extendido?CALLES_SUR_1936:AVENIDAS_SUR_INICIALES).map(tramo=>tramo.map(local)),poly=contorno.map(local);
 const vias=viasSinRecortar.flatMap((v,i)=>recortarTramo(v[0],v[1],poly).map(t=>({tramo:t,ancho:extendido?(i===0?5.5:i<6?3.7:3.3):4})));
 // en la franja, ninguna sepultura ni árbol a menos de 2 m del borde: la arista sur es la frontera con el recinto de
 // 1936. Se mide desde la huella de la pieza: su centro tiene que quedar a 2 m más su radio circunscrito.
 const lejosDelBorde=(q,radio)=>!norte||poly.every((a,i)=>distancia(q,a,poly[(i+1)%poly.length])>=MARGEN_BORDE+radio);
 suelo(p,contorno);
 vias.forEach(v=>camino(p,v.tramo[0],v.tramo[1],v.ancho));
 const minX=Math.min(...poly.map(q=>q[0])),maxX=Math.max(...poly.map(q=>q[0])),minZ=Math.min(...poly.map(q=>q[1])),maxZ=Math.max(...poly.map(q=>q[1]));
 const paso=extendido?30:20,margin=extendido?12:8;let tumba=0;
 for(let z=minZ+margin,iz=0;z<maxZ-margin;z+=paso,iz++)for(let x=minX+margin,ix=0;x<maxX-margin;x+=paso,ix++){
  const q=[x+(iz%2)*paso*.45,z];if(!dentro(q,poly)||!lejosDelBorde(q,RADIO_SEPULTURA))continue;
  const cerca=vias.some(v=>distancia(q,v.tramo[0],v.tramo[1])<(v.ancho/2+1.8));
  if(cerca||(ix*7+iz*11)%13===0)continue;
  losa(p,SEP_ANCHO,SEP_FONDO,q[0],.25,q[1],COLOR.piedra);tumba++;
  if((ix*5+iz*3)%17===0)placaVertical(p,PLACA_ANCHO,PLACA_ALTO,q[0],.65,q[1]-PLACA_RETIRO,COLOR.claro);
 }
 const pasoArbol=extendido?47:28;
 for(let z=minZ+20,iz=0;z<maxZ-20;z+=pasoArbol,iz++)for(let x=minX+20,ix=0;x<maxX-20;x+=pasoArbol,ix++){
  const q=[x+(iz%2)*14,z+(ix%3)*7];if(!dentro(q,poly)||!lejosDelBorde(q,RADIO_COPA))continue;
  if(vias.some(v=>distancia(q,v.tramo[0],v.tramo[1])<(v.ancho/2+6)))continue;
  if((ix*3+iz*5)%(extendido?4:3)!==0)continue;
  const h=5+(ix*7+iz*11)%4;
  emitir(p,new CylinderGeometry(.13,.22,h*.35,6).translate(q[0],h*.175,q[1]),COLOR.tronco);
  emitir(p,new SphereGeometry(1,6,4).scale(RADIO_COPA,h*.48,RADIO_COPA).translate(q[0],h*.52,q[1]),COLOR.hoja);
 }
 return {fase:fase==='norte-1946'?'campos del norte, 1946':extendido?'1936+':'1889-1911',tumbas:tumba};
}
