import { sombraDelPaseo } from '../figuras.js'
import { apoyar } from './apoyo.js'
import { altoEnPantalla, tallaDe, umbralFigura } from './proyeccion.js'
import {
  Color, DataTexture, FloatType, InstancedBufferAttribute, InstancedMesh,
  Matrix4, MeshStandardMaterial, RGBAFormat, Vector3,
} from 'three'
import { silueta, HUESOS, ZONA } from './siluetas.js'
import { indumentaria, vestir } from './vestuario.js'
import { crearMarcha } from './marcha.js'
import { poseHumana } from './ciclos.js'

const partes=['piel','pelo','saco','pantalon','camisa','sombrero']
const columnas=4*HUESOS.length+partes.length
const maximo=12

function materialDe(matrices,U) {
  const material=new MeshStandardMaterial({ vertexColors:true, metalness:0 })
  material.onBeforeCompile=shader=>{
    shader.uniforms.posesPaseo={value:matrices}
    shader.vertexShader=/* glsl */`
      uniform highp sampler2D posesPaseo;
      attribute float zona, acabado, filaPaseo;
      attribute vec2 hueso, peso;
      varying float matePaseo, pielPaseoFrag;
      vec4 leerPaseo(int col) {
        return texelFetch(posesPaseo,ivec2(col,int(filaPaseo)),0);
      }
      mat4 matrizPaseo(float id) {
        int i=int(id)*4;
        return mat4(leerPaseo(i),leerPaseo(i+1),leerPaseo(i+2),leerPaseo(i+3));
      }
    `+shader.vertexShader.replace('#include <beginnormal_vertex>',/* glsl */`
      mat4 pielPaseo=matrizPaseo(hueso.x)*peso.x+matrizPaseo(hueso.y)*peso.y;
      vec3 objectNormal=transpose(inverse(mat3(pielPaseo)))*normal;
      matePaseo=acabado;
      pielPaseoFrag=1.-step(.5,zona);
      if (zona<4.) vColor.rgb*=leerPaseo(${4*HUESOS.length}+int(zona)).rgb;
      if (zona==${ZONA.camisa}.) vColor.rgb=leerPaseo(${4*HUESOS.length+4}).rgb;
      if (zona==${ZONA.sombrero}.) vColor.rgb=leerPaseo(${4*HUESOS.length+5}).rgb*(normal.y<0. ? .75 : 1.);
    `).replace('#include <begin_vertex>',/* glsl */`
      vec3 transformed=(pielPaseo*vec4(position,1.)).xyz;
      if (zona==${ZONA.pantalon}.) {
        float alto=leerPaseo(${4*HUESOS.length+ZONA.saco}).a;
        if (alto>0.) {
          float borde=leerPaseo(${4*HUESOS.length+ZONA.pantalon}).a;
          // El anillo de la rodilla (0,448 en el pantalón, 0,45 en la
          // falda) une la tela que cuelga con la que reposa sobre la tabla.
          if (position.y<=.451) transformed.z=max(transformed.z,borde+.002);
          if (position.y>=.447) transformed.y+=smoothstep(-.45,-.26,borde)*max(0.,alto+.002-transformed.y);
        }
      }
    `)
    // Los dos bloques se insertan tras lights_fragment_end. Insertar la sombra
    // primero deja el aporte directo de la piel antes de atenuar la luz solar.
    sombraDelPaseo(shader,U)
    shader.fragmentShader='varying float matePaseo, pielPaseoFrag;\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>','float roughnessFactor=matePaseo;')
      .replace('#include <lights_fragment_end>',/* glsl */`$&
        // Aproximar la difusión en la transición hacia la sombra de la cara
        // y las manos. Mantener el pigmento y la misma conversión de salida.
        #if NUM_DIR_LIGHTS > 0
          float entrada=dot(normal,directionalLights[0].direction);
          float borde=1.-smoothstep(.0,.83,abs(entrada));
          reflectedLight.directDiffuse+=pielPaseoFrag*diffuseColor.rgb*
            directionalLights[0].color*vec3(.116,.086,.068)*borde;
        #endif
      `)
  }
  return material
}

export function crearPaseantes(grupo,U) {
  let datos, textura, material
  let calidad, epoca
  const marcha=crearMarcha()
  const lotes=new Map(), anteriores=new Set()
  const matriz=new Matrix4(), escala=new Vector3(), color=new Color()
  function retirar(){
    for(const m of lotes.values()){
      grupo.remove(m)
      m.dispose()
      m.geometry.dispose()
    }
    lotes.clear()
    anteriores.clear()
    marcha.liberar()
    textura?.dispose()
    material?.dispose()
    datos=textura=material=null
  }
  function lote(ropa,alto) {
    if(!textura){
      datos=new Float32Array(maximo*columnas*4)
      textura=new DataTexture(datos,columnas,maximo,RGBAFormat,FloatType)
      material=materialDe(textura,U)
    }
    const {falda,tocado,corta}=ropa
    const id=[Number(falda),tocado,Number(corta),Number(alto)].join('-')
    if(!lotes.has(id)) {
      const g=silueta(falda,alto,ropa)
      vestir(g)
      g.setAttribute('filaPaseo',new InstancedBufferAttribute(new Float32Array(maximo),1))
      const m=new InstancedMesh(g,material,maximo)
      m.count=0
      m.name='Paseantes '+id
      m.userData.detalleZona={textura,marcha}
      m.frustumCulled=false
      grupo.add(m)
      lotes.set(id,m)
    }
    return lotes.get(id)
  }
  return {
    actualizar(visibles,camara,altoPx,nivel,piso,contactos,e=4) {
      if(nivel!==calidad || epoca!==e){
        epoca=e
        retirar()
        calidad=nivel
      }
      const lista=[]
      for(const actor of visibles) {
        const {a}=actor
        const px=altoEnPantalla(actor,camara,altoPx)
        const cerca=anteriores.has(a)
        if(px>=umbralFigura(nivel,cerca))lista.push({actor,talla:tallaDe(a),px,orden:px*(cerca?1.1:1)})
      }
      lista.sort((a,b)=>b.orden-a.orden)
      // Usar tamaño real para el apoyo. El sesgo de permanencia solo ordena el dibujo.
      const quinto=nivel===2 && lista.length>4
        ? lista.slice(0,maximo).sort((a,b)=>b.px-a.px)[4].px : 0
      anteriores.clear()
      for(const m of lotes.values()) m.count=0
      for(let i=0;i<Math.min(lista.length,nivel*6);i++) {
        const {actor:{a,pose,x,y,z,giro},talla}=lista[i]
        const ropa=indumentaria(a.k,e)
        const m=lote(ropa,nivel===2)
        const base=i*columnas*4
        const mezcla=Math.max(0,Math.min(1,(lista[i].px-120)/80,(lista[i].px-quinto)/20))
        const postura=nivel===2 && piso && mezcla
          ? apoyar(lista[i].actor,talla,piso,mezcla) : pose
        const matrices=marcha.leer(postura,a.largo,talla)??poseHumana(postura)
        contactos?.escribir(i,lista[i].actor,matrices,talla,postura.correcciones)
        for(let j=0;j<matrices.length;j++) matrices[j].toArray(datos,base+j*16)
        const {paleta}=ropa
        for(const [j,k] of partes.entries()) color.setHex(paleta[k]).toArray(datos,base+(columnas-partes.length+j)*4)
        // Dos componentes libres de la paleta en la textura de poses. Al reutilizar
        // la fila, altura cero desactiva el pliegue también en el actor siguiente.
        const paletaBase=base+HUESOS.length*16
        datos[paletaBase+4*ZONA.saco+3]=pose.bordeAsiento===undefined ? 0 : pose.alturaAsiento
        datos[paletaBase+4*ZONA.pantalon+3]=pose.bordeAsiento??0
        matriz.makeRotationY(giro).scale(escala.setScalar(talla)).setPosition(x,y,z)
        m.setMatrixAt(m.count,matriz)
        m.geometry.attributes.filaPaseo.setX(m.count++,i)
        anteriores.add(a)
      }
      for(const m of lotes.values()) {
        m.visible=m.count>0
        if(m.visible) {
          m.instanceMatrix.needsUpdate=true
          m.geometry.attributes.filaPaseo.needsUpdate=true
        }
      }
      if(anteriores.size) textura.needsUpdate=true
      return anteriores
    },
    liberar() {
      retirar()
    },
  }
}
