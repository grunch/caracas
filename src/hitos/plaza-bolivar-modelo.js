import { bancoPlaza, bancos, jardineras, puestos } from './datos/plaza-bolivar.js'
import * as T from 'three';
// Adaptación del estudio grunch/miraflores@1308326; el lienzo fusiona las mallas.
import {comoTejado} from './uv-teja.js';
import {etapaPlaza} from './plaza-bolivar-datos.js';
export {ANIOS_PLAZA,FUENTES_PLAZA} from './plaza-bolivar-datos.js';

/** Metros nominales. Centro (0,0,0), +X este, +Z sur; piso y=0.
 * Grupos estables para materiales, relieve, colisiones y desmontaje independientes.
 */
export function crearPlazaBolivar({anio=1889,nivelDetalle='estudio'}={}) {
  if(!['estudio','ciudad'].includes(nivelDetalle))throw new RangeError('Nivel de detalle inválido');
  const etapa=etapaPlaza(anio), ciudad=nivelDetalle==='ciudad';
  const plaza=new T.Group();plaza.name=`Plaza Bolívar ${anio}`;
  const capas={};for(const n of ['suelo','arquitectura','cubiertas','mercado','monumento','jardines','arbolado','mobiliario']){capas[n]=new T.Group();capas[n].name=n;plaza.add(capas[n]);}
  const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:metalness?.55:.92,metalness});
  const m={piedra:mat('#b7aa91'),cal:mat('#e6d9ba'),teja:mat('#995a40'),tierra:mat('#ba9e75'),piso:mat('#d4c6a5'),oscuro:mat('#aaa18d'),hierro:mat('#253e38',.65),bronce:mat('#41584b',.75),granito:mat('#5e6260'),madera:mat('#69503a'),lona:mat('#f1e2be'),lonaVerde:mat('#4eab99'),lonaTeja:mat('#d46e3c'),ocre:mat('#ba8759'),verde:mat('#627448'),hoja:mat('#3e6247'),clara:mat('#587952'),agua:mat('#618d89',.3),fruta:mat('#ba753b')};
  // Identidad de la superficie independiente del pigmento. El jardín tiene su propia paleta.
  if(etapa.mercado) {
    for(const nombre of ['tierra','madera','piedra','cal']) m[nombre].userData.superficie=nombre;
    for(const lona of [m.lona,m.lonaVerde,m.lonaTeja]) lona.userData.superficie='lona';
  } else {
    // El tronco y el banco comparten pigmento, igual que las lámparas y la cal.
    // Separar la ficha en el origen sin cambiar el tono de la maqueta.
    m.liston=m.madera.clone();
    m.cristal=m.cal.clone();
    for(const nombre of ['liston','hierro','bronce','cristal']) m[nombre].userData.superficie=nombre;
    for(const pieza of [m.piedra,m.granito]) pieza.userData.superficie='base';
    for(const pieza of [m.piso,m.oscuro]) pieza.userData.superficie='losa';
  }
  m.verde.userData.superficie='cesped';
  function mesh(g,geo,material,x=0,y=0,z=0){const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
  const box=(g,x,y,z,w,h,d,ma)=>mesh(g,new T.BoxGeometry(w,h,d),ma,x,y,z);
  const ell=(g,x,y,z,rx,ry,rz,ma)=>{const o=mesh(g,new T.SphereGeometry(1,ciudad?6:14,ciudad?4:10),ma,x,y,z);o.scale.set(rx,ry,rz);return o;};
  const cyl=(g,x,y,z,r,h,ma,rt=r)=>mesh(g,new T.CylinderGeometry(rt,r,h,ciudad?6:16),ma,x,y,z);
  function remate(...args){
    const pieza=cyl(...args);
    pieza.userData.detalleZona=true;
    return pieza;
  }
  function rod(g,a,b,r,ma){const A=new T.Vector3(...a),B=new T.Vector3(...b),o=cyl(g,0,0,0,r,A.distanceTo(B),ma);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...b).sub(new T.Vector3(...a)).normalize());return o;}
  function path(g,pts,r,ma){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),ciudad?12:24,r,6,false),ma);}
  function slab(g,points,y,depth,ma){const s=new T.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();const o=mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),ma,0,y,0);o.rotation.x=-Math.PI/2;return o;}
  box(capas.suelo,0,-.35,0,86,.7,82,etapa.mercado?m.tierra:m.piso);
  // Borde perimetral; no impone una pendiente a la ciudad.
  for(const z of [-40.5,40.5])box(capas.suelo,0,-.02,z,86,.12,1,m.piedra);
  for(const x of [-42.5,42.5])box(capas.suelo,x,-.02,0,1,.12,80,m.piedra);
  function arch(g,cx,base,cz,w,h,depth){
    const r=w/2, spring=h-r,s=new T.Shape();s.moveTo(-r-.32,0);s.lineTo(-r-.32,h+.4);s.lineTo(r+.32,h+.4);s.lineTo(r+.32,0);s.lineTo(r,0);s.lineTo(r,spring);s.absarc(0,spring,r,0,Math.PI,false);s.lineTo(-r,0);s.closePath();
    mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:ciudad?6:16}),m.cal,cx,base,cz-depth/2);
    box(g,cx,base+h+.5,cz,w+.9,.2,depth+.3,m.piedra);
  }
  if(etapa.mercado){
    for(let side=0;side<4;side++){
      const g=new T.Group();g.rotation.y=side*Math.PI/2;capas.arquitectura.add(g);
      const roof=new T.Group();roof.rotation.y=g.rotation.y;capas.cubiertas.add(roof);
      const half=side%2?41:43,edge=side%2?38.4:36.4;
      for(const sign of [-1,1])for(let k=0;k<6;k++){
        // La trasera ciega ocupa toda la crujía: con 4,6 m quedaban rendijas de 0,9 y 0,57 m entre muros.
        const paso=(half-10)/6,x=sign*(8+k*paso);arch(g,x,0,edge,3.7,3.8,.65);
        box(g,x,2.3,edge+3.2,paso,4.6,.45,m.cal);
      }
      // Portal mayor y frontón triangular, hueco real de paso.
      arch(g,0,0,edge,6,5.6,.95);
      const tri=new T.Shape();tri.moveTo(-4,0);tri.lineTo(4,0);tri.lineTo(0,2.1);tri.closePath();mesh(g,new T.ExtrudeGeometry(tri,{depth:.65,bevelEnabled:false}),m.cal,0,6.05,edge-.32);
      for(const x of [-3.6,3.6]){cyl(g,x,6.5,edge,.15,.7,m.piedra);ell(g,x,6.95,edge,.23,.28,.23,m.piedra);}
      for(const sign of [-1,1]){const w=half-5;comoTejado(box(roof,sign*(half+5)/2,4.55,edge+1.7,w,.24,4.7,m.teja));box(g,sign*(half+5)/2,4.3,edge,w,.25,.9,m.piedra);}
    }
    for(const {row,col,x,z} of puestos){
      const y=2.4+(row+col+9)%3*.12;
      for(const dx of [-2,2])for(const dz of [-1.5,1.5])rod(capas.mercado,[x+dx,0,z+dz],[x+dx,y,z+dz],.055,m.madera);
      // Mantener las lonas claras y el valor de gris de las oscuras en el grabado.
      const lona=(row+col)%3?m.lona:(row%2?m.lonaVerde:m.lonaTeja);
      for(const sign of [-1,1]){const o=box(capas.mercado,x,y+.22,z+sign*.82,4.6,.055,1.8,lona);o.rotation.x=sign*.25;}
      box(capas.mercado,x,.8,z,3.5,.13,1.3,m.madera);
      if(!ciudad)for(let k=0;k<4;k++){cyl(capas.mercado,x-1.3+k*.8,.99,z,.29,.3,m.ocre);ell(capas.mercado,x-1.3+k*.8,1.2,z,.25,.14,.25,m.fruta);}
    }
  }else{
    if(etapa.damero){for(let x=-41;x<42;x+=2)for(let z=-39;z<40;z+=2)if((Math.round((x+41)/2)+Math.round((z+39)/2))%2===0)mesh(capas.suelo,new T.PlaneGeometry(1.98,1.98),m.oscuro,x,.018,z).rotation.x=-Math.PI/2;}
    // Ocho parterres: ejes cardinales y diagonales libres, centro despejado.
    for(const sx of [-1,1])for(const sz of [-1,1]){
      for(const pts of jardineras.poligonos.filter(([[x,z]])=>x*sx>0&&z*sz>0)){
        slab(capas.jardines,pts,.06,.15,m.verde);
        for(let i=0;i<3;i++){const a=pts[i],b=pts[(i+1)%3];rod(capas.jardines,[a[0],.23,a[1]],[b[0],.23,b[1]],.16,m.piedra);}
      }
      for(const [a,b] of [[11,26],[23,32],[29,12],[33,23]]){
        const x=sx*a,z=sz*b,r=etapa.copa;rod(capas.arbolado,[x,0,z],[x+.25,6,z],.22,m.madera);
        for(let k=0;k<5;k++){const t=k*2.4;rod(capas.arbolado,[x,3.5,z],[x+Math.cos(t)*r*.6,6,z+Math.sin(t)*r*.6],.09,m.madera);ell(capas.arbolado,x+Math.cos(t)*r*.5,6.5+(k%2)*.7,z+Math.sin(t)*r*.5,r*.8,r*.68,r*.8,k%2?m.hoja:m.clara);}
      }
      // Fuentes esquineras: forma tipológica, no réplica escultórica de catálogo.
      const x=sx*30,z=sz*32;
      cyl(capas.mobiliario,x,.3,z,2.2,.5,m.piedra);cyl(capas.mobiliario,x,.57,z,1.95,.05,m.agua);
      cyl(capas.mobiliario,x,1.2,z,.35,1.6,m.hierro,.2);cyl(capas.mobiliario,x,2,z,1.2,.18,m.hierro,.9);
      cyl(capas.mobiliario,x,2.5,z,.16,.9,m.hierro);ell(capas.mobiliario,x,3.1,z,.23,.43,.23,m.bronce);ell(capas.mobiliario,x,3.65,z,.19,.22,.19,m.bronce);
    }
    // Verja interrumpida en ejes y esquinas; módulos fusionados por material.
    for(let side=0;side<4;side++){
      const g=new T.Group();g.rotation.y=side*Math.PI/2;capas.mobiliario.add(g);const edge=side%2?42:40,half=side%2?40:42;
      for(const sign of [-1,1]){
        const lo=5,hi=half-6;box(g,sign*(lo+hi)/2,.24,edge,hi-lo,.45,.5,m.piedra);
        // Remate sencillo de los dos extremos. Las barras horizontales
        // entran en el poste sin cerrar los accesos del eje ni la esquina.
        for(const fin of [lo,hi]){
          const p=remate(g,sign*fin,1.07,edge,.078,1.32,m.hierro,.067);
          p.name='pilar de verja';
          remate(g,sign*fin,1.755,edge,.09,.07,m.hierro,.058);
        }
        for(const y of [.65,1.55])rod(g,[sign*lo,y,edge],[sign*hi,y,edge],.045,m.hierro);
        // El primer barrote queda dentro del pilar y sigue ahí al retirarlo en Bajo.
        for(let x=lo;x<=hi;x+=.8){rod(g,[sign*x,.42,edge],[sign*x,1.72,edge],.035,m.hierro);if(!ciudad)ell(g,sign*x,1.76,edge,.065,.12,.065,m.hierro);}
      }
    }
    for(const x of [-8,8])for(const z of [-8,8,37,-37])farol(x,z);
    for(const [indice,{x,z,giro}] of bancos.entries()){
      const g=new T.Group();g.position.set(x,0,z);g.rotation.y=giro;capas.mobiliario.add(g);
      const {largo,alto,espesor,separacion,fondoTabla,soporte,respaldo,fondoRespaldo}=bancoPlaza;
      function tabla(k,y,z,h,d) {
        const o=box(g,0,y,z,largo,h,d,m.liston);
        // Un metro libre entre tramos de tres identifica las 40 tablas.
        // La veta sigue el largo local aunque el banco gire con la jardinera.
        const {uv,position,normal}=o.geometry.attributes;
        for(let i=0;i<position.count;i++){
          const v=Math.abs(normal.getY(i))>.5?position.getZ(i):position.getY(i);
          // En las dos testas, desplazar un metro la segunda coordenada.
          // Cada cara tiene sus propios vértices y la marca no se interpola.
          const testa=Math.abs(normal.getX(i))>.5;
          uv.setXY(i,(indice*5+k)*4+largo/2+position.getX(i),v+Number(testa));
        }
      }
      for(let k=0;k<4;k++)tabla(k,alto-espesor/2,k*separacion,espesor,fondoTabla);
      for(const dx of [-soporte,soporte]){
        rod(g,[dx,0,0],[dx,alto-.015,0],.055,m.hierro);
        rod(g,[dx,0,.38],[dx,alto-.015,.38],.055,m.hierro);
        rod(g,[dx,alto-espesor,0],[dx,alto-espesor,.4],.034,m.hierro);
        // El hierro se embute desde abajo. Prolongarlo hasta la parte alta
        // atravesaba en diagonal la cara delantera y dejaba una punta vista.
        rod(g,[dx,alto-.02,.4],[dx,respaldo-.13,fondoRespaldo+.015],.036,m.hierro);
      }
      tabla(4,respaldo,fondoRespaldo,.32,.1);
    }
    monumento();
  }
  function farol(x,z){const g=capas.mobiliario;cyl(g,x,.3,z,.48,.6,m.piedra);cyl(g,x,2.2,z,.12,3.6,m.hierro,.08);
    // La copa de la luz central arranca en 4,175 m. El fuste original
    // acaba en 4 m. El collar no duplica el aro de la capa de detalle.
    remate(g,x,4.08,z,.086,.22,m.hierro,.16).name='cuello de farol';
    remate(g,x,.665,z,.225,.14,m.hierro,.14);
    remate(g,x,.565,z,.52,.105,m.piedra,.47);
    for(const sign of [-1,1])path(g,[[x,2.6,z],[x+sign*.7,2.8,z],[x+sign*1.05,3.6,z]],.065,m.hierro);
    for(const dx of [-1.05,0,1.05]){const y=dx===0?4.5:3.8;cyl(g,x+dx,y,z,.22,.65,m.cristal,.32);cyl(g,x+dx,y+.4,z,.37,.18,m.hierro,.08);for(const s of [-1,1])rod(g,[x+dx+s*.21,y-.32,z],[x+dx+s*.31,y+.32,z],.028,m.hierro);}
  }
  function monumento(){const g=capas.monumento;
    for(let i=0;i<3;i++)box(g,0,.18+i*.28,0,7-i*.65,.3,8-i*.65,m.granito);
    box(g,0,1.15,0,4.7,.5,5.8,m.granito);box(g,0,3.1,0,3.8,3.4,4.8,m.granito);box(g,0,4.92,0,4.7,.35,5.7,m.granito);box(g,0,5.15,0,4.3,.15,5.3,m.granito);
    box(g,0,3.1,2.41,2.5,1.7,.055,m.bronce);
    // Anatomía estilizada del caballo encabritado, orientado al sur (+Z).
    ell(g,0,6.95,0,.67,1.02,1.45,m.bronce).rotation.x=.35;
    ell(g,0,8.05,1,.42,1,.6,m.bronce).rotation.x=.35;
    ell(g,0,8.9,1.5,.38,.48,.65,m.bronce);ell(g,0,8.7,2,.29,.27,.4,m.bronce);
    for(const x of [-.22,.22])ell(g,x,9.38,1.4,.1,.32,.15,m.bronce);
    for(const s of [-1,1]){path(g,[[s*.48,6.7,-.85],[s*.55,5.9,-1.25],[s*.5,5.3,-.65]],.14,m.bronce);path(g,[[s*.45,7.5,.8],[s*.52,7.5,1.65],[s*.5,7.05,1.95]],.13,m.bronce);ell(g,s*.5,5.33,-.55,.19,.13,.3,m.bronce);}
    path(g,[[0,7.1,-1.3],[.1,6.6,-1.85],[.4,5.5,-2]],.19,m.bronce);
    ell(g,0,8.45,-.2,.43,.72,.3,m.bronce);ell(g,0,9.43,-.1,.27,.34,.27,m.bronce);
    for(const s of [-1,1]){path(g,[[s*.25,8,-.2],[s*.74,7.5,.2],[s*.78,6.75,.1]],.15,m.bronce);path(g,[[s*.3,8.8,-.05],[s*.6,8.4,.45],[s*.25,8.4,.8]],.11,m.bronce);path(g,[[s*.25,8.4,.8],[s*.3,8.25,1.3],[s*.3,8.7,1.7]],.025,m.hierro);}
    ell(g,0,8.35,-.67,.55,.8,.18,m.bronce).rotation.x=-.3;
  }
  plaza.userData={anio,nivelDetalle,huella:{ancho:86,fondo:82},orientacion:'+X este / +Z sur',interpretativo:true};
  // Ciudad y estudio comparten silueta; se fusionan materiales por capa, sin perder control semántico.
  // No fusionar: el adaptador elige capas y el lienzo final las reúne en un draw call.
  return {plaza,capas,etapa,huella:{ancho:86,fondo:82}};
}
