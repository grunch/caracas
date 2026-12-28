import { ShaderChunk } from 'three'

// Se trabaja en lineal. El acabado transforma una sola vez la escena ya iluminada.
// Los marcadores son comunes a la fuente y al GLSL compactado por Vite.
// Curva racional por canal con extremos (0,0) y (1,1). La pendiente baja
// en las luces altas para conservar el relieve de la cal al sol.
const [ganancia, pie, hombro, medios, base] = [1.5, .25, .89, .54, .32]
export function respuestaDeLuz(x) {
  return x * (ganancia*x + pie) / (x * (hombro*x + medios) + base)
}

const respuesta=/* glsl */ `
  float luz=dot(c,vec3(.213,.715,.072));
  // El rebote depende del pigmento. El hierro negro sigue siendo negro.
  vec3 rebote=c*vec3(.07,.16,.25)*(1.-smoothstep(.03,.45,luz));
  vec3 x=c+rebote;
  vec3 claro=x*(${ganancia}*x+${pie})/(x*(${hombro}*x+${medios})+${base});
`
const aire=/* glsl */ `
  float lejania=max(0.,z-.81*uAjustes.w);
  float aire=.075*z+lejania;
  vec3 bruma=mix(vec3(.48,.70,.92),vec3(.36,.62,.87),smoothstep(750.,5000.,lejania));
  c=mix(c,bruma,uColor*hayAlgo*.54*(1.-exp(-aire/4420.)));
`
export function gradacionFisica(fuente) {
  // El RGB del destino se lee en lineal. El alfa sigue siendo el id de cubierta.
  const aces = ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;',
    'const float toneMappingExposure = 0.99;')
  return aces + gradacion(fuente, /* glsl */ `
    float luz = dot(c,vec3(.213,.715,.072));
    vec3 claro = ACESFilmicToneMapping(max(c,vec3(0.)));
  `)
}

export function gradacion(fuente, curva = respuesta) {
  return fuente
    // La línea conserva la intensidad de tinta. La fibra y las aguas se desvanecen juntas.
    .replace(/float fuerza\s*=\s*mix\(([^,]+),[^,]+,\s*uColor\);/, 'float fuerza=mix($1,0.115,uColor);')
    .replace(/c\s*\*=\s*1\.0\s*\+\s*mix\([^;]+aguas;/, 'c *= 1.0+(1.0-uColor)*(.075*fibra+.035*aguas);')
    .replace(/float luz\s*=\s*dot\(c,[^;]+;\s*vec3 claro\s*=[^;]+;/,curva)
    .replace(/float aire\s*=[^;]+;\s*c\s*=\s*mix\(c,\s*BRUMA,[^;]+;/,aire)
    // La pareja más corta acentúa el canto de la madera. Evitar el halo de
    // una fachada distante sobre la reja próxima y la doble sombra en zonas oscuras.
    .replace(/float radio\s*=\s*min\([^;]+;/,'float radio=min(12.*uCamara.w,1.8/pixel);')
    .replace(/smoothstep\(2\.0,\s*7\.0,\s*max\(abs\(salto.x\)/,'smoothstep(.92,3.2,max(abs(salto.x)')
    .replace(/contacto\(d,\s*z\)\s*\*/, 'contacto(d,z)*mix(.32,1.02,smoothstep(.025,.38,luz))*')
}

export function instalarLuz({material,U},cielo) {
  // Ya se ha evaluado el Lambert de la escena con el sol que dibuja el mapa
  // de sombras. Conservar el albedo colonial sin volver a iluminarlo con ACES.
  const anterior=material.onBeforeCompile, clave=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>clave+':luz'
  material.onBeforeCompile=function(s,r) {
    anterior.call(this,s,r)
    // En color, la componente indirecta recoge el azul del cielo. La luz
    // directa conserva el sol cálido y la tinta sigue usando el papel original.
    // El guijarro ya mezcla grises azules, ocre y barro. Conservar esa mezcla también en los bordes.
    s.fragmentShader=s.fragmentShader
      .replace(/vec3 conSol\s*=\s*\(reflectedLight\.indirectDiffuse/, '$& * mix(vec3(.76,.97,1.39), vec3(.63,.62,.76), empedrado)')
      .replace(/conSol\s*=\s*iluminarManzana\([^;]+;/,'conSol *= 1.12;')
  }
  material.needsUpdate=true
  if(!cielo)return
  const cieloMaterial=cielo.malla.material, u=cieloMaterial.uniforms
  u.uSol=U.uSol
  u.uColor_cenit.value.setHex(0x1669d9)
  u.uColor_horizonte.value.setHex(0x9cd4f8)
  u.uColor_sombraNube.value.setHex(0xb9cee9)
  cieloMaterial.fragmentShader=cieloMaterial.fragmentShader
    .replace(/float cosSol\s*=\s*dot\(d,\s*uSol\);/, /* glsl */ `$&
      c=mix(c,vec3(1.,.84,.58),uColor*.24*smoothstep(.62,1.,cosSol));`)
    .replace(/float n\s*=\s*nubosidad\(d\);/,'float n=nubosidad(d)*(1.-.21*uColor);')
  cieloMaterial.needsUpdate=true
}
