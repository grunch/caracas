import {BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, Color,
  BoxGeometry, CylinderGeometry, SphereGeometry, TubeGeometry, CurvePath, LineCurve3,
  Vector3, Shape, ExtrudeGeometry, CircleGeometry, Quaternion} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PIEZAS,ESPECIALES} from './arco-federacion-malla.js';
export const ANIOS_ARCO = [1911,1936,1946];
const rad=n=>n*Math.PI/180;
function primitiva(tipo,a,k,ciudad){
 let g;
 if(tipo==='box')g=new BoxGeometry(...a);
 else if(tipo==='sphere')g=new SphereGeometry(a[0],ciudad?8:k.segs??32,ciudad?6:Math.max((k.segs??32)/2,12)).rotateX(Math.PI/2);
 else if(tipo==='cone')g=new CylinderGeometry(a[1],a[0],a[2],ciudad?12:k.segs??32).rotateX(Math.PI/2);
 else if(tipo==='cyl')g=new CylinderGeometry(a[0],a[0],a[1],ciudad?8:k.segs??32).rotateX(Math.PI/2);
 else if(tipo==='extrude2d'){
  const shape=new Shape();a[0].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  g=new ExtrudeGeometry(shape,{depth:a[2]-a[1],bevelEnabled:false,steps:1}).translate(0,0,a[1]);
 }else if(tipo==='tube'){
  const path=new CurvePath();for(let i=1;i<a[0].length;i++)path.add(new LineCurve3(new Vector3(...a[0][i-1]),new Vector3(...a[0][i])));
  const tubo=new TubeGeometry(path,(a[0].length-1)*(ciudad?1:4),k.r??.08,8,false);
  const tapas=[0,1].map(t=>{
   const direccion=path.getTangent(t).multiplyScalar(t?1:-1);
   const tapa=new CircleGeometry(k.r??.08,8);tapa.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,0,1),direccion));
   const punto=path.getPoint(t);tapa.translate(punto.x,punto.y,punto.z);return tapa;
  });
  g=mergeGeometries([tubo,...tapas]);tubo.dispose();tapas.forEach(t=>t.dispose());
 }else throw new Error(`Primitiva no soportada: ${tipo}`);
 const at=k.at??[0,0,0];g.translate(at[0],at[1],k.z0!==undefined?k.z0+(tipo==='box'?a[2]:a[1])/2:at[2]);return g;
}
export function crearArcoFederacion({anio=1936,nivelDetalle='estudio'}={}) {
 if(!['estudio','ciudad'].includes(nivelDetalle))throw new RangeError('Detalle no válido');
 if(!ANIOS_ARCO.includes(anio))throw new RangeError(`Época no representada: ${anio}`);
 const arco=new Group();arco.name='Arco de la Federación';
 const capas={estructura:new Group(),ornamento:new Group(),esculturas:new Group()};
 for(const [nombre,capa] of Object.entries(capas)){capa.name=nombre;arco.add(capa);}
 const materiales=new Map();
 function agregar(nombre,g,color){
  const key=color.join(',');if(!materiales.has(key))materiales.set(key,new MeshStandardMaterial({color:new Color(...color),roughness:.88,flatShading:true}));
  const mesh=new Mesh(g,materiales.get(key));mesh.name=nombre;mesh.castShadow=true;mesh.receiveShadow=true;
  const esculturas=/^(figura|cabeza|busto|ropaje|torso|brazo|pliegue|estandarte|bandera)/.test(nombre);
  const ornamento=/^(escudo|laurel|relieve|pluma|asta|inscripcion)/.test(nombre);
  capas[esculturas?'esculturas':ornamento?'ornamento':'estructura'].add(mesh);
 }
 for(const [nombre,ops] of PIEZAS){
  const [tipo,a,k]=ops[0];let g=primitiva(tipo,a,k,nivelDetalle==='ciudad'),color=new Color(.84,.79,.66).convertSRGBToLinear().toArray();
  for(const [op,a,k] of ops.slice(1)){
   if(op==='scale')g.scale(...a);
   else if(op==='move')g.translate(...a);
   else if(op==='rot'){g.rotateX(rad(a[0]));g.rotateY(rad(a[1]));g.rotateZ(rad(a[2]));}
   else if(op==='mat')color=new Color(...k.color).convertSRGBToLinear().toArray();
   else throw new Error(`Operación no soportada: ${op}`);
  }
  g.rotateX(-Math.PI/2);agregar(nombre,g,color);
 }
 for(const [nombre,[pos,indices,color]] of Object.entries(ESPECIALES)){
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();agregar(nombre,g,color);
 }
 arco.userData={anio,origen:'Receta Sculta 0.4.6',interpretativo:true};return {arco,capas};
}
