import * as THREE from 'three';
import {etapaArzobispal} from './palacio-arzobispal-datos.js';

export const ENVOLVENTE = 'Envolvente de la época';
export const CUBIERTAS = 'Cubiertas desmontables';
export const AMPLIACION = 'Tramo ciego del oeste';

/** La planta, en metros, leída en el plano DCN de 1936 (casa de la esquina suroeste de Las Gradillas): `ancho` del
 * cuerpo de seis balcones, `fondo` del costado, `crujia` del frente, el `patio` cuadrado y el ala del oeste (`ala`,
 * donde empieza). `tramo`: lo que el frente sigue, sin vanos, hasta el Palacio de Justicia.
 * Coordenadas del modelo: x hacia el oeste y z hacia la plaza, desde el centro del cuerpo de seis balcones. */
export const PLANTA = Object.freeze({
 ancho:37,fondo:22.1,crujia:11.8,tramo:10.4,ala:11.8,
 patio:Object.freeze({x0:-6.7,x1:4.1,z0:-7.25,z1:-.75}),
});

/** Estudio de miraflores (src/palacio-arzobispal.js), adaptado al lienzo de hitos.
 * Ejes del modelo: +Z frente (la fachada de seis balcones, a la plaza), −X la fachada lateral (a Las Gradillas), +Y arriba.
 * Cambios respecto del estudio: la planta es la del plano de 1936 (PLANTA) y no los 34 × 36 m nominales, con un solo
 * patio de galerías; el costado lleva cuatro vanos, como en las fotos actuales; los aleros y los bordes del patio
 * tocan muros y vigas (sin rendijas); los faldones miran hacia arriba; en 'ciudad' no van el enlosado del patio, las
 * barras de teja ni las volutas de hierro.
 * Lo que cambia con la época (fachadas, muros con su color y cubiertas) cuelga de ENVOLVENTE o CUBIERTAS; el patio,
 * igual en todas las fechas, queda fuera; AMPLIACION es el tramo sin vanos junto al Palacio de Justicia, desde 1911.
 */
export function crearPalacioArzobispal({anio=1889,nivelDetalle='ciudad'}={}){
 const etapa=etapaArzobispal(anio),historico=!etapa.colonial,ampliado=etapa.ampliado,ciudad=nivelDetalle==='ciudad';
 const edificio=new THREE.Group(),envolvente=new THREE.Group(),cubiertas=new THREE.Group();
 edificio.name=etapa.nombre;envolvente.name=ENVOLVENTE;cubiertas.name=CUBIERTAS;edificio.add(envolvente,cubiertas);
 const ampliacion=new THREE.Group();ampliacion.name=AMPLIACION;if(ampliado)edificio.add(ampliacion);
 edificio.userData={id:'palacio-arzobispal',anio,huella:[PLANTA.ancho,PLANTA.fondo],frente:'+Z',medidasVerificadas:false,vanosFachada:6,accesos:2,patiosHipoteticos:1};
 const colores={muro:historico?0xc7b78e:0xe2d9bd,cal:0xf0e8d4,zocalo:0x777869,madera:0x634732,maderaClara:0x816044,hierro:0x303b36,sombra:0x282e29,teja:0xa4694d,tejaClara:0xb37b58,piso:0xc2b49b,piedra:0xa6a18f};
 const mats=Object.fromEntries(Object.entries(colores).map(([k,color])=>[k,new THREE.MeshStandardMaterial({name:k,color,roughness:.92})]));
 const curva=ciudad?4:12,puntosArco=ciudad?6:24;
 const unidad=new THREE.BoxGeometry(1,1,1);
 function mesh(geo,mat,x=0,y=0,z=0,g=edificio){const m=new THREE.Mesh(geo,mats[mat]);m.position.set(x,y,z);g.add(m);return m;}
 function caja(x,y,z,w,h,d,mat='muro',g=edificio){const m=mesh(unidad,mat,x,y,z,g);m.scale.set(w,h,d);return m;}
 function grupo(x,z,rot,nombre,padre=edificio){const g=new THREE.Group();g.name=nombre;g.position.set(x,0,z);g.rotation.y=rot;padre.add(g);return g;}
 function barra(a,b,r=.025,mat='hierro',g=edificio){const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),d=v.clone().sub(u);const m=mesh(new THREE.CylinderGeometry(r,r,d.length(),ciudad?4:6,1,ciudad),mat,...u.add(v).multiplyScalar(.5).toArray(),g);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;}
 function extruir(s,d,mat,x,y,z,g){return mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:curva}),mat,x,y,z,g);}
 function arco(w,h,f=.3){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-f);s.quadraticCurveTo(0,h+f,-w/2,h-f);s.closePath();return s;}
 function contorno(w,h,f=.3){return arco(w,h,f).getPoints(puntosArco);}
 function marco(x,y,w,h,g,segmento=true){
  const f=segmento?.3:0;
  const s=arco(w+.38,h+.23,f);const hueco=new THREE.Path();hueco.setFromPoints(contorno(w,h,f));s.holes.push(hueco);
  extruir(s,.16,'cal',x,y-.05,.31,g);
  if(historico){caja(x,y+h+.24,.4,w+.48,.12,.3,'cal',g);caja(x,y+h+.4,.34,w+.12,.11,.18,'cal',g);}
 }
 function hoja(x,y,w,h,g,segmento=true){
  extruir(arco(w,h,segmento?.3:0),.09,'madera',x,y,.22,g);
  // Dos hojas con cuarterones (solo en el estudio); la parte curva se conserva libre.
  if(!ciudad)for(const dx of [-w/4,w/4]){
   caja(x+dx,y+(h-.4)/2,.34,.065,h-.4,.07,'maderaClara',g);
   for(let j=0;j<3;j++){
    const py=y+.25+j*(h-.55)/3;
    caja(x+dx,py+.35,.335,w*.35,.62,.035,'maderaClara',g);
    caja(x+dx,py+.35,.36,w*.28,.49,.03,'madera',g);
   }
  }
  caja(x,y+(h-.3)/2,.38,.055,h-.3,.07,'maderaClara',g);
 }
 function hierro(x,y,w,g,balcon=false){
  const z=balcon?1.03:.5,h=balcon?1.03:2.05,n=Math.round(w/(ciudad?.3:.17));
  for(let i=0;i<=n;i++){const dx=-w/2+i*w/n;barra([x+dx,y,z],[x+dx,y+h,z],.021,'hierro',g);}
  for(const dy of [0,.18,h-.15,h])caja(x,y+dy,z,w,.045,.055,'hierro',g);
  if(balcon){
   for(const dx of [-w/2,w/2]){barra([x+dx,y,.4],[x+dx,y,z],.028,'hierro',g);barra([x+dx,y+h,.4],[x+dx,y+h,z],.03,'hierro',g);}
   if(!ciudad)for(let i=0;i<Math.floor(w/.4);i++){
    const cx=x-w/2+.22+i*.4;
    const puntos=[];for(let j=0;j<=20;j++){const a=j/20*Math.PI*2;puntos.push(new THREE.Vector3(cx+Math.sin(a)*.12,y+.55+Math.cos(a)*.22,z));}
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos),20,.015,4,false),'hierro',0,0,0,g);
   }
  }
 }
 function balcon(x,g){
  caja(x,4.69,.64,2.15,.17,1.02,'piedra',g);caja(x,4.57,.62,1.94,.12,.89,'cal',g);
  for(const dx of [-.66,.66]){caja(x+dx,4.35,.5,.17,.42,.65,'cal',g);}
  hierro(x,4.79,1.96,g,true);
 }
 function fachada(g,largo,ejes,principal=false,muro=largo,recuadro=4.45){
  const s=new THREE.Shape();s.moveTo(-muro/2,0);s.lineTo(muro/2,0);s.lineTo(muro/2,9.5);s.lineTo(-muro/2,9.5);s.closePath();
  const vanos=[];
  for(let i=0;i<ejes.length;i++){
   const x=ejes[i],puerta=principal&&(i===0||i===ejes.length-1);
   for(const alto of [false,true]){
    const w=puerta&&!alto?2.05:1.48,y=alto?4.85:puerta?.18:1.05,h=alto?3.03:puerta?3.52:2.65;
    const f=etapa.colonial?0:.3;
    const hole=new THREE.Path();hole.setFromPoints(contorno(w,h,f).map(p=>new THREE.Vector2(p.x+x,p.y+y)));s.holes.push(hole);
    vanos.push({x,y,w,h,alto,puerta});
   }
  }
  extruir(s,.58,'muro',0,0,-.27,g);
  // Zócalo segmentado para no bloquear accesos reales.
  let inicio=-largo/2;
  for(const v of vanos.filter(v=>v.puerta&&!v.alto)){
   const fin=v.x-v.w/2;if(fin>inicio)caja((inicio+fin)/2,.32,.34,fin-inicio,.64,.1,'zocalo',g);inicio=v.x+v.w/2;
  }
  if(inicio<largo/2)caja((inicio+largo/2)/2,.32,.34,largo/2-inicio,.64,.1,'zocalo',g);
  for(const v of vanos){
   marco(v.x,v.y,v.w,v.h,g,!etapa.colonial);hoja(v.x,v.y,v.w,v.h,g,!etapa.colonial);
   if(v.alto)balcon(v.x,g);else if(!v.puerta)hierro(v.x,v.y+.06,v.w-.12,g);
  }
  if(historico){
   for(const y of [4.48,4.65,9.1,9.35,9.56])caja(0,y,.39,largo+.12,y>9?.16:.09,y>9?.5:.2,'cal',g);
   if(!ciudad)for(let x=-largo/2+.2;x<largo/2;x+=.45)caja(x,9.18,.42,.18,.22,.36,'cal',g);
   caja(0,10.05,0,largo,1,.55,'muro',g);
   for(const x of ejes){caja(x,10.05,.31,recuadro,.68,.07,'cal',g);caja(x,10.05,.365,recuadro-.25,.45,.06,'muro',g);}
   caja(0,10.6,.05,largo+.3,.22,.8,'cal',g);
  }else{
   caja(0,9.43,.25,largo+.3,.16,.5,'madera',g);
   for(let x=-largo/2;x<=largo/2;x+=ciudad?.84:.42)caja(x,9.45,.45,.1,.17,.85,'madera',g);
  }
 }
 const {ancho:W,fondo:F,crujia:C,tramo:T,ala:XA,patio:P}=PLANTA;
 const [x0,x1,z0,z1]=[-W/2,W/2,-F/2,F/2],ZC=z1-C; // ZC: el muro de atrás de la crujía del frente
 const G=.3; // los muros de fachada nacen .3 m adentro del lindero y salen hasta él
 /** Un muro ciego por su centro, de (xa, za) a (xb, zb), que se alarga medio espesor en cada punta. */
 function muro(xa,za,xb,zb,g,h=9.5){const l=Math.hypot(xb-xa,zb-za)+.5;caja((xa+xb)/2,h/2,(za+zb)/2,xa===xb?.5:l,h,xa===xb?l:.5,'muro',g);}
 fachada(grupo(0,z1-G,0,'Fachada principal · seis balcones',envolvente),W,[-15,-9,-3,3,9,15],true,W,5);
 fachada(grupo(x0+G,0,-Math.PI/2,'Fachada lateral · cuatro balcones',envolvente),F,[-8.1,-2.7,2.7,8.1],false,F-.04);
 // Muros sin vanos: el fondo, el ala del oeste, la crujía hacia el solar y la medianera.
 muro(x0+.25,z0+.25,XA-.25,z0+.25,envolvente);muro(XA-.25,z0+.25,XA-.25,ZC+.25,envolvente);
 muro(XA-.25,ZC+.25,x1-.25,ZC+.25,envolvente);muro(x1-.25,ZC+.25,x1-.25,z1-.35,envolvente);
 // El patio de galerías: el hueco es el del plano; las galerías entran 2,5 m en los cuerpos.
 {
  const [hx,hz]=[(P.x1-P.x0)/2,(P.z1-P.z0)/2],patio=grupo((P.x0+P.x1)/2,(P.z0+P.z1)/2,0,'Patio de galerías',edificio);
  const [lx,lz]=[2*hx+2.3,2*hz+2.3];
  caja(0,.02,0,lx,.12,lz,'piso',patio);
  for(const [px,pz,rot,largo,n] of [[0,lz/2,Math.PI,lx,4],[0,-lz/2,0,lx,4],[-lx/2,0,Math.PI/2,lz,3],[lx/2,0,-Math.PI/2,lz,3]]){
   const gal=grupo(px,pz,rot,'Galería de patio',patio);
   caja(0,4.55,0,largo,.25,2.5,'piso',gal);caja(0,9.32,0,largo,.2,2.5,'madera',gal);
   const paso=largo/n,balaustres=ciudad?4:10;
   for(let i=0;i<=n;i++){
    const x=-largo/2+i*paso;
    caja(x,2.2,1.15,.32,4.4,.32,'cal',gal);caja(x,.2,1.15,.48,.35,.48,'piedra',gal);caja(x,3.2,1.15,.48,.2,.48,'cal',gal);
    caja(x,6.95,1.15,.18,4.6,.18,'madera',gal);caja(x,9.05,1.15,.65,.2,.25,'madera',gal);
    if(i<n){
     const s=new THREE.Shape();s.moveTo(x,3.1);s.lineTo(x,4.4);s.lineTo(x+paso,4.4);s.lineTo(x+paso,3.1);s.quadraticCurveTo(x+paso/2,5.05,x,3.1);
     extruir(s,.28,'cal',0,0,1,gal);
     caja(x+paso/2,5.65,1.15,paso,.12,.14,'madera',gal);caja(x+paso/2,4.85,1.15,paso,.12,.14,'madera',gal);
     for(let j=1;j<balaustres;j++)caja(x+j*paso/balaustres,5.25,1.15,.065,.75,.065,'madera',gal);
    }
   }
   // El muro del fondo de la galería lleva el color de la época: pasa a la envolvente (abajo).
   caja(0,4.6,-1.05,largo+2.3,9.2,.4,'muro',gal);
  }
 }
 // Tejados a cuatro faldones alrededor de cada patio. Pendientes y cumbreras nominales.
 // Orden a, c, b: la normal sale hacia arriba. uv en metros (u a lo largo del borde a–b, v pendiente abajo),
 // para las tejas que dibuja el lienzo (userData.mat).
 function faldon(a,b,c,d,g=cubiertas){
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([...a,...c,...b,...a,...d,...c],3));geo.computeVertexNormals();
  const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),vd=new THREE.Vector3(...d),vc=new THREE.Vector3(...c),eje=vb.clone().sub(va).normalize();
  const uv=[a,c,b,a,d,c].flatMap(p=>{const r=new THREE.Vector3(...p).sub(va),u=r.dot(eje);return [u,r.addScaledVector(eje,-u).length()];});
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  mesh(geo,'teja',0,0,0,g).userData.mat='teja';
  if(ciudad)return;
  const n=Math.max(2,Math.round(va.distanceTo(vb)/.3));
  for(let i=0;i<=n;i++){
   const p=va.clone().lerp(vb,i/n),q=vd.clone().lerp(vc,i/n);p.y+=.035;q.y+=.035;barra(p.toArray(),q.toArray(),.055,i%3?'teja':'tejaClara',g);
  }
 }
 // El alero entra en los muros (y = 9,45, bajo su coronación de 9,5) y el borde del patio apoya en la viga de la galería.
 const ALERO=9.45,PATIO=9.3,CUMBRE=11.05;
 const v=historico?.05:.55; // el alero colonial vuela sobre las dos calles; con pretil, no
 // El anillo alrededor del patio, del costado al ala del oeste; cada cumbrera va por el medio de su crujía.
 const alero=[[x0-v,z0],[XA,z0],[XA,z1+v],[x0-v,z1+v]],hueco=[[P.x0,P.z0],[P.x1,P.z0],[P.x1,P.z1],[P.x0,P.z1]];
 const zc=(z1+ZC)/2,cumbre=[[(x0+P.x0)/2,(z0+P.z0)/2],[(XA+P.x1)/2,(z0+P.z0)/2],[(XA+P.x1)/2,zc],[(x0+P.x0)/2,zc]];
 const en=(p,y)=>[p[0],y,p[1]];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  // el faldón del ala del oeste empieza donde la corta la crujía del frente (la limahoya)
  if(i===1)faldon(en(alero[1],ALERO),en([XA,ZC],ALERO),en(cumbre[2],CUMBRE),en(cumbre[1],CUMBRE));
  else faldon(en(alero[i],ALERO),en(alero[j],ALERO),en(cumbre[j],CUMBRE),en(cumbre[i],CUMBRE));
  faldon(en(cumbre[i],CUMBRE),en(cumbre[j],CUMBRE),en(hueco[j],PATIO),en(hueco[i],PATIO));
  barra(en(cumbre[i],CUMBRE+.05),en(cumbre[j],CUMBRE+.05),.14,'tejaClara',cubiertas);
 }
 /** La crujía del frente a dos aguas, de xa a xb; por atrás entra en la limahoya del ala si empieza en ella. */
 function crujia(xa,xb,g,limahoya=false){
  const xc=limahoya?cumbre[2][0]:xa;
  faldon(en([xb,z1+v],ALERO),en([xa,z1+v],ALERO),en([xc,zc],CUMBRE),en([xb,zc],CUMBRE),g);
  faldon(en([xa,ZC],ALERO),en([xb,ZC],ALERO),en([xb,zc],CUMBRE),en([xc,zc],CUMBRE),g);
  barra(en([xc,zc],CUMBRE+.05),en([xb,zc],CUMBRE+.05),.14,'tejaClara',g);
 }
 /** El hastial que cierra la crujía contra la medianera. */
 function hastial(x,g){
  const s=new THREE.Shape();s.moveTo(-(z1-.1),ALERO-.1);s.lineTo(-ZC,ALERO-.1);s.lineTo(-zc,CUMBRE);s.closePath();
  extruir(s,.3,'muro',x-.3,0,0,g).rotation.y=Math.PI/2;
 }
 crujia(XA,x1,cubiertas,true);hastial(x1,cubiertas);
 if(ampliado){
  fachada(grupo(x1+T/2,z1-G,0,'Frente sin vanos',ampliacion),T,[],false,T);
  muro(x1+.25,ZC+.25,x1+T-.25,ZC+.25,ampliacion);muro(x1+T-.25,ZC+.25,x1+T-.25,z1-.35,ampliacion);
  crujia(x1,x1+T,ampliacion);hastial(x1+T,ampliacion);
 }
 edificio.updateMatrixWorld(true);
 const muros=[];
 edificio.traverse(o=>{if(o.isMesh&&o.material===mats.muro&&!dentro(o,envolvente)&&!dentro(o,cubiertas)&&!dentro(o,ampliacion))muros.push(o);});
 for(const m of muros)envolvente.attach(m);
 return {edificio,cubiertas,envolvente,ampliacion,etapa};
}

function dentro(objeto,grupo){for(let p=objeto;p;p=p.parent)if(p===grupo)return true;return false;}
