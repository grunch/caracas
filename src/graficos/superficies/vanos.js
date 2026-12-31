// Retranqueo aparente en metros, sin mover la arista de la fachada.
export const profundidad = .115
const minimo = .32
export function desplazamiento(lateral, frontal) {
  return profundidad*Math.max(-1,Math.min(1,lateral/Math.max(minimo,Math.abs(frontal))))
}

const hueco = /* glsl */ `
  uniform float uDetalleZona;
  void huecoLocal(inout vec3 fondo, inout vec3 madera, vec2 q, vec2 e, float tipo,
                  float dentro, float w) {
    if (uDetalleZona < .5 || uColor != 1. || vFaldon.z < -.5 || es(tipo,VIDRIERA) ||
        dentro < .001 || w > .10) return;
    float cerca = 1.-smoothstep(.018,.10,w);
    vec3 vista = normalize(cameraPosition-vMundo);
    vec3 n = normalize(vNormalMundo);
    vec2 lateral = vec2(dot(vista.xz,vec2(n.z,-n.x)),vista.y);
    vec2 giro = clamp(lateral/max(${minimo},abs(dot(vista,n))),-1.,1.);
    vec2 tras = q - giro*${profundidad};
    vec2 borde = e-abs(q);
    // La jamba, el dintel y el alféizar están dentro de la máscara original.
    float pared = 1.-lleno(caja(tras,e),w);
    float sombra = 1.-smoothstep(.01,.14+w,min(borde.x,e.y-q.y));
    float luz = smoothstep(.0,.12,borde.x);
    vec3 retorno = mix(vec3(.105,.066,.041),vec3(.32,.225,.14),luz);
    if (!es(tipo,PUERTA)) retorno += .13*(1.-smoothstep(.0,.08,e.y+q.y));
    vec3 interior = fondo;
    if (uDetalleZona > 1.5) {
      // Segundo plano de los huecos abiertos, detrás de postigos y rejas existentes.
      vec2 fondoQ = tras - .07*giro;
      float hoja = smoothstep(.60,.68,abs(fondoQ.x)/max(.01,e.x));
      float ranura = barras(fondoQ.y,.105,.015,w)*detalle(.105,w);
      interior = mix(fondo*.62,madera*(.41-.18*ranura),hoja);
    }
    fondo = mix(fondo,mix(interior,retorno,pared)*(.97-.41*sombra),cerca);
    madera *= 1.-cerca*(.39*sombra+.26*pared);
  }
`

export function integrarVanos(shader) {
  return shader.replace(/void\s+vano\s*\(/, hueco+'\n$&')
    .replace(/* glsl */ `c = mix(c, mix(adentro, cerradoColor, cerrado), dentro);`,
      'huecoLocal(adentro,cerradoColor,q,e,tipo,dentro,w);\n$&')
}
