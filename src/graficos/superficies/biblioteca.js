import { claros } from './claros.js'
import { sombraVano } from './red.js'
import { contacto } from '../personas/contacto.js'
import { enlucido, frente } from './friso.js'
import { damero } from './damero.js'
import { MAT } from '../../hitos/lienzo.js'

// Periodo transversal y longitudinal en metros. El relieve es una altura óptica.
export const familias = {
  cal:    { celda:0, metros:[2.8,2.8], relieve:.004, pigmento:.36, cavidad:.08 },
  teja:   { celda:1, metros:[2.2,3.2], relieve:.018, pigmento:.31, cavidad:.15 },
  madera: { celda:2, metros:[.44,2.4], relieve:.0014, pigmento:.46, cavidad:.14 },
  piedra: { celda:3, metros:[.9,.9], relieve:.002, pigmento:.28, cavidad:.09 },
  hoja:   { celda:4, metros:[.8,.8], relieve:.001, pigmento:.22, cavidad:.06 },
}

const paso = .618034
export const fase = id => id*paso - Math.floor(id*paso)
export function receta(nombre) {
  const { celda, metros, relieve, pigmento, cavidad } = familias[nombre]
  return celda+'.0, vec2('+metros.join(',')+'), vec3('+[relieve,pigmento,cavidad].join(',')+')'
}

export const biblioteca = /* glsl */ `
  #define SUPERFICIES_ZONA
  void muestrearPieza(inout vec3 base, inout vec3 n, inout float r, inout float oclusion,
                      vec2 local, float id, float peso, float celda, vec2 metros, vec3 respuesta) {
    vec2 p = local/metros + fract(id*${paso});
    float huella = max(length(dFdx(p)),length(dFdy(p)));
    vec4 m = mapaVisita(celda,p,huella);
    // El grano más fino tiene 64 muestras por periodo.
    peso *= 1.-smoothstep(.008,.032,huella);
    vec3 dx = dFdx(vMundo), dy = dFdy(vMundo);
    vec3 rx = cross(dy,n), ry = cross(n,dx);
    float det = dot(dx,rx);
    vec3 pendiente = (dFdx(m.b)*rx+dFdy(m.b)*ry)*sign(det)/max(abs(det),1e-7);
    n = normalize(n-pendiente*respuesta.x*peso);
    base *= 1.+peso*respuesta.y*(m.r-.5);
    r = mix(r,m.g,.65*peso);
    oclusion = 1.-peso*respuesta.z*m.a;
  }
`

const cal = biblioteca + enlucido + /* glsl */ `
  void granoLocal(inout vec3 base, inout vec3 n, inout float r, inout float cavidad,
                  vec2 p, float sem, float peso) {
    muestrearPieza(base,n,r,cavidad,p,sem,peso,${receta('cal')});
  }
`

export const superficiesCiudad = cal + frente
export const superficiesHito = cal + contacto + /* glsl */ `
  ${damero}
  bool superficieLocal(inout vec3 base, inout vec3 n, inout float r, inout float cavidad) {
    if (uDetalleZona < .5 || uColor != 1.) return false;
    ${sombraVano}
    ${claros}
    bool losa = es(${MAT.LOSA}.0) && n.y > .9;
    if (losa || es(${MAT.TIERRA_PLAZA}.0)) {
      if (losa) losasPlaza(base,r,cavidad);
      if (uDetalleZona > 1.5 && uConAtlas > .5) {
        // La misma celda de grano irregular a dos escalas. Conservar las
        // juntas, el borde de la jardinera y la sombra de las suelas.
        float poro = 1.;
        vec2 p = vMundo.xz;
        muestrearPieza(base,n,r,poro,p,0.,1.,3.,losa ? vec2(1.45) : vec2(2.3),
          losa ? vec3(.003,.56,.13) : vec3(.009,.86,.19));
        cavidad *= poro;
      } else if (!losa) return false;
      if (losa) cavidad *= contactoPlaza(vUv,vMundo);
      return true;
    }

    if (es(${MAT.CAL}.0) && abs(n.y) < .18) {
      vec2 p = vec2(dot(vMundo.xz,vec2(n.z,-n.x)),vAlto);
      float sem = dot(vColor,vec3(7.,13.,23.))+n.x*2.+n.z;
      enlucidoLocal(base,p,sem,10.,1.);
      if (uConAtlas > .5) granoLocal(base,n,r,cavidad,p,sem,1.);
      return true;
    }
    if (uConAtlas < .5) return false;
    if (es(${MAT.LISTON}.0) && vUv.y < .5) {
      float id = floor(vUv.x*.25);
      muestrearPieza(base,n,r,cavidad,vec2(vUv.y,vUv.x-4.*id),id,1.,${receta('madera')});
      return true;
    }
    return false;
  }
`
