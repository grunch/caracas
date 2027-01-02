import {BufferGeometry,Color,Float32BufferAttribute,InstancedBufferAttribute,InstancedMesh,
  MeshLambertMaterial,TubeGeometry,CatmullRomCurve3,Vector3} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {puestos} from '../hitos/datos/plaza-bolivar.js'
import {MAT} from '../hitos/lienzo.js'
import {sombraDelPaseo} from './figuras.js'

export const puestosPiloto=puestos.filter(p=>p.row===0 && (p.col===-1 || p.col===-2))
const madera=0x815334, fibra=0xb68a53, hilo=0xd1b589

export function pieza([mm,indices]){
  const g=new BufferGeometry(),uv=[]
  for(let i=0;i<mm.length;i+=3)uv.push(.5+mm[i]/4600,.5+mm[i+2]/3460)
  g.setAttribute('position',new Float32BufferAttribute(mm.map(x=>x*.001),3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// En la madera del taller, u mide el ancho y v el largo en metros, antes
// de girar la pieza en el puesto. Desplazar u en 8 distingue los UV locales
// de los UV de caja (0 a 1) que ya traen los edificios de los datos publicados.
export function maderaLocal(molde,x=1,y=1,z=1){
  const g=pieza(molde).scale(x,y,z)
  g.computeBoundingBox()
  const tam=g.boundingBox.getSize(new Vector3())
  const vertical=tam.y>tam.x
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const ancho=vertical?p.getX(i):p.getY(i)
    uv.setXY(i,8+ancho+p.getZ(i),vertical?p.getY(i):p.getX(i))
  }
  return g
}

function cordon(p,puntos,radio,color,anillo=false){
  const curva=new CatmullRomCurve3(puntos.map(a=>new Vector3(...a)),anillo)
  p.geo(new TubeGeometry(curva,puntos.length-Number(!anillo),radio,4,anillo),{color})
}
const vuelta=(y,r,n=24,f=0)=>Array.from({length:n},(_,i)=>{
  const t=i*Math.PI*2/n
  return [r*Math.cos(t),y+.005*Math.sin(8*t+f),r*Math.sin(t)]
})

function canasto(p,m,fino,k){
  p.geo(pieza(m.canasto),{color:fibra,mat:MAT.MIMBRE})
  cordon(p,vuelta(.23,.33),.016,hilo,true)
  if(fino){
    for(let j=1;j<=5;j++)cordon(p,vuelta(.044+j*.034,.247+.017*j,32,j*Math.PI),.009,j%2?fibra:hilo,true)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      cordon(p,[[.236,.024],[.294,.108],[.332,.216]].map(([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)]),.009,0x94633a)
    }
  }
  const paleta=[[0xce5429,0xab3921,0xef8646],[0xebaf38,0xd59827,0xf3ca5b],[0x769238,0x87992e,0x648342]][k]
  for(const [n,r,y] of [[8,.212,.221],[4,.108,.314],[1,0,.399]]){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+k+y*11
      const fruto=pieza(m.fruto).scale(.97+.09*Math.cos(a),k===1?1.16:.96,1)
      p.en(Math.cos(a)*r,y+.011*Math.sin(3*a),r*Math.sin(a),a).geo(fruto,{color:paleta[(n+i)%3]})
    }
  }
}

// Los apoyos y las huellas de los puestos los sigue definiendo plaza-bolivar-modelo.
export function armarPuesto(p,{modelos:m,fino},i){
  const altura=2.64-.12*i
  cordon(p,[[-2,altura+.443,0],[0,altura+.355,0],[2,altura+.443,0]],.034,madera)
  const techo=pieza(m['lona'+i+(fino?'':'m')])
  const puntos=techo.attributes.position, ancho=fino?57:25
  const vertice=k=>new Vector3().fromBufferAttribute(puntos,k).toArray()
  for(const j of [0,puntos.count-ancho]){
    cordon(p,Array.from({length:ancho},(_,k)=>vertice(j+k)),.014,i?0x73544a:0xa18158)
  }
  for(const j of [0,ancho-1,...(fino?[14,28,42]:[])]){
    cordon(p,Array.from({length:puntos.count/ancho},(_,k)=>vertice(k*ancho+j)),.009,hilo)
  }
  p.geo(techo,{color:i?0xe1c59b:0xfae9c4,mat:MAT.TOLDO})
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const poste=p.en(2*s,0,1.5*t)
      poste.geo(maderaLocal(m.poste,1,(altura+.018)/2.7,1),{color:s===t?madera:0x684126,mat:MAT.MADERA})
      for(const y of [.058,altura-.11,altura-.076,altura-.042])
        cordon(poste,vuelta(y,.068,12),.018,y<1?0x4b3829:hilo,true)
      cordon(poste,[[0,altura-.09,0],[-.012*s,altura-.06,-.24*t],[0,altura+.443,-1.5*t]],.032,madera)
      p.en(1.452*s,0,.506*t).geo(maderaLocal(m.traviesa).translate(0,.37,0),{color:madera,mat:MAT.MADERA})
      p.en(.87*s,.726,.52*t).geo(maderaLocal(m.tablón,1,1.55,.29),{color:0x553324,mat:MAT.MADERA})
    }
    for(let j=0;j<4;j++)
      p.en(.873*s,.826,(j-1.5)*.326).geo(maderaLocal(m.tablón),{color:[0x99603d,0x855838,0x946444,0x815339][(j+i)%4],mat:MAT.MADERA})
  }
  for(const j of [-1,0,1])canasto(p.en(j*1.05,.865,.11*Math.sin(4*j+i),j*.25),m,fino,(j+4+i)%3)
  const caja=p.en(1.27,0,.98,i?-.13:.026)
  for(const s of [-1,1])for(let k=0;k<4;k++){
    const y=.05+k*.104
    caja.en(0,y,s*.255).geo(maderaLocal(m.cajón),{color:k%2?madera:0x9e6c42,mat:MAT.MADERA})
    caja.en(s*.326,y,0,Math.PI/2).geo(maderaLocal(m.cajón,.71,1,1),{color:madera,mat:MAT.MADERA})
    if(k===0)for(const t of [-1,1])
      caja.en(.28*s,.21,.22*t).geo(maderaLocal(m.traviesa,.52,.59,.52),{color:0x633b22,mat:MAT.MADERA})
  }
}

// Se conserva la ruta y la misma matriz que usaba la mula sencilla.
// Los dos pares diagonales avanzan en oposición y el testuz sigue el gesto.
export function recuas(grupo,U,m,fino){
  const partes=[]
  const piel=0x836350, oscuro=0x392b25, cuero=0x5c3421
  function agregar(g,tono,zona=0){
    const n=g.attributes.position.count, c=new Color(tono), colores=[]
    for(let i=0;i<n;i++)colores.push(c.r,c.g,c.b)
    g.setAttribute('color',new Float32BufferAttribute(colores,3))
    g.setAttribute('articulacion',new Float32BufferAttribute(new Float32Array(n).fill(zona),1))
    partes.push(g)
  }
  function tira(puntos,r,color,a=0){
    agregar(new TubeGeometry(new CatmullRomCurve3(puntos.map(p=>new Vector3(...p))),8,r,5),color,a)
  }
  agregar(pieza(m.cuerpo),piel)
  agregar(pieza(m.cuello),piel,3)
  agregar(pieza(m.testa),piel,3)
  agregar(pieza(m.cola),oscuro)
  tira([[0,1.49,.21],[0,1.65,.425],[0,1.966,.688],[0,2.013,.9]],.063,oscuro,3)
  agregar(pieza(m.fruto).scale(1.69,1.42,1.76).translate(0,1.546,1.247),0xbaa38d,3)
  for(const s of [-1,1]){
    agregar(pieza(m.oreja).rotateZ(-.23*s).translate(.076*s,1.963,.902),piel,3)
    agregar(pieza(m.fruto).scale(.36,.44,.4).translate(.137*s,1.855,1.043),0x15120f,3)
    agregar(pieza(m.fruto).scale(.27,.33,.26).translate(.092*s,1.567,1.342),oscuro,3)
    agregar(pieza(m.alforja).translate(s*.362,0,-.108),0x946340)
    for(const t of [-1,1]){
      const x=s*.187,z=t*.554,a=s*(t>0?1:2)
      agregar(pieza(m[t>0?'mano':'pata']).translate(x,0,z),piel,a)
      agregar(pieza(m.casco).translate(x,0,z),oscuro,a)
      const v=-.108+t*.207
      tira([[0,1.514,v],[.294*s,1.404,v],[.521*s,1.277,v],[.493*s,.95,v],[.35*s,.854,v]],.028,0xc9ae7d)
    }
    tira([[0,1.923,.811],[s*.167,1.818,.987],[s*.134,1.644,1.152],[0,1.691,1.307]],.022,cuero,3)
    if(fino){
      tira([[s*.134,1.644,1.152],[s*.246,1.382,.74],[s*.22,1.489,.24]],.012,cuero,3)
      tira([[.036*s,1.482,.12],[s*.284,1.36,.199],[s*.335,1.21,.245],[s*.28,.91,.199],[0,.76,.197]],.037,cuero)
    }
  }
  const g=mergeGeometries(partes), material=new MeshLambertMaterial({vertexColors:true})
  const paso=new InstancedBufferAttribute(new Float32Array(6),2)
  g.setAttribute('compas',paso)
  material.onBeforeCompile=shader=>{
    sombraDelPaseo(shader,U)
    shader.vertexShader='attribute vec2 compas; attribute float articulacion;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`$&
        if(articulacion==3.) transformed.y+=compas.y*smoothstep(1.25,1.82,position.y);
        else if(articulacion!=0.) transformed.z+=.22*compas.x*sign(articulacion)*
          (abs(articulacion)==2.?-1.:1.)*(1.-smoothstep(.04,1.11,position.y));`)
  }
  const mesh=new InstancedMesh(g,material,3)
  mesh.name='Mulas de carga'
  mesh.userData.detalleZona={}
  mesh.visible=mesh.frustumCulled=false
  grupo.add(mesh)
  return {
    iniciar(){mesh.count=0},
    actor(matriz,z,y){
      if(mesh.count>=3)return false
      mesh.setMatrixAt(mesh.count,matriz)
      paso.setXY(mesh.count++,z,y)
      return true
    },
    terminar(){
      mesh.visible=mesh.count>0
      if(mesh.visible)paso.needsUpdate=mesh.instanceMatrix.needsUpdate=true
    },
    liberar(){grupo.remove(mesh);mesh.dispose();material.dispose();g.dispose()},
  }
}

export function crearTaller(U,pedirCuadro,cargar=()=>import('./modelos/mercado.js')){
  let solicitud,modelos,actual
  function retirar(){
    solicitud=modelos=actual=null
    U.uPuestos.value=0
    U.recuas?.liberar()
    U.recuas=null
  }
  return {
    actualizar(ojo,e){
      const d=Math.hypot(ojo.x+11,Math.max(0,Math.abs(ojo.y)-5),ojo.z+4)
      if(e!==2 || U.uDetalleZona.value<1.5 || d>(actual?46:40)){
        retirar()
        return null
      }
      if(!solicitud){
        const token=solicitud={}
        cargar().then(m=>{
          if(token!==solicitud)return
          modelos=m.modelos
          pedirCuadro(3)
        }).catch(error=>console.warn('Se conserva el mercado sencillo',error))
      }
      if(!modelos)return null
      const fino=d<(actual?.fino?21:18)
      if(actual?.fino!==fino) actual={modelos,fino}
      return actual
    },
    liberar:retirar,
  }
}
