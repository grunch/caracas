import { MAT } from '../hitos/lienzo.js'
import { GLSL_EMPEDRADO } from './empedrado.js'

// Ejes del plano DCN en píxeles. Sólo se ilustra el núcleo libre de 4 m
// de calles-1936.json. La clase de firme es una inferencia de zona.
const tramos = (puntos, piedra, fuente) => puntos.slice(1).map((b,i) => ({
  a:puntos[i], b, extremos:[i===0,i===puntos.length-2], piedra, fuente, ancho:4, desde:5, hasta:7, confianza:'interpretación',
}))
export const PAVIMENTOS = [
  ...tramos([[8053.8,5164.5],[8073.4,5014.1],[8087.5,4892.5]],true,'1930-facebook-calle-real-la-pastora'),
  ...tramos([[8137.6,5181.2],[8153.3,4915.4],[8155.6,4897.2],[8292.8,4910.3]],true,'1892-pinterest-la-pastora'),
  ...tramos([[9141.7,6489.8],[9102.8,6660.5],[9091.8,6726.7],[9081.3,6750.5],[9041.7,6955.8]],false,'1930-pinterest-calle-comercial-con-tranvia'),
  ...tramos([[8892.1,6721.7],[9081.3,6750.5],[9346.9,6800]],false,'1930-pinterest-calle-comercial-con-tranvia'),
]

export function coordenadasDeTramo({a,b},p) {
  const x=b[0]-a[0], z=b[1]-a[1], l=Math.hypot(x,z)
  const u=p[0]-a[0], v=p[1]-a[1], s=(x*u+z*v)/l
  return s<0 || s>l+1e-6 ? null : [s*.5+0,(x*v-z*u)/l*.5+0]
}

const tierra = /* glsl */ `
  vec3 tierraPisada(vec3 base,vec2 p,float px,float eje) {
    float rodadura = 1.-smoothstep(.035,.095+px,abs(abs(eje)-.65));
    float barro = 1.-smoothstep(.05,.58,granoPiso(floor(p*.9))+.18*granoPiso(floor(p*4.)));
    float grava = smoothstep(.89,1.,granoPiso(floor(p*18.)))*(1.-smoothstep(.02,.08,px));
    return base*(.95+.12*granoPiso(floor(p*6.))-.15*rodadura-.18*barro+.23*grava);
  }`

const seg = ({a,b,ancho,piedra,extremos}) =>
  'tramoPiso(q,vec2('+a.map(n=>n.toFixed(1))+'),vec2('+b.map(n=>n.toFixed(1))+'),'+(ancho/2).toFixed(1)+','+(piedra?'1.':'0.')+',bvec2('+extremos.join(',')+'),mejor);'

const calles = /* glsl */ `
  float granoPiso(vec2 p){return azar(dot(p,vec2(13.14,71.31)));}
  ${tierra}
  ${GLSL_EMPEDRADO}
  void tramoPiso(vec2 q, vec2 a, vec2 b, float radio, float clase, bvec2 extremos, inout vec4 mejor) {
    vec2 dir = normalize(b-a);
    vec2 p = (q-a) * uMetro;
    float s = dot(p,dir), t = dot(p,vec2(-dir.y,dir.x));
    float largo=length(b-a)*uMetro;
    // Remate circular en cada unión, para cubrir también el exterior del giro.
    float borde=min(extremos.x?s:.85,extremos.y?largo-s:.85);
    float lateral=length(vec2(t,s-clamp(s,0.,largo)));
    float peso = smoothstep(0.,.85,borde)*(1.-smoothstep(radio-.35,radio,lateral));
    if(peso>mejor.w) mejor=vec4(s,t,clase,peso);
  }
  vec3 firmeDeCalle(vec3 base,float epoca,vec2 calle,float agua) {
    vec2 p=vMundo.xz;
    float px=length(fwidth(p));
    float cerca=(1.-smoothstep(.08,.33,px))*(1.-agua)*(1.-planoViejo);
    if(uColor<=0.) return base;
    if(epoca<4.5) {
      float deTierra=cerca*calle.x*(1.-empedrado);
      if(deTierra>0.) base=mix(base,tierraPisada(base,p,px,distanciaAlEje),deTierra);
      if(cemento*cerca>0.) {
        // Juntas estimadas. La irregularidad fina se pierde antes de que forme bandas.
        vec2 uv=mat2(.985,-.174,.174,.985)*p/3.;
        vec2 junta=abs(fract(uv)-.5)*3.;
        float borde=1.-smoothstep(.008,.022+px,min(junta.x,junta.y));
        float grano=granoPiso(floor(p*12.))-.5;
        base*=1.+cemento*cerca*(.055*grano*(1.-smoothstep(.025,.08,px))-.13*borde*(1.-smoothstep(.04,.14,px)));
      }
      float dePiedra=empedrado*(1.-agua)*(1.-planoViejo);
      return dePiedra>0.?mix(base,guijarros(EMPEDRADO,p,px,distanciaAlEje),dePiedra):base;
    }
    if(cerca<=0.) return base;
    vec2 q=p/uMetro+uPlaza;
    vec4 mejor=vec4(0.);
    if(abs(q.x-8160.)<180. && abs(q.y-5030.)<210.) {
      ${PAVIMENTOS.filter(t=>t.piedra).map(seg).join('\n')}
    } else if(abs(q.x-9120.)<255. && abs(q.y-6720.)<250.) {
      ${PAVIMENTOS.filter(t=>!t.piedra).map(seg).join('\n')}
    }
    if(mejor.w<=0.)return base;
    vec2 uv=mejor.xy;
    float polvo=granoPiso(floor(p*9.));
    vec3 firme=vec3(.48,.435,.36)*(.93+.12*polvo);
    if(mejor.z>.5){
      // Piedra con hiladas irregulares orientadas según la calle y una cuneta central.
      vec2 losa=uv/vec2(.29,.21);
      losa.x+=granoPiso(vec2(floor(losa.y),2.));
      vec2 junta=abs(fract(losa)-.5);
      float piedra=1.-smoothstep(.39-px,.49+px,length(pow(junta*2.,vec2(3.)))*.5);
      float desgaste=granoPiso(floor(losa));
      float cuneta=1.-smoothstep(.04,.19+px,abs(uv.y));
      vec3 roca=mix(vec3(.31,.275,.22),vec3(.625,.585,.5),desgaste);
      firme=mix(firme,mix(vec3(.235,.205,.17),roca,piedra),1.-smoothstep(.04,.19,px));
      firme*=1.-.29*cuneta;
    }
    return mix(base,firme,mejor.w*cerca*smoothstep(4.5,5.,epoca));
  }`

const detalleHito = /* glsl */ `
  vec3 acabadoHito(vec3 tono, float anchoPixel, float detallePiso,
                   bool estipite, bool frondas, bool camino, bool balasto) {
    float faseAnillos = vMundo.y * 4.2;
    float anillos = 1.0 - smoothstep(.18, .5, fwidth(faseAnillos));
    if (estipite)
      tono *= 1.0 - detallePiso * .38 * anillos * smoothstep(.75,.97,fract(faseAnillos));
    if (frondas) {
      float foliolo=sin(dot(vMundo.xz,vec2(18.,15.))+vMundo.y*11.);
      tono *= 1.0 + detallePiso * (.28 + .46*foliolo);
    }
    if (camino)
      tono = mix(tono, tierraPisada(tono, vMundo.xz, anchoPixel, 1.6), detallePiso);
    if (balasto)
      tono *= 1.0 + detallePiso * .38 * (azar2(floor(vMundo.xz * 13.0)) - .5);
    return tono;
  }
  float juntaDeLosa(float anchoPixel, float detallePiso) {
    vec2 bordeLosa = abs(fract(vUv / .9) - .5);
    float juntaLosa = smoothstep(.47 - anchoPixel, .5, max(bordeLosa.x, bordeLosa.y));
    return 1. - detallePiso * .28 * juntaLosa;
  }
`

function hitos(material) {
  const tierraHito = tierra.replaceAll('granoPiso','azar2')
  material.defines.PAVIMENTOS = 1
  material.fragmentShader=material.fragmentShader
    .replace('void main() {',tierraHito+detalleHito+'\nvoid main() {')
    .replace(/* glsl */ `vec3 tono = vColor;`, /* glsl */ `vec3 tono = vColor;
    float anchoPixel = length(fwidth(vMundo.xz));
    float detallePiso = uColor * (1.0 - smoothstep(.06, .31, anchoPixel));
    tono = acabadoHito(tono, anchoPixel, detallePiso, es(${MAT.ESTIPITE}.0),
      es(${MAT.FRONDAS}.0), es(${MAT.CAMINO}.0), es(${MAT.BALASTO}.0));
    `)
}

export function instalarPavimentos({material}) {
  const anterior=material.onBeforeCompile, clave=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>clave+':pavimentos'
  material.onBeforeCompile=function(s,renderer) {
    anterior.call(this,s,renderer)
    s.fragmentShader=s.fragmentShader.replace('vec3 sueloColor(',calles+'\nvec3 sueloColor(')
      .replace('return mix(campo,', 'c = firmeDeCalle(c,epoca,calle,s.r); return mix(campo,')
  }
  material.needsUpdate=true
  return { hitos }
}
