import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { epocaAqui } from '../epocas.js'
import {
  Frustum, Matrix4, Sphere, BufferGeometry, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedMesh, ShaderMaterial, Vector3, IcosahedronGeometry,
} from 'three'

// Un solo ramaje instanciado para los árboles que se distinguen de cerca.
// Las piezas comparten el giro y la deformación de la copa de src/arboles.js.
export function ramaje() {
  const posiciones = [], normales = [], partes = [], indices = []
  const base = new IcosahedronGeometry(1)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  const esfera = mergeVertices(base)
  function punto(x, y, z, nx, ny, nz, parte) {
    posiciones.push(x, y, z)
    const largo = Math.hypot(nx, ny, nz)
    normales.push(nx/largo, ny/largo, nz/largo)
    partes.push(parte)
  }

  // Dos tramos troncocónicos por brazo, el segundo llega a la masa lateral.
  function rama(a, r0, y0, grosor, r1, y1, punta) {
    const i = partes.length
    const x = Math.cos(a), z = Math.sin(a)
    for (let k = 0; k < 4; k++) {
      const u = Math.cos(k * Math.PI / 2), v = Math.sin(k * Math.PI / 2)
      const ny = -(x*u + z*v) * (r1-r0)/(y1-y0)
      punto(r0*x + grosor*u, y0, r0*z + grosor*v, u, ny, v, 1)
      punto(r1*x + punta*u, y1, r1*z + punta*v, u, ny, v, 1)
      const j = i + 2*k, l = i + (2*k+2)%8
      indices.push(j, j+1, l, l, j+1, l+1)
    }
  }

  // Hojas romboidales en distintas inclinaciones. El pliegue se sugiere
  // con las normales de los lados. No hay láminas transparentes ni recorte.
  function hoja(a, r, y, largo, subida, ancho, parte) {
    const i = partes.length, x = Math.cos(a), z = Math.sin(a)
    const d = r + .45*largo, h = y + .6*subida
    punto(r*x, y, r*z, x, -.3, z, parte)
    for (const b of [-1, 1]) {
      punto(d*x-b*z*ancho, h, d*z+b*x*ancho, x-b*z, .7, z+b*x, parte)
    }
    punto((r+largo)*x, y+subida, (r+largo)*z, x, 1.4, z, parte)
    indices.push(i, i+1, i+2, i+1, i+3, i+2)
  }

  function penacho(a, r, y, ancho, alto) {
    const x = r*Math.cos(a), z = r*Math.sin(a)
    const inicio = partes.length, p = esfera.attributes.position
    for (const k of esfera.index.array) indices.push(inicio + k)
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k), v = p.getY(k), w = p.getZ(k)
      punto(x+ancho*u, y+alto*v, z+ancho*w, u, v, w, 0)
    }
    for (let k = 0; k < 6; k++) {
      const fase = 5*a + 2.4*k
      hoja(a+.09*(k-2.5), r+.25*ancho, y+.39*alto*Math.cos(fase),
        ancho*(.70+.12*Math.cos(3*fase)), alto*(.12+.53*Math.sin(fase)), .066, 2)
    }
  }

  for (let j = 0; j < 5; j++) {
    const a = 2.4*j, y = .47+.061*j
    rama(a, 0, y, .061, .26, y+.38, .042)
    rama(a, .26, y+.38, .042, .68, 1.5, .018)
    for (let k = 0; k < 3; k++) hoja(a+.29*k, .09, 0, .17+.1*k, .38-.09*k, .092, 3)
  }
  for (let j = 0; j < 10; j++) {
    const a = j*Math.PI/5
    penacho(a, .59+.037*Math.cos(3*a), 1.48+.21*Math.sin(4*a), .33, .35+.07*Math.cos(3*a))
  }
  for (let j = 0; j < 7; j++) {
    const a = .27 + j*2*Math.PI/7
    penacho(a, .47, 2+.13*Math.cos(3*a), .32, .31)
  }
  for (let j = 0; j < 3; j++) {
    penacho(j*2.1, .27, 2.28+.038*j, .29, .23)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(posiciones, 3))
  g.setAttribute('normal', new Float32BufferAttribute(normales, 3))
  g.setAttribute('aParte', new Float32BufferAttribute(partes, 1))
  g.setIndex(indices)
  return g
}

function materialDeRamaje({ uniforms, vertexShader, fragmentShader }) {
  return new ShaderMaterial({ uniforms, side: DoubleSide, vertexShader, fragmentShader })
}

export function ampliarBosque(grupo,liviano,acabado) {
  const limite=liviano?32:144, geo=ramaje()
  const vidas=new InstancedBufferAttribute(new Float32Array(limite*4),4)
  geo.setAttribute('aArbol',vidas)
  const m=new InstancedMesh(geo,materialDeRamaje(grupo.material),limite)
  // Instalar el atlas una sola vez por material, después de copiar el programa base.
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
