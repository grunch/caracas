/**
 * Lo que el arbolado y el valle ganan en color. Al abrir solo viaja esto: las ramas y las hojas de los árboles cercanos
 * (src/graficos/bosque-cerca.js) se piden cuando hay uno cerca de la cámara.
 */
import { Vector3 } from 'three'

/** Hasta cuántos metros llevan ramas los árboles. La caja de un grupo mide 2 km: más alto que esto sobre el suelo no hay uno a tiro. */
const alcanceDeRamaje = liviano => liviano ? 40 : 96
const REINTENTO_MS = 15000

export function ampliarBosque(grupo,liviano,acabado,{pedir=()=>import('./bosque-cerca.js')}={}) {
  const {uniforms,vertexShader,fragmentShader}=grupo.material
  const original={uniforms,vertexShader,fragmentShader}
  acabado?.(grupo.material)
  const actualizar=grupo.actualizar, ojo=new Vector3(), alcance=alcanceDeRamaje(liviano)
  let cerca=null, pedido=false
  grupo.actualizar=op=>{
    const cuenta=actualizar(op)
    if(cerca) cerca.actualizar(op)
    else if(!pedido && op.color===1) {
      ojo.setFromMatrixPosition(op.camara.matrixWorld)
      pedido=ojo.y-(op.alturaEn?.(ojo.x,ojo.z)??0)<1.5*alcance && grupo.userData.grupos.some(({cerca:{visible},caja:b})=>visible && ojo.x>b.x0-alcance && ojo.x<b.x1+alcance &&
        ojo.z>b.z0-alcance && ojo.z<b.z1+alcance && ojo.y<b.y1+alcance)
      // Sin el módulo queda la copa de siempre. Si fue un corte de red, más tarde se vuelve a pedir.
      if(pedido) pedir().then(({crearBosqueCerca})=>{
        const q=new URLSearchParams(globalThis.location?.search)
        const quitado=import.meta.env?.VITE_DETALLE==='apagado' || q.get('detalleZona')==='0' || q.getAll('sinDetalle').includes('follaje')
        cerca=crearBosqueCerca({grupo,original,liviano,alcance,acabado,conFollaje:!liviano && !quitado})
        op.pedirCuadro?.(2) // con la cámara quieta nadie más lo pide
      }).catch(error=>{
        console.warn('Sin ramas ni hojas de cerca',error)
        setTimeout(()=>{ pedido=false },REINTENTO_MS)
      })
    }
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
