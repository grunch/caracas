import {MAT} from '../../hitos/lienzo.js'

// Sin muestras de pantalla ni texturas adicionales. Las juntas de las piezas se
// conservan cuando su trama más fina cae por debajo de dos píxeles.
const fibras=/* glsl */ `
  float ruidoFibra(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(azar2(i),azar2(i+vec2(1,0)),f.x),
               mix(azar2(i+vec2(0,1)),azar2(i+1.),f.x),f.y);
  }
  float hiloFiltrado(float vueltas){
    float ancho=fwidth(vueltas);
    return sin(vueltas*6.283185)*(1.-smoothstep(.17,.5,ancho));
  }
  float granoSuelo(vec2 p, inout vec3 base, inout float r, inout float oclusion,float peso){
    float ancho=length(fwidth(p));
    float suelo=ruidoFibra(p*.84);
    float polvo=ruidoFibra(p*4.7+suelo*1.9);
    float guija=ruidoFibra(p*29.+polvo*1.36);
    vec2 via=abs(mod(p+vec2(3.3,4.),vec2(6.6,8.))-vec2(3.3,4.));
    float uso=(1.-smoothstep(.16,.61,abs(via.y-1.34)+.3*(polvo-.5)))*(1.-smoothstep(1.6,2.65,via.x));
    float grava=smoothstep(.59,.87,guija)*(1.-smoothstep(.014,.061,ancho))*(1.-.72*uso);
    float tierra=ruidoFibra(1.4*p+vec2(47.,15.));
    base*=mix(vec3(1.),mix(vec3(.69,.61,.53),vec3(1.15,1.11,1.04),tierra)
      *(.9+.28*polvo+.31*grava+.12*uso),peso);
    oclusion*=1.-peso*.19*(1.-polvo);
    r=mix(r,.96-.48*uso-.26*grava,peso);
    return .005*polvo+.0032*grava-.009*uso;
  }
  void fibraLocal(inout vec3 base,inout vec3 n,inout float r,inout float oclusion){
    float peso=1.-smoothstep(14.,38.,distance(vMundo,cameraPosition));
    vec2 p=vec2(dot(vMundo.xz,vec2(.9861,.1659)),dot(vMundo.xz,vec2(-.1659,.9861)));
    float altura=0.;
    if(es(${MAT.TIERRA_PLAZA}.0)){
      altura=granoSuelo(vUv,base,r,oclusion,peso);
    }else if(es(${MAT.TOLDO}.0)){
      vec2 t=vUv*vec2(4.6,3.46);
      float agua=ruidoFibra(p*2.7)+.35*ruidoFibra(p*11.);
      float costura=smoothstep(.475,.5,abs(fract(4.*vUv.x+.5)-.5));
      float trama=hiloFiltrado(t.x*62.+agua*.24)*hiloFiltrado(t.y*57.);
      float orilla=smoothstep(.39,.489,abs(vUv.y-.5));
      base*=1.+peso*(-.21*orilla+.31*(agua-.64)+.14*trama-.16*costura);
      altura=.00056*trama+.002*costura+.0022*agua;
      r=mix(r,clamp(.54+.27*agua+.14*orilla,0.,1.),peso);
    }else if(es(${MAT.MADERA}.0)){
      float pie=1.-smoothstep(.27,.84,vAlto);
      vec2 veta=abs(n.y)>.65?p.yx:(abs(vAlto-1.08)<.12 || vAlto<.68 ? vec2(vAlto,p.x+p.y) : vec2(p.x+p.y,vAlto));
      float nudo=ruidoFibra(veta*vec2(6.,1.2));
      float surco=hiloFiltrado(veta.x*32.+nudo*2.7);
      float tono=ruidoFibra(veta*vec2(45.,3.4)+nudo*2.1);
      base*=1.+peso*(.39*(tono-.48)+.115*surco-.32*pie);
      altura=.0013*tono+.00045*surco;
      r=mix(r,.45+.32*tono+.19*pie,peso);
    }else if(es(${MAT.MIMBRE}.0)){
      float aro=hiloFiltrado(vAlto*29.);
      float junco=hiloFiltrado((p.x+p.y)*26.+aro*.24);
      base*=1.+peso*(.13*junco+.17*aro);
      altura=.0017*aro+.001*junco;
      r=mix(r,.59+.22*aro,peso);
    }else return;
    vec3 dx=dFdx(vMundo),dy=dFdy(vMundo);
    vec3 rx=cross(dy,n),ry=cross(n,dx);
    float det=dot(dx,rx);
    vec3 gradiente=(rx*dFdx(altura)+ry*dFdy(altura))*sign(det)/max(1.e-8,abs(det));
    n=normalize(n-peso*gradiente/max(1.,2.4*length(gradiente)));
  }
  vec3 trasluz(vec3 n,vec3 sol,float sombra){
    float luz=max(0.,-dot(n,sol));
    float densidad=ruidoFibra(vMundo.xz*2.7);
    return uLuzSol*vec3(.34,.27,.182)*luz*(.63+.37*densidad)*sombra;
  }
`

export function darTextura(fuente){
  const activo='uDetalleZona>1.5 && uColor==1. && uEpocaA==2.'
  return fuente.replace('vec3 luzSuperficie(',fibras+'\nvec3 luzSuperficie(')
    .replace(/float r\s*=\s*mix\(limites/, 'if('+activo+')fibraLocal(base,n,variacion,oclusion);\n$&')
    .replace(/vec3 directa\s*=\s*uLuzSol[^;]*;/, `$&
      if(${activo} && es(${MAT.TOLDO}.0))directa+=trasluz(n,solDir,solEn(vMundo,-n));`)
}
