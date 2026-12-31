// Cada celda ocupa diez metros. Al minificar, usar derivadas de la coordenada
// continua, antes de fract, y reservar medio texel del nivel más grueso leído.
export const relieveVisita = /* glsl */ `
  uniform sampler2D uAtlasVisita;
  uniform float uConAtlas;
  vec4 mapaVisita(float celda, vec2 p, float huella) {
    vec2 tam = vec2(textureSize(uAtlasVisita,0));
    float lado = tam.y*.5;
    float nivel = clamp(log2(max(1.,huella*lado)),0.,log2(lado)-2.);
    float margen = exp2(ceil(nivel))*.5;
    vec2 celdaUV = vec2(mod(max(0.,celda),3.),floor(max(0.,celda)/3.));
    vec2 uv = (celdaUV*lado+margen+fract(p)*(lado-2.*margen))/tam;
    return textureLod(uAtlasVisita,uv,nivel);
  }
  void relieveVisita(inout vec3 base, inout vec3 n, inout float variacion, float celda, vec2 p, float fuerza) {
    if (uConAtlas<.5) return;
    vec3 dx = dFdx(vMundo), dy = dFdy(vMundo);
    float huella = max(length(dFdx(p)),length(dFdy(p)));
    vec4 muestra = mapaVisita(celda,p,huella);
    float peso = fuerza*step(0.,celda)*(1.-smoothstep(.06,.16,huella));
    vec3 rx = cross(dy,n), ry = cross(n,dx);
    float det = dot(dx,rx);
    vec3 gradiente = (dFdx(muestra.b)*rx + dFdy(muestra.b)*ry)*sign(det)/max(abs(det),1e-7);
    n = normalize(n - gradiente*.03*peso);
    variacion = mix(variacion,clamp(.5*variacion+.5*muestra.g,0.,1.),peso);
    base *= 1.+peso*(.32*(muestra.r-.5)-.04*muestra.a);
  }
  vec2 planoVisita(vec3 n) {
    if (abs(n.y)>.65) return vMundo.xz*.1;
    return vec2(abs(n.x)>abs(n.z)?vMundo.z:vMundo.x,vMundo.y)*.1;
  }
`
