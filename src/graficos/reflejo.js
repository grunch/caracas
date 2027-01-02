import { MAT } from '../hitos/lienzo.js'

export const RUGOSIDAD = Object.freeze({
  hierro: [.43,.74], bronce: [.36,.68], losa: [.68,.92],
  zinc: [.29,.66], cemento: [.72,.98],
  cal: [.80,.99], teja: [.62,.97], piedra: [.56,.96], empedrado: [.42,.98],
  madera: [.55,.85], vidrio: [.12,.32], lona: [.82,.98], tierra: [.9,1],
})
const rango = nombre => 'vec2('+RUGOSIDAD[nombre].map(x=>x.toFixed(2)).join(',')+')'
const es = nombre => 'es('+MAT[nombre]+'.0)'

// En la carpintería el vidrio tiene un tono frío. El marco y los postigos siguen
// siendo madera. Conservar el material histórico del suelo en cada época.
export const reflejoDeHito = /* glsl */ `
  // La celda del atlas de relieve, o -1. Tejas, madera y sillares ya traen su dibujo.
  float celdaHito() {
    if (${es('TIERRA_PLAZA')} || ${es('PIEDRA')} || ${es('CAMINO')}) return 3.;
    if (${es('CAL')} || ${es('LISO')}) return 0.;
    return -1.;
  }
  vec2 acabadoHito(vec3 tonoBase) {
    if (${es('COPA_PLAZA')}) return vec2(.76,.94);
    if (${es('TEJA')}) return ${rango('teja')};
    if (${es('VANO')}) return tonoBase.b>tonoBase.r ? ${rango('vidrio')} : ${rango('madera')};
    if (${es('MADERA')}) return ${rango('madera')};
    if (${es('LISTON')}) {
      float uso = uDetalleZona > .5 ? .06 * (azar2(vec2(floor(vUv.x*.25),7.))-.5) : 0.;
      return ${rango('madera')} + vec2(uso);
    }
    if (${es('HIERRO')}) return ${rango('hierro')};
    if (${es('BRONCE')}) return ${rango('bronce')};
    if (${es('BASE_PETREA')}) return ${rango('piedra')};
    if (${es('LOSA')}) return ${rango('losa')};
    if (${es('CRISTAL')}) return ${rango('vidrio')};
    if (${es('TOLDO')} || ${es('LONA')}) return ${rango('lona')};
    if (${es('TIERRA_PLAZA')} || ${es('TIERRA')} || ${es('JARDIN')}) return ${rango('tierra')};
    if (${es('PIEDRA')} || ${es('SILLAR')} || ${es('CAMINO')}) return ${rango('piedra')};
    if (${es('AGUA')}) return vec2(.16,.32);
    return ${rango('cal')};
  }
`

export const acabadoCiudad = /* glsl */ `
  // Solo las paredes: el empedrado, las tejas y las azoteas ya traen su dibujo.
  float celdaCiudad(float piso, float techo) {
    return piso>.5 || techo>.5 ? -1. : 0.;
  }
  vec2 acabadoCiudad(float piso, float cubierta, float adoquin) {
    if (piso>.5) return mix(${rango('tierra')},${rango('empedrado')},adoquin);
    if (cubierta > CUB_VOLADA - 0.5) cubierta -= CUB_VOLADA;
    if (es(cubierta, CUB_ALERO)) return ${rango('madera')};
    if (es(cubierta, CUB_ZINC)) return ${rango('zinc')};
    if (es(cubierta, CUB_AZOTEA)) return ${rango('cemento')};
    if (es(cubierta, CUB_TEJA)) return ${rango('teja')};
    return ${rango('cal')};
  }
`

// Dieléctricos. GGX con visibilidad Smith correlacionada y Fresnel de Schlick.
// El mapa de sombras afecta la luz directa. El reflejo del cielo sigue en sombra.
export const reflejo = /* glsl */ `
  uniform float uReflejos;
  float fresnelVisita(float coseno) {
    return .04+.96*pow(clamp(1.-coseno,0.,1.),5.);
  }
  float especularGGX(vec3 n, vec3 v, vec3 l, float nv, float nl, float r) {
    vec3 h = (l+v)*inversesqrt(max(dot(l+v,l+v),.00001));
    float nh = clamp(dot(n,h),0.,1.);
    float a2 = r*r*r*r;
    float d = 1.-nh*nh*(1.-a2);
    float dist = .31831*a2/max(d*d,1e-8);
    float gv = nl*sqrt(nv*nv*(1.-a2)+a2);
    float gl = nv*sqrt(nl*nl*(1.-a2)+a2);
    return dist*.5*fresnelVisita(dot(v,h))/max(gv+gl,.0001);
  }
  vec3 luzSuperficie(vec3 base, vec3 n, vec3 v, vec3 solDir, float sombra, vec2 limites, float celda, vec2 p, float fuerza) {
    float variacion = .5+.23*sin(vMundo.x*1.21+vMundo.z*.76)+.20*cos(vMundo.y*2.1-vMundo.z*.93);
    float oclusion = 1.;
#ifdef SUPERFICIES_ZONA
    if (!superficieLocal(base,n,variacion,oclusion))
#endif
    { relieveVisita(base,n,variacion,celda,p,fuerza); }
    float r = mix(limites.x,limites.y,variacion);
    float nl = max(dot(n,solDir),0.);
    float nv = clamp(dot(n,v),.001,1.);
#ifdef SOMBRAS_PASEO
    if ((es(${MAT.LOSA}.0) || es(${MAT.TIERRA_PLAZA}.0)) && n.y > .9 && uColor == 1.)
      sombra = min(sombra,sombraActor(vMundo,solDir,uDetalleZona));
#endif
    vec3 directa = uLuzSol * nl * sombra;
    vec3 hemisferio = mix(uTierraColor,uCieloColor,.5+.5*n.y);
    vec3 cavidad = vec3(oclusion);
#ifdef SUPERFICIES_ZONA
    // El cubo de cielo se calculó al aire libre. A pie, quitar parte de
    // ese relleno donde el mapa de sol ya registra un obstáculo.
    if (uDetalleZona > 1.5 && uColor == 1.) {
      float cerca = 1.-smoothstep(22.,70.,distance(vMundo,cameraPosition));
      vec3 ambienteLocal = mix(vec3(.49,.55,.65),vec3(.78,.80,.82),sombra);
      cavidad *= mix(vec3(1.),ambienteLocal,cerca);
    }
#endif
    vec3 difusa = base*.96*(cieloFiltrado(n,1.)*cavidad+(directa+hemisferio*cavidad)*.31831);
    vec3 rebote = normalize(mix(reflect(-v,n),n,r*r));
    float f = .04+(fresnelVisita(nv)-.04)*(1.-r);
    vec3 brillos = directa*especularGGX(n,v,solDir,nv,nl,r) + cieloFiltrado(rebote,r)*f*cavidad;
    return difusa + brillos*uReflejos;
  }
`
