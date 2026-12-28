import { epocaAqui } from '../epocas.js'
import {
  Frustum, Matrix4, Sphere, BufferGeometry, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedMesh, ShaderMaterial, Vector3,
} from 'three'

// Un penacho es una lámina con máscara de hojas. Las ramas son conos truncados.
// Se conserva el tronco original. El giro, la vida y el apoyo los da el shader del árbol.
export function ramaje() {
  const p=[], t=[], parte=[], indices=[]
  function punto(x,y,z,u,v,k) { p.push(x,y,z); t.push(u,v); parte.push(k) }
  function quad(a,b,c,d) { indices.push(a,b,c,b,d,c) }
  function penacho(a,r,h,w,alto,tipo) {
    const i=parte.length, x=Math.cos(a), z=Math.sin(a)
    for(const v of [0,1]) for(const u of [-1,1]) {
      const d=r+.12*v, ladeo=.22*Math.sin(7*a)
      punto(d*x-u*w*z,h+v*alto*(1+.19*Math.sin(4*a)+u*ladeo),d*z+u*w*x,(u+1)/2,v,tipo)
    }
    quad(i,i+1,i+2,i+3)
  }
  for(let j=0;j<9;j++) {
    const a=j*2.4, x=Math.cos(a), z=Math.sin(a)
    const i=parte.length, h=.38+.065*j
    if(j<5) {
      for(let k=0;k<=4;k++) {
        const c=Math.cos(k*Math.PI/2), s=Math.sin(k*Math.PI/2)
        punto(.049*c,h,.049*s,0,0,1)
        punto(.64*x+.018*c,h+.84,.64*z+.018*s,0,0,1)
        if(k) quad(i+2*k-2,i+2*k-1,i+2*k,i+2*k+1)
      }
      penacho(a,.24,.015,.28,.36,3)
    }
    penacho(a,.74,1.03+.18*(j%3),.4,.84,2)
    penacho(a+.36,.53,1.81+.12*(j%3),.42,.69,2)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('uv',new Float32BufferAttribute(t,2))
  g.setAttribute('aParte',new Float32BufferAttribute(parte,1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const cabecera='varying vec2 vHoja;\n'
const forma=/* glsl */ `
  vHoja=uv;
  float edad=azar(s*3.1);
  float mata=step(2.5,aParte);
  if(mata>.5 && azar(s*1.8)>.33+.49*aArbol.w) p=vec3(0.);
  p.y*=mix(.9+.25*edad,.66+edad*.48,mata);
  p.xz*=.86+.14*azar(s*2.7);
  p.x+=.055*sin(s)*min(1.,p.y);
`
const mascara=/* glsl */ `
  if(vParte>1.5) {
    vec2 uvHoja=vHoja*2.-1.;
    float brote=floor((uvHoja.y+1.)*4.);
    float par=fract(uvHoja.y*4.-abs(uvHoja.x)*.65)-.5;
    float ancho=(.48+.12*sin(brote+vSemilla))*(1.-.53*uvHoja.y*uvHoja.y);
    vec2 lamina=vec2((abs(uvHoja.x)-ancho)/ancho,par*2.);
    if(dot(lamina,lamina)>.97 && abs(uvHoja.x)>.033) discard;
    enColor=verde*(1.05+.29*sin(brote+vSemilla)+.1*uvHoja.y);
  }
`
function materialDeRamaje({uniforms,vertexShader,fragmentShader}) {
  return new ShaderMaterial({
    uniforms,side:DoubleSide,
    vertexShader:cabecera+vertexShader.replace('float giro',forma+'float giro'),
    fragmentShader:cabecera+fragmentShader.replace(/float tono\s*=\s*vParte\s*>\s*0\.5/, 'float tono = vParte==1.')
      .replace('gl_FragColor',mascara+'gl_FragColor'),
  })
}

export function ampliarBosque(grupo,liviano,acabado) {
  const limite=liviano?32:144, geo=ramaje()
  const vidas=new InstancedBufferAttribute(new Float32Array(limite*4),4)
  geo.setAttribute('aArbol',vidas)
  const m=new InstancedMesh(geo,materialDeRamaje(grupo.material),limite)
  // La máscara de las hojas reemplaza enColor. Decorar cada programa una
  // vez después de componer el ramaje para que no se pierda el relieve.
  acabado?.(grupo.material)
  acabado?.(m.material)
  m.name='ramaje'
  m.visible=m.frustumCulled=false
  grupo.add(m)
  const actualizar=grupo.actualizar, ojo=new Vector3()
  const vista=new Frustum(), matriz=new Matrix4(), esfera=new Sphere()
  grupo.actualizar=op=>{
    const cuenta=actualizar(op)
    m.visible=false
    if(op.color!==1) return cuenta
    ojo.setFromMatrixPosition(op.camara.matrixWorld)
    vista.setFromProjectionMatrix(matriz.multiplyMatrices(op.camara.projectionMatrix,op.camara.matrixWorldInverse))
    const focal=op.altoPx/(2*Math.tan(op.camara.fov*Math.PI/360))
    const alcance=liviano?40:96, candidatos=[]
    const U=grupo.material.uniforms
    const ola=U.uEpocaA && {de:U.uEpocaDe.value,a:U.uEpocaA.value,ola:U.uOlaEpoca.value,ancho:U.uAnchoOla.value}
    for(const {cerca,caja:b} of grupo.userData.grupos) {
      if(!cerca.visible || ojo.x<b.x0-alcance || ojo.x>b.x1+alcance ||
        ojo.z<b.z0-alcance || ojo.z>b.z1+alcance) continue
      const a=cerca.instanceMatrix.array
      for(let i=0;i<cerca.count;i++) {
        const j=i*16, x=a[j+12], z=a[j+14], r=a[j]
        const d2=(x-ojo.x)**2+(z-ojo.z)**2
        if(d2>alcance**2) continue
        esfera.center.set(x,(op.alturaEn?.(x,z)??0)+1.5*r,z)
        esfera.radius=2*r
        if(!vista.intersectsSphere(esfera)) continue
        // El mapa de 1946 acorta la vida de ejemplares individuales. Conservar
        // los que aún tienen volumen durante el fundido de vivoEn del shader.
        if(ola) {
          const vida=cerca.geometry.attributes.aArbol
          const e=ola.de===ola.a?ola.a:epocaAqui(ola,Math.hypot(x,z))
          const fin=vida.getY(i)
          if(e<=vida.getX(i)-.5 || (fin && e>=fin)) continue
        }
        const d=ojo.distanceTo(esfera.center)
        if(d<alcance && r*focal>d*(liviano?26:14)) candidatos.push({cerca,i,d})
      }
    }
    candidatos.sort((a,b)=>a.d-b.d)
    m.count=Math.min(limite,candidatos.length)
    for(let k=0;k<m.count;k++) {
      const {cerca,i}=candidatos[k]
      m.instanceMatrix.copyAt(k,cerca.instanceMatrix,i)
      vidas.copyAt(k,cerca.geometry.attributes.aArbol,i)
    }
    if(m.count) m.visible=m.instanceMatrix.needsUpdate=vidas.needsUpdate=true
    return cuenta
  }
}

export function paisaje(material) {
  const anterior=material.onBeforeCompile, clave=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>clave+':paisaje'
  material.onBeforeCompile=function(s,r) {
    anterior.call(this,s,r)
    s.fragmentShader=s.fragmentShader.replace(/c\s*=\s*mix\(c,\s*PLAYA/,/* glsl */ `
      float estrato=smoothstep(250.,1060.,altura);
      float seco=(manchas-.5)*(1.-galeria);
      c*=1.+.24*seco*(1.-s.g);
      c=mix(c,c*vec3(.7,.94,1.12)+vec3(.021,.04,.059),estrato*.72);
      c=mix(c,MONTE,.14*cerro*copas);
      c=mix(c,PLAYA`)
  }
  material.needsUpdate=true
}
