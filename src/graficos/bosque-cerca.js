/**
 * El detalle de los árboles cercanos a la cámara. Con hojas (src/graficos/follaje.js): una copa entera para los que se
 * tienen al lado y otra más liviana hasta unas cuadras. Sin ellas (equipos livianos, «Bajo» o mientras llegan): el ramaje,
 * ramas y penachos. Mallas instanciadas por bosque, con los ejemplares que toca en cada cuadro.
 * Llega aparte: src/graficos/vegetacion.js lo pide cuando la cámara tiene a tiro un grupo a la vista.
 */
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { epocaAqui } from '../epocas.js'
import { crearFollaje, prepararFollaje } from './follaje.js'
import {
  Frustum, Matrix4, Sphere, BufferGeometry, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedMesh, ShaderMaterial, Vector3, IcosahedronGeometry,
} from 'three'

// Un solo ramaje instanciado para los árboles que se distinguen de cerca.
// Las piezas comparten el giro y la deformación de la copa de src/arboles.js.
export function ramaje() {
  const posiciones = [], normales = [], partes = [], ejes = [], indices = []
  const base = new IcosahedronGeometry(1)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  const esfera = mergeVertices(base)
  // `eje`: hacia dónde se recoge la pieza cuando brotan las hojas (src/arboles.js)
  function punto(x, y, z, nx, ny, nz, parte, eje) {
    posiciones.push(x, y, z)
    ejes.push(...eje)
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
      punto(r0*x + grosor*u, y0, r0*z + grosor*v, u, ny, v, 1, [r0*x, y0, r0*z])
      punto(r1*x + punta*u, y1, r1*z + punta*v, u, ny, v, 1, [r1*x, y1, r1*z])
      const j = i + 2*k, l = i + (2*k+2)%8
      indices.push(j, j+1, l, l, j+1, l+1)
    }
  }

  // Hojas romboidales en distintas inclinaciones. El pliegue se sugiere
  // con las normales de los lados. No hay láminas transparentes ni recorte.
  function hoja(a, r, y, largo, subida, ancho, parte, eje) {
    const i = partes.length, x = Math.cos(a), z = Math.sin(a)
    eje ??= [r*x, y, r*z]
    const d = r + .45*largo, h = y + .6*subida
    punto(r*x, y, r*z, x, -.3, z, parte, eje)
    for (const b of [-1, 1]) {
      punto(d*x-b*z*ancho, h, d*z+b*x*ancho, x-b*z, .7, z+b*x, parte, eje)
    }
    punto((r+largo)*x, y+subida, (r+largo)*z, x, 1.4, z, parte, eje)
    indices.push(i, i+1, i+2, i+1, i+3, i+2)
  }

  function penacho(a, r, y, ancho, alto) {
    const x = r*Math.cos(a), z = r*Math.sin(a)
    const inicio = partes.length, p = esfera.attributes.position
    for (const k of esfera.index.array) indices.push(inicio + k)
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k), v = p.getY(k), w = p.getZ(k)
      punto(x+ancho*u, y+alto*v, z+ancho*w, u, v, w, 0, [x, y, z])
    }
    for (let k = 0; k < 6; k++) {
      const fase = 5*a + 2.4*k
      hoja(a+.09*(k-2.5), r+.25*ancho, y+.39*alto*Math.cos(fase),
        ancho*(.70+.12*Math.cos(3*fase)), alto*(.12+.53*Math.sin(fase)), .066, 2, [x, y, z])
    }
  }

  for (let j = 0; j < 5; j++) {
    const a = 2.4*j, y = .47+.061*j
    rama(a, 0, y, .036, .26, y+.38, .026)
    rama(a, .26, y+.38, .026, .68, 1.5, .012)
    for (let k = 0; k < 3; k++) hoja(a+.29*k, .1, 0, .06+.04*k, .14-.03*k, .03, 3)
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
  g.setAttribute('aRama', new Float32BufferAttribute(ejes, 3))
  g.setIndex(indices)
  return g
}

/** Desde cuánto color hay hojas: donde empieza el smoothstep de cercaDe, en src/arboles.js (importarla de allá lo sacaría del JS inicial). */
export const COLOR_CON_HOJAS = .35
/**
 * Las dos copas con hojas (src/graficos/follaje.js): cuántas caben, hasta dónde están enteras y desde dónde ya no. `media`
 * reemplaza a las masas; `cerca`, a la media. Afuera queda la copa de src/arboles.js.
 */
const COPAS = { cerca: { limite: 40, entero: 24, alcance: 40 }, media: { limite: 120, entero: 96, alcance: 130 } }
export const FOLLAJE = Object.freeze({ cerca: Object.freeze(COPAS.cerca), media: Object.freeze(COPAS.media) })

/**
 * Hasta dónde llega una copa para estas distancias (ordenadas): todos los árboles del alcance tienen que caber, porque lo
 * que cada uno cede se calcula en el shader, que solo conoce la distancia. Devuelve `{ entero, alcance }`.
 */
export function alcanceDeFollaje(distancias, { limite, entero, alcance }) {
  const justo = distancias.length > limite ? Math.min(alcance, distancias[limite]) : alcance
  return { entero: (entero / alcance) * justo, alcance: justo }
}

/** Deja en `malla` esos árboles, cada uno con su lugar y su semilla. Vacía no se dibuja, salvo el cuadro que compila su programa. */
function plantar(malla, arboles) {
  const vidas=malla.geometry.attributes.aArbol
  arboles.forEach(({cerca,i},n)=>{
    malla.instanceMatrix.copyAt(n,cerca.instanceMatrix,i)
    vidas.copyAt(n,cerca.geometry.attributes.aArbol,i)
  })
  malla.count=arboles.length
  malla.visible=arboles.length>0 || malla.userData.porCompilar===true
  if(arboles.length) malla.instanceMatrix.needsUpdate=vidas.needsUpdate=true
}

function materialDeRamaje({ uniforms, vertexShader, fragmentShader }) {
  return new ShaderMaterial({ uniforms, defines: { RAMAJE: '' }, side: DoubleSide, vertexShader, fragmentShader })
}

/**
 * Pone en `grupo` el ramaje y devuelve `{ actualizar(op) }`, que elige sus árboles después de que el grupo eligió los
 * suyos. Las hojas se arman la primera vez que hacen falta (`op.hojas === false`: «Bajo» elegido a mano, sin ellas).
 * `original`: los shaders del bosque antes de los acabados, que se instalan una vez en cada material nuevo. `alcance`:
 * hasta cuántos metros llevan ramas.
 */
export function crearBosqueCerca({ grupo, original, liviano, alcance, acabado, conFollaje = !liviano }) {
  const limite=liviano?32:144, geo=ramaje()
  const lejos=conFollaje?Math.max(alcance,FOLLAJE.media.alcance):alcance // hasta dónde se buscan árboles
  geo.setAttribute('aArbol',new InstancedBufferAttribute(new Float32Array(limite*4),4))
  const m=new InstancedMesh(geo,materialDeRamaje(original),limite)
  acabado?.(m.material)
  m.name='ramaje'
  m.visible=m.frustumCulled=false
  grupo.add(m)
  let follaje=null, pedidas=!conFollaje
  async function armarHojas(pedirCuadro) {
    pedidas=true
    try {
      const hojas=crearFollaje(original,{ cerca:FOLLAJE.cerca.limite, media:FOLLAJE.media.limite },await prepararFollaje())
      acabado?.(hojas.material)
      // El cuadro siguiente compila el programa de las dos copas aunque para entonces no haya ninguna que dibujar.
      hojas.cerca.visible=hojas.cerca.userData.porCompilar=true
      grupo.add(hojas.cerca,hojas.media)
      follaje=hojas
      pedirCuadro?.(2)
    } catch(error) {
      console.warn('Sin hojas de cerca',error)
    }
  }
  const ojo=new Vector3()
  // Sin hojas a la vista el alcance queda en cero, y ningún árbol calcula cuánto encoger.
  const apagarFollaje=()=>{
    if(!follaje) return 0
    plantar(follaje.cerca,[])
    plantar(follaje.media,[])
    grupo.material.uniforms.uAlcanceCerca?.value.set(0,0)
    return 0
  }
  function ponerFollaje(candidatos) {
    const {uOjoCerca,uAlcanceCerca}=grupo.material.uniforms
    if(!follaje || !uOjoCerca) return 0
    if(!candidatos.length) return apagarFollaje()
    const distancias=candidatos.map(c=>c.pie), cuantos=alcance=>distancias.filter(d=>d<alcance).length
    const junto=alcanceDeFollaje(distancias,FOLLAJE.cerca), alLado=cuantos(junto.alcance)
    const todos=alcanceDeFollaje(distancias,{ ...FOLLAJE.media, limite:alLado+FOLLAJE.media.limite })
    uOjoCerca.value.copy(ojo)
    uAlcanceCerca.value.set(todos.entero,todos.alcance)
    follaje.material.uniforms.uAlcanceJunto.value.set(junto.entero,junto.alcance)
    plantar(follaje.cerca,candidatos.slice(0,alLado))
    plantar(follaje.media,candidatos.slice(alLado,cuantos(todos.alcance)))
    return todos.entero
  }
  const vista=new Frustum(), matriz=new Matrix4(), esfera=new Sphere()
  function actualizar(op) {
    m.visible=false
    // Al pasar a tinta las hojas se recogen con el color (cercaDe, en src/arboles.js). Las ramas salen al empezar.
    if(!(op.color>COLOR_CON_HOJAS) || (!follaje && op.color!==1)) return void apagarFollaje()
    ojo.setFromMatrixPosition(op.camara.matrixWorld)
    vista.setFromProjectionMatrix(matriz.multiplyMatrices(op.camara.projectionMatrix,op.camara.matrixWorldInverse))
    const focal=op.altoPx/(2*Math.tan(op.camara.fov*Math.PI/360))
    const candidatos=[], cercanos=[]
    const U=grupo.material.uniforms
    const ola=U.uEpocaA && {de:U.uEpocaDe.value,a:U.uEpocaA.value,ola:U.uOlaEpoca.value,ancho:U.uAnchoOla.value}
    for(const {cerca,lejos:simple,caja:b} of grupo.userData.grupos) {
      // en una ventana baja el grupo puede ir ya con la malla simple, y sus masas ceden igual
      if(!(cerca.visible || simple?.visible) || ojo.x<b.x0-lejos || ojo.x>b.x1+lejos ||
        ojo.z<b.z0-lejos || ojo.z>b.z1+lejos) continue
      const a=cerca.instanceMatrix.array
      for(let i=0;i<cerca.count;i++) {
        const j=i*16, x=a[j+12], z=a[j+14], r=a[j]
        const d2=(x-ojo.x)**2+(z-ojo.z)**2
        if(d2>lejos**2) continue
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
        // hasta dónde, al pie, como lo mide el shader que encoge las masas
        const pie=Math.hypot(x-ojo.x,esfera.center.y-1.5*r-ojo.y,z-ojo.z)
        if(pie<FOLLAJE.media.alcance) cercanos.push({cerca,i,pie})
        if(pie<alcance && r*focal>d*(liviano?26:14)) candidatos.push({cerca,i,d,pie})
      }
    }
    cercanos.sort((a,b)=>a.pie-b.pie)
    // Mientras la ciudad se levanta, el suelo del shader (hinchadoEn) no es todavía el del terreno.
    const levantada=!U.uOla || U.uOla.value>=Math.hypot(ojo.x,ojo.z)+FOLLAJE.media.alcance+U.uAnchoOla.value
    const conHojas=op.hojas!==false
    const entero=levantada && conHojas?ponerFollaje(cercanos):apagarFollaje()
    if(op.color!==1) return
    if(!pedidas && conHojas && cercanos.length) armarHojas(op.pedirCuadro)
    // los que ya tienen todas sus hojas no llevan además el ramaje
    plantar(m,candidatos.filter(c=>c.pie>=entero).sort((a,b)=>a.d-b.d).slice(0,limite))
  }
  return { actualizar }
}
