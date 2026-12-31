import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedMesh,
  Matrix4, MeshLambertMaterial, Vector3 } from 'three'

import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'

const racimos=110
function generador(semilla) {
  return ()=>((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)/4294967296)
}

// Agrupaciones de hojas sobre la copa compacta. Una rama de 40 láminas
// orientadas con tonos propios se comparte entre los 16 árboles del jardín.
function ramilla() {
  const azar=generador(1101)
  const posiciones=[], colores=[], normales=[], indices=[]
  const color=new Color()
  for(let i=0;i<40;i++) {
    const angulo=i*2.39996
    const x=Math.cos(angulo), z=Math.sin(angulo), r=.88*Math.sqrt(azar())
    const alto=.84-r*.62-azar()*.54
    const largo=.28+.22*azar(), ancho=.095+.072*azar()
    const normal=new Vector3(x*.5,1,z*.5).normalize()
    color.setHex(azar()>.53?0x87a352:0x688c47).multiplyScalar(.57+alto*.61+azar()*.29)
    for(const [u,v] of [[-1,0],[0,-1],[1,0],[0,1]]){
      const distancia=r+u*largo
      posiciones.push(x*distancia-z*v*ancho,alto-.17*u+.048*v,z*distancia+x*v*ancho)
      normales.push(normal.x,normal.y,normal.z)
      colores.push(color.r,color.g,color.b)
    }
    const j=i*4
    indices.push(j,j+2,j+1,j,j+3,j+2)
  }
  const geo=new BufferGeometry()
  geo.setIndex(indices)
  for(const [nombre,datos] of [['position',posiciones],['normal',normales],['color',colores]])
    geo.setAttribute(nombre,new Float32BufferAttribute(datos,3))
  return geo
}

export function crearCopas(grupo,centro,angulo,U={}) {
  let malla, ultimo=''
  const c=Math.cos(angulo),s=Math.sin(angulo)
  function liberar(){
    if(!malla)return
    grupo.remove(malla)
    malla.geometry.dispose()
    malla.material.dispose()
    malla.dispose()
    malla=null
    ultimo=''
  }
  return {
    actualizar(epoca,nivel,suelo,ojo) {
      // El hito sube con un retardo de hasta 60 m. Esperar a que todas
      // sus ramas hayan alcanzado la altura que usa la malla instanciada.
      const levantada=!U.uOla || U.uOla.value>=60+U.uAnchoOla.value
      if(!levantada || epoca<3 || (!ojo && nivel!==2) || !nivel ||
          (ojo && Math.hypot(ojo.x-centro.x,ojo.z-centro.z)>120)){
        liberar()
        return
      }
      // Actualizar por pasos de dos metros. La muestra depende del árbol,
      // nunca del orden de llegada de las celdas ni de las ramas descartadas.
      const clave=[epoca,nivel,suelo(centro.x,centro.z),ojo && Math.round(ojo.x/2),ojo && Math.round(ojo.z/2)].join('/')
      if(clave===ultimo)return
      ultimo=clave
      if(!malla){
        const material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
        // En el envés la normal invertida orienta el difuso hacia el suelo.
        // Transmitir parte del sol que llega por la otra cara de la lámina.
        material.onBeforeCompile=shader=>{
          const luz=U.tSombra?U:uniformsDeLuz()
          for(const clave of UNIFORMS_DE_LUZ)shader.uniforms[clave]=luz[clave]
          shader.vertexShader='varying vec3 vHoja;\n'+shader.vertexShader.replace('#include <project_vertex>',/* glsl */`$&
            vHoja = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
          `)
          shader.fragmentShader='varying vec3 vHoja;\n'+GLSL_SOMBRA+'\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',/* glsl */`$&
            #if NUM_DIR_LIGHTS > 0
              // Orientar la normal al sol también al mirar el envés.
              vec3 nHoja = normalize(normal * mat3(viewMatrix));
              float solHoja = solEn(vHoja, dot(nHoja,uSol)<0. ? -nHoja : nHoja);
              reflectedLight.directDiffuse *= solHoja;
              float incidencia=max(0.,-dot(normal,directionalLights[0].direction));
              reflectedLight.indirectDiffuse+=diffuseColor.rgb*directionalLights[0].color*
                vec3(.20,.23,.10)*incidencia * solHoja;
            #endif
          `)
        }
        malla=new InstancedMesh(ramilla(),material,16*racimos)
        malla.name='Hojas de la plaza'
        malla.userData.detalleZona={}
        grupo.add(malla)
      }
      const radio=epoca===3?3.1:epoca===4?4.3:4.9
      const azar=generador(1911)
      const matriz=new Matrix4(), inclinar=new Matrix4(), escala=new Vector3(), color=new Color()
      let indice=0
      for(const sx of [-1,1]) for(const sz of [-1,1]) for(const [u,v] of [[11,26],[23,32],[29,12],[33,23]]) {
        const x=centro.x+sx*c*u-sz*s*v,z=centro.z+sx*s*u+sz*c*v
        const y=suelo(x,z)+.37
        const d=ojo?Math.hypot(ojo.x-x,ojo.z-z):0
        const cantidad=Math.ceil((nivel===2?racimos:25)*Math.max(0,Math.min(1,(73-d)/43)))
        for(let j=0;j<racimos;j++){
          // Las cinco horquetas del modelo nacen cada 2,4 radianes.
          // Recorrer el hemisferio exterior de cada una de ellas. Inclinar
          // las hojas a ambos lados de la rama al variar su altura.
          const k=j%5, azimut=angulo+2.4*k
          const t=azimut+Math.sin(j*2.39996)*1.62+(azar()-.5)*.5
          const h=2*(Math.floor(j/5)+azar())/(racimos/5)-1
          const r=radio*(.59+.19*azar())*Math.sqrt(1-h*h)
          const a=radio*(.16+.106*azar())
          const dx=.5*radio*Math.cos(azimut)+Math.cos(t)*r
          const dz=.5*radio*Math.sin(azimut)+Math.sin(t)*r
          const inclinacion=(azar()-.5)*1.15,tono=.66+.29*h+azar()*.29
          if((j*37)%racimos>=cantidad)continue
          matriz.makeRotationY(t).multiply(inclinar.makeRotationX(inclinacion))
            .scale(escala.set(a,a*.94,a))
            .setPosition(x+dx,y+6.5+(k%2)*.7+h*radio*.62,z+dz)
          malla.setMatrixAt(indice,matriz)
          malla.setColorAt(indice++,color.setScalar(tono))
        }
      }
      if(!indice){liberar();ultimo=clave;return}
      malla.count=indice
      malla.instanceColor.needsUpdate=true
      malla.instanceMatrix.needsUpdate=true
      malla.computeBoundingSphere()
    },
    liberar,
  }
}
