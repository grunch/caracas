import {MAT} from '../hitos/lienzo.js'

// Tres comparaciones por encima del receptor estiman la distancia al
// obstáculo. El radio del filtro se expresa en metros y se topa en texeles.
export const penumbra=/* glsl */`
  float penumbraLocal(float sol,vec3 p,vec3 n) {
    float nl=dot(n,uSol);
    float cerca=1.-smoothstep(19.,43.,distance(p,cameraPosition));
    vec3 q=(uSombraMat*vec4(p+n*uSombra.z*(1.2+2.*(1.-nl)),1.)).xyz;
    vec3 ex=dFdx(q),ey=dFdy(q);
    if(cerca<=0. || uSombra.x<.5 || nl<.12 || uDetalleZona<1.5 || uColor!=1.)return sol;
    if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return sol;
    q.z-=(.05+.5*uSombra.z)*uSombra.w;
    vec3 paso=vec3(0.,0.,uSombra.w);
    float altura=(1.-texture(tSombra,q-.32*paso))*.9+
                 (1.-texture(tSombra,q-1.3*paso))*1.7+
                 (1.-texture(tSombra,q-3.2*paso))*2.8;
    float radio=clamp(.027*altura/max(.001,uSombra.z),.65,3.6);
    // Corrección de profundidad sobre el plano del receptor para que la
    // penumbra de una lona no produzca puntos oscuros en la acera soleada.
    float det=ex.x*ey.y-ex.y*ey.x;
    vec2 pendiente=vec2(ey.y*ex.z-ex.y*ey.z,ex.x*ey.z-ey.x*ex.z)*sign(det)/max(abs(det),1.e-14);
    vec2 eje=vec2(.92388,.38268);
    float luz=0.;
    for(int i=0;i<10;i++){
      vec2 uv=eje*sqrt((float(i)+.5)*.1)*radio*uSombra.y;
      luz+=texture(tSombra,vec3(q.xy+uv,q.z+dot(uv,pendiente)));
      eje=mat2(-.73737,.67549,-.67549,-.73737)*eje;
    }
    return mix(sol,luz*.1,cerca*.86);
  }
  float contactoMercado(vec3 p){
    float peso=0.;
    for(int i=0;i<24;i++){
      if(i>=uCantidadContactos)break;
      vec4 pie=uContactos[i];
      float alcance=1.-smoothstep(.06,.22,abs(p.y-pie.z));
      peso=max(peso,.63*pie.w*alcance*(1.-smoothstep(.025,.205,length(p.xz-pie.xy))));
    }
    return 1.-peso*(1.-smoothstep(10.,20.,distance(p,cameraPosition)));
  }
`

export function sombrasDeCalle(fuente){
  return fuente.replace(/float sol\s*=\s*solEn\(vMundo,\s*N\);/,'$&\nsol=penumbraLocal(sol,vMundo,N);')
    .replace(/vec3 difusa\s*=/,`
      if(es(${MAT.TIERRA_PLAZA}.0) && n.y>.9 && uDetalleZona>1.5 && uColor==1.)
        cavidad*=contactoMercado(vMundo);
      $&`)
}
