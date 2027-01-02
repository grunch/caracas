import { GLSL_SOMBRA, UNIFORMS_DE_LUZ } from '../shader/sombra.js'
import {
  BoxGeometry, Color, CylinderGeometry, IcosahedronGeometry, InstancedMesh,
  Matrix4, MeshLambertMaterial, Quaternion, Vector3,
} from 'three'

const negro=0x29262b, lienzo=0xe4c995

// La identidad pertenece al actor, incluso cuando todavía no llegó el detalle.
export function atuendo(k,epoca) {
  const piel=[0x8e5237,0xb97750,0x6c402c,0xd99a69][k%4]
  const camisa=[0xeedebd,0x476478,0xf6efe1,0x97503c,0xd4b673][k%5]
  const falda=k%3===1, traje=epoca>=3 && !falda && k%2===0
  const tela=traje?(epoca>=5?0xe1d0ae:0x333748):camisa
  return {piel,camisa,falda,traje,saco:tela,sombrero:traje?negro:lienzo,
    pantalon:falda?(k%2?0x623f53:0x396357):negro}
}

// El paseo usa el mapa estático de la ciudad. Three ya aplica el ángulo
// de cada cara, aquí solo se consulta si llega el sol a ese punto.
export function sombraDelPaseo(shader,U) {
  if (!U?.tSombra || !U.uDetalleZona) return
  for (const nombre of [...UNIFORMS_DE_LUZ,'uColor','uDetalleZona']) shader.uniforms[nombre]=U[nombre]
  shader.vertexShader='varying vec3 mundoActor;\n'+shader.vertexShader.replace(
    '#include <project_vertex>', /* glsl */ `$&
      mundoActor = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
    `)
  if(U.rebote)Object.assign(shader.uniforms,U.rebote.uniforms)
  shader.fragmentShader=(U.rebote?.glsl??'')+GLSL_SOMBRA+/* glsl */ `
    varying vec3 mundoActor;
    uniform float uDetalleZona, uColor;
  `+shader.fragmentShader.replace('#include <lights_fragment_end>', /* glsl */ `$&
    if (uDetalleZona > 1.5 && uColor == 1.) {
      float solActor = solEn(mundoActor,vec3(0.,1.,0.));
      reflectedLight.directDiffuse *= solActor;
      reflectedLight.directSpecular *= solActor;
      reflectedLight.indirectDiffuse *= mix(vec3(.79,.87,.99),vec3(1.),solActor);
      ${U.rebote?'reflectedLight.indirectDiffuse *= rebotePlaza(inverseTransformDirection(normal,viewMatrix),vec3(1.),mundoActor,1.4);':''}
    }
  `)
}

// Metros, +Z hacia la marcha. Un lote por forma para toda la población próxima.
export function figuras(grupo,U) {
  const material=new MeshLambertMaterial()
  material.onBeforeCompile=shader=>sombraDelPaseo(shader,U)
  const lotes=[new BoxGeometry(),new IcosahedronGeometry(.5,1),new CylinderGeometry(.5,.5,1,9),
    new CylinderGeometry(.32,.5,1,9)].map((geo,i)=>{
    const m=new InstancedMesh(geo,material,[420,480,500,120][i])
    m.name='Habitantes '+i
    m.visible=m.frustumCulled=false
    grupo.add(m)
    return m
  })
  const marco=new Matrix4(), matriz=new Matrix4(), pos=new Vector3(), q=new Quaternion(), escala=new Vector3()
  const arriba=new Vector3(0,1,0), dir=new Vector3(), color=new Color()
  const madera=0x864d2a, cuero=0x603723
  function forma(id,x,y,z,w,h,d,c,giro) {
    const m=lotes[id]
    if(m.count>=m.instanceMatrix.count) return
    matriz.compose(pos.set(x,y,z),giro??q.identity(),escala.set(w,h,d)).premultiply(marco)
    m.setMatrixAt(m.count,matriz)
    m.setColorAt(m.count++,color.setHex(c))
  }
  const caja=(...args)=>forma(0,...args), ovalo=(...args)=>forma(1,...args), cilindro=(...args)=>forma(2,...args)
  function hueso(x,y,z,u,v,w,d,c) {
    dir.set(u-x,v-y,w-z)
    const largo=dir.length()
    cilindro((x+u)/2,(y+v)/2,(z+w)/2,d,largo,d,c,q.setFromUnitVectors(arriba,dir.normalize()))
  }
  function persona(k,epoca,paso,gesto,fase,{peso=0,caderas=0,hombros=0,mirada=0,pies,asiento=0,alturaAsiento=.45}={}) {
    const {piel,camisa,falda,traje,saco:tela,pantalon,sombrero}=atuendo(k,epoca)
    const cadera=.87+.026*Math.abs(paso)-(.87-alturaAsiento-.09)*asiento
    for(const s of [-1,1]) {
      const pie=pies?.[s<0?0:1]
      const avance=pie ? pie.z-.055*Math.cos(pie.giro) : s*paso*.29+.43*asiento
      const levante=pie ? pie.alza : .085*Math.max(0,s*fase)
      const tobillo=pie ? pie.x-.055*Math.sin(pie.giro) : s*.09
      const lado=peso+s*.095*Math.cos(caderas)
      const rodilla=(lado+tobillo)*.5
      const flexion=.038+levante*.55+.137*asiento
      const alto=.47+levante*.4+asiento*(alturaAsiento-.38)
      hueso(lado,cadera,-s*.095*Math.sin(caderas),rodilla,alto,avance*.6+flexion,.147,negro)
      hueso(rodilla,alto,avance*.6+flexion,tobillo,.09+levante,avance,.109,negro)
      ovalo(pie?.x??s*.09,.061+levante,pie?.z??avance+.055,.136,.12,.26,cuero,
        pie?q.setFromAxisAngle(arriba,pie.giro):undefined)
      const z=-.13*s*paso-s*.188*Math.sin(hombros), charla=asiento*.41+(s===1?gesto:0)
      const brazo=peso+s*.246*Math.cos(hombros)
      hueso(peso+s*.188*Math.cos(hombros),cadera+.45,-s*.188*Math.sin(hombros),brazo,cadera+.18,z,.107,tela)
      hueso(brazo,cadera+.18,z,brazo,cadera-.034+charla*.28,z+.11+charla*.19,.096,tela)
      ovalo(brazo,cadera-.046+charla*.28,z+.11+charla*.19,.098,.137,.093,piel)
    }
    if(falda)forma(3,peso,.55-.13*asiento,.28*asiento,.62,(epoca>=5?.59:.76)-.24*asiento,.62+.12*asiento,pantalon)
    ovalo(peso,cadera+.25,0,.45,.65,.32,tela,q.setFromAxisAngle(arriba,hombros))
    if(traje)caja(peso+.145*Math.sin(hombros),cadera+.38,.145*Math.cos(hombros),.093,.21,.025,camisa,q.setFromAxisAngle(arriba,hombros))
    cilindro(peso,cadera+.558,0,.129,.17,.13,piel)
    ovalo(peso,cadera+.718,0,.237,.295,.25,piel,q.setFromAxisAngle(arriba,mirada))
    ovalo(peso-.051*Math.sin(mirada),cadera+.768,-.051*Math.cos(mirada),.258,.24,.224,negro,q.setFromAxisAngle(arriba,mirada))
    if(epoca<=4 || k%4!==0){
      const ala=epoca<=2?.51:.395, tono=sombrero
      cilindro(peso,cadera+.82,0,ala,.025,ala,tono)
      cilindro(peso,cadera+.88,0,.252,traje&&epoca===3?.21:.12,.265,tono)
      cilindro(peso,cadera+.85,0,.257,.034,.269,cuero)
    }
  }
  function animal(tipo,paso,cabeza) {
    const mula=tipo==='mula', c=mula?0x897566:0x794225
    ovalo(0,1.13,0,.65,.76,1.72,c)
    hueso(0,1.24,.52,0,1.82+cabeza,.84,.37,c)
    ovalo(0,1.8+cabeza,.97,.32,.46,.53,c)
    ovalo(0,1.64+cabeza,1.23,.27,.24,.31,negro)
    for(const s of [-1,1]){
      hueso(.09*s,1.95+cabeza,.91,.16*s,(mula?2.29:2.13)+cabeza,.88,.076,c)
      ovalo(.147*s,1.84+cabeza,1.04,.044,.052,.05,negro)
      if(mula)forma(3,s*.34,1.2,0,.33,.56,.74,lienzo)
      for(const lado of [-1,1]){
        const x=.17*s,z=lado*.55, avance=s*lado*paso*.22
        hueso(x,1.1,z,x,.52,z+avance*.42-lado*.07,.151,c)
        hueso(x,.52,z+avance*.42-lado*.07,x,.11,z+avance,.087,cuero)
        cilindro(x,.065,z+avance,.142,.13,.168,negro)
      }
    }
    hueso(0,1.39,-.68,.08*paso,.48,-.98,.114,negro)
  }
  function vehiculo(tipo) {
    const motor=tipo==='motor', largo=motor?3.45:2.25, c=motor?0x324d4b:madera
    caja(0,.76,0,1.53,.48,largo,c)
    if(tipo!=='carreta'){
      caja(0,1.19,-.33,1.47,.55,1.73,0x4b5659)
      caja(0,1.54,-.33,1.59,.13,1.86,negro)
      for(const s of [-1,1])for(const j of [-1,0,1]) caja(s*.742,1.2,j*.82-.33,.062,.58,.083,c)
    }
    for(const s of [-1,1]){
      if(!motor)hueso(s*.49,.75,.9,s*.49,.88,3.5,.072,madera)
      else ovalo(s*.5,.87,largo/2,.23,.24,.12,0xffdfa1)
      for(const b of [-1,1]){
        const z=b*largo*.32, r=motor?.36:.46
        hueso(s*.69,r,z,s*.88,r,z,2*r,negro)
        hueso(s*.88,r,z,s*.9,r,z,r*1.35,c)
        hueso(s*.9,r,z,s*.93,r,z,.14,lienzo)
      }
    }
  }
  return {
    iniciar(){U?.recuas?.iniciar();for(const m of lotes)m.count=0},
    actor(a,e,x,y,z,giro,paso,gesto,fase,pose){
      const escala=a.tipo==='mula'?.82:a.tipo==='persona'?.93+.025*(a.k%5):1
      marco.makeRotationY(giro).scale(dir.setScalar(escala)).setPosition(x,y,z)
      if(a.tipo==='mula' && U?.recuas?.actor(marco,paso,gesto*.083))return
      if(a.tipo==='persona') persona(a.k,e,paso,gesto,fase,pose)
      else if(a.tipo==='mula'||a.tipo==='caballo') animal(a.tipo,paso,gesto*.083)
      else vehiculo(a.tipo)
    },
    terminar(){
      U?.recuas?.terminar()
      for(const m of lotes){
        m.visible=m.count>0
        if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
      }
    },
    liberar(){
      for(const m of lotes){grupo.remove(m);m.dispose();m.geometry.dispose()}
      material.dispose()
    },
  }
}
