// Se trabaja en lineal. El acabado transforma una sola vez la escena ya iluminada.
// Los marcadores son comunes a la fuente y al GLSL compactado por Vite.
const respuesta=/* glsl */ `
  float luz=dot(c,vec3(.213,.715,.072));
  float sombra=1.-smoothstep(.03,.45,luz);
  vec3 rebote=vec3(.019,.023,.034)*sombra;
  vec3 expuesta=c*mix(vec3(1.12,1.13,1.18),vec3(1.02,1.,.965),luz);
  vec3 claro=expuesta+rebote+.52*c*(1.-c)*(luz-vec3(.42,.39,.36));
  claro=mix(claro,vec3(1.),.015*smoothstep(.64,1.,luz));
`
const aire=/* glsl */ `
  float lejania=max(0.,z-.81*uAjustes.w);
  float aire=.075*z+lejania;
  vec3 bruma=mix(vec3(.69,.779,.855),vec3(.574,.706,.79),smoothstep(750.,5000.,lejania));
  c=mix(c,bruma,uColor*hayAlgo*.61*(1.-exp(-aire/4420.)));
`
export function gradacion(fuente) {
  return fuente
    .replace(/float luz\s*=\s*dot\(c,[^;]+;\s*vec3 claro\s*=[^;]+;/,respuesta)
    .replace(/float aire\s*=[^;]+;\s*c\s*=\s*mix\(c,\s*BRUMA,[^;]+;/,aire)
    // La pareja más corta acentúa el canto de la madera. Evitar el halo de
    // una fachada distante sobre la reja próxima y la doble sombra en zonas oscuras.
    .replace(/float radio\s*=\s*min\([^;]+;/,'float radio=min(12.*uCamara.w,1.8/pixel);')
    .replace(/smoothstep\(2\.0,\s*7\.0,\s*max\(abs\(salto.x\)/,'smoothstep(.92,3.2,max(abs(salto.x)')
    .replace(/contacto\(d,\s*z\)\s*\*/, 'contacto(d,z)*mix(.35,.9,smoothstep(.025,.35,luz))*')
}

export function instalarLuz({material,U},cielo) {
  // Ya se ha evaluado el Lambert de la escena con el sol que dibuja el mapa
  // de sombras. Conservar el albedo colonial sin volver a iluminarlo con ACES.
  const anterior=material.onBeforeCompile, clave=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>clave+':luz'
  material.onBeforeCompile=function(s,r) {
    anterior.call(this,s,r)
    s.fragmentShader=s.fragmentShader.replace(/conSol\s*=\s*iluminarManzana\([^;]+;/,'conSol *= 1.12;')
  }
  material.needsUpdate=true
  if(!cielo)return
  const cieloMaterial=cielo.malla.material, u=cieloMaterial.uniforms
  u.uSol=U.uSol
  u.uColor_cenit.value.setHex(0x478bd1)
  u.uColor_horizonte.value.setHex(0xf4e9d4)
  u.uColor_sombraNube.value.setHex(0xd2dce6)
  cieloMaterial.fragmentShader=cieloMaterial.fragmentShader
    .replace(/float n\s*=\s*nubosidad\(d\);/,'float n=nubosidad(d)*(1.-.34*uColor);')
  cieloMaterial.needsUpdate=true
}
