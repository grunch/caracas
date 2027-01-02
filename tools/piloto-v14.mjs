// Herramientas externas al paquete del visor. Coordenadas del mundo en metros.
export const escenas={
  mercado:{año:1843,camara:'a-pie',vista:{x:-5.5,z:1.5,yaw:.68}},
  torre:{año:1843,camara:'a-pie',vista:{x:65,z:-47,yaw:-.559}},
  banco:{año:1911,camara:'a-pie',vista:{x:-10.16,z:21.11,yaw:.167}},
  valle:{año:1946,camara:'mapa',vista:{x:0,z:0,yaw:0,dist:2500,pitch:1}},
}
const inicio=escenas.mercado.vista
const paradas=[
  [0,inicio],[3,{x:-8.9,z:.65,yaw:.04}],[7,{x:-9.66,z:-2.16,yaw:-.32}],
  [9,{x:-9.66,z:-2.16,yaw:-.32}],[14,{x:-9.15,z:.9,yaw:-.31}],
  [16,{x:-9.15,z:.9,yaw:-.31}],[20,inicio],
]
export function ruta(t){
  if(t<=0 || t>=20)return {...inicio}
  const i=paradas.findIndex(([s])=>s>=t)
  const [s,a]=paradas[i-1], [fin,b]=paradas[i]
  const u=(t-s)/(fin-s), f=u*u*(3-2*u)
  const mezclar=k=>a[k]+(b[k]-a[k])*f
  return {x:mezclar('x'),z:mezclar('z'),yaw:mezclar('yaw')}
}

// Viaja sola al navegador de prueba. Mostrar la contribución difusa directa e
// indirecta en la misma cadena de exposición y salida que el color final.
export function sonda(codigo){
  const fin=codigo.includes('return difusa +')?'return difusa + brillos*uReflejos;':'return difusa+brillos*uReflejos;'
  if(!codigo.includes(fin)||codigo.includes('uVistaPiloto'))return codigo
  return codigo.replace('vec3 luzSuperficie(', 'uniform int uVistaPiloto;\nvec3 luzSuperficie(')
    .replace(fin,`
      if(uVistaPiloto==1)return base;
      if(uVistaPiloto==2)return .5+.5*n;
      if(uVistaPiloto==3)return vec3(log2(1.+distance(vMundo,cameraPosition))/13.);
      if(uVistaPiloto==4)return base*.96*directa*.31831;
      if(uVistaPiloto==5)return difusa-base*.96*directa*.31831;
      ${fin}`)
}

// Viaja sola a Playwright. Un lote vacío puede seguir en la escena después
// de cambiar de año. El valle y vistas auxiliares no exigen un actor cerca.
export function figurasListas({nombre,lab=window.lab,rebote=false,puestos=false}){
  if(rebote && lab.ciudad.U.rebote?.uniforms.uConRebote.value!==1)return false
  if(puestos && lab.ciudad.U.uPuestos?.value!==1)return false
  if(!['mercado','torre','banco'].includes(nombre))return true
  let figuras=0
  lab.scene.traverseVisible(m=>{
    if(m.name.startsWith('Paseantes '))figuras+=m.count
  })
  return figuras>0
}
