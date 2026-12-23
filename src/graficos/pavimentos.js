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

// Solo los fragmentos del núcleo de 1936 entre esquinas verificadas. No se prolongan
// hasta el rótulo cuando falta un eje. Ver docs/firmes-1936.md.
const fuente1919 = 'https://benemeritojuanvicentegomez.blogspot.com/2015/03/obras-publicas-del-gral-juan-vicente.html'
const obra = (a, b, puntos, piedra = false, hasta = 7) => ({
  esquinas: [a, b], fuente: fuente1919,
  tramos: tramos(puntos, piedra, fuente1919).map(t => ({ ...t, hasta, obra: true })),
})
export const OBRAS_1919 = [
  obra('El Coliseo', 'Corazón de Jesús', [[9789.6,7401.7],[9805,7404.7],[10006,7452.6],[10029,7459.9]]),
  obra('Corazón de Jesús', 'Perico', [[10029,7459.9],[10050.8,7465.3],[10070.3,7467.1],[10252,7500.9],[10311.8,7513.7]]),
  obra('Perico', 'San Lázaro', [[10311.8,7513.7],[10291.8,7611.6],[10276.7,7697.6],[10266.3,7774.7]]),
  obra('San Roque', 'El Rosario', [[10155.7,8330.1],[9934,8269.3]]),
  obra('Maderero', 'Puente Nuevo', [[8052.7,8197.4],[8033.4,8192.9],[7859,8153.5],[7781.1,8133.8]]),
  obra('Aserradero', 'El Silencio', [[7991.1,7265.2],[7965.7,7261.5],[7944.7,7258.2],[7938.2,7256.8]], true, 6),
]
const obras = OBRAS_1919.flatMap(t => t.tramos)

// Avenidas de El Paraíso en Cilento, p. 97. Tramo interpretado sobre
// la avenida rotulada frente al ministerio, sin prolongarlo al puente.
export const ASFALTO_PARAISO = tramos([[7230,10203],[7420,10182],[7720,10150]], false,
  'https://acading.org.ve/wp-content/uploads/2023/02/LIBRO_INFRAESTRUCTURA_PET_Y_COMUNICACIONES_SIGLO_XIX_y_XX_ALFREDO_CILENTO.pdf#page=99'
).map(t => ({ ...t, asfalto: true }))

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

// Los tramos por zona. Cada recuadro (centro y medio lado, en píxeles del plano) deja fuera
// el resto de la hoja y ninguno pisa a otro, así que en cada punto rige un solo lote.
export const LOTES = [
  { centro:[8160,5030], medio:[180,210], tramos:PAVIMENTOS.filter(t=>t.piedra) },
  { centro:[9120,6720], medio:[255,250], tramos:PAVIMENTOS.filter(t=>!t.piedra) },
  { centro:[10040,7860], medio:[300,490], tramos:obras.filter(t=>t.a[0]>9000) },
  { centro:[7900,8160], medio:[170,60], tramos:obras.filter(t=>t.a[0]<9000 && !t.piedra) },
  { centro:[7964,7260], medio:[40,20], tramos:obras.filter(t=>t.hasta===6), hasta:6 },
  { centro:[7475,10177], medio:[255,40], tramos:ASFALTO_PARAISO },
]
export const TRAMOS = LOTES.flatMap(l=>l.tramos)

const claseDe = ({piedra,obra,asfalto}) => asfalto ? 4 : (obra?2:0)+Number(piedra)
const vec4 = n => 'vec4('+n.map(v=>v.toFixed(1)).join(',')+')'
const tabla = (nombre,filas) => `const vec4 ${nombre}[${filas.length}] = vec4[](${filas.map(vec4).join(',')});`

// Una tabla y un bucle, no una llamada escrita por tramo. El render por software (el de la CI)
// recorre todas las ramas en cada píxel de la hoja: treinta copias en línea se pagaban aunque
// el punto estuviera lejos de todas. El bucle vacío sí se lo salta (#663).
const tablaTramos = `
  ${tabla('TRAMO_EJE', TRAMOS.map(({a,b})=>[...a,...b]))}
  ${tabla('TRAMO_FIRME', TRAMOS.map(t=>[t.ancho/2,claseDe(t),...t.extremos.map(Number)]))}`
const elegirLote = LOTES.map(({centro:[x,y],medio:[mx,my],tramos,hasta},i) => {
  const desde = LOTES.slice(0,i).reduce((n,l)=>n+l.tramos.length,0)
  const epoca = hasta ? `epoca<${(hasta-.5).toFixed(1)} && ` : ''
  return `if(${epoca}abs(q.x-${x}.)<${mx}. && abs(q.y-${y}.)<${my}.) lote=ivec2(${desde},${desde+tramos.length});`
}).join('\n    else ')

const calles = /* glsl */ `
  float granoPiso(vec2 p){return azar(dot(p,vec2(13.14,71.31)));}
  ${tierra}
  ${GLSL_EMPEDRADO}
  ${tablaTramos}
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
    float deTierra=epoca<4.5?cerca*calle.x*(1.-empedrado):0.;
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
    if(dePiedra>0.) base=mix(base,guijarros(EMPEDRADO,p,px,distanciaAlEje),dePiedra);
    if(epoca<4.5 || cerca<=0.) return base;
    vec2 q=p/uMetro+uPlaza;
    vec4 mejor=vec4(0.);
    ivec2 lote=ivec2(0);
    ${elegirLote}
    for(int i=lote.x;i<lote.y;i++) {
      vec4 eje=TRAMO_EJE[i], firmeTramo=TRAMO_FIRME[i];
      tramoPiso(q,eje.xy,eje.zw,firmeTramo.x,firmeTramo.y,bvec2(firmeTramo.zw),mejor);
    }
    if(mejor.w<=0.)return base;
    vec2 uv=mejor.xy;
    float polvo=granoPiso(floor(p*9.));
    vec3 firme=vec3(.48,.435,.36)*(.93+.12*polvo);
    if(mejor.z>3.5){
      float grano=(polvo-.5)*(1.-smoothstep(.025,.09,px));
      firme=vec3(.285,.278,.264)*(1.+.09*grano);
    } else if(mejor.z>2.5){
      firme=guijarros(EMPEDRADO,p,px,abs(uv.y));
    } else if(mejor.z>1.5){
      float junta=abs(fract(uv.x/3.)-.5)*3.;
      float marca=(1.-smoothstep(.01,.025+px,junta))*(1.-smoothstep(.04,.14,px));
      firme=CEMENTO*(1.+.06*(polvo-.5)*(1.-smoothstep(.02,.08,px))-.14*marca);
    } else if(mejor.z>.5){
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
    if (es(${MAT.MACADAM}.0)) {
      float grava = azar2(floor(vMundo.xz * 10.0)) - .5;
      tono *= 1.0 + detallePiso * .33 * grava * (1.0 - smoothstep(.03,.1,anchoPixel));
    }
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
