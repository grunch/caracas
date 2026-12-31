// El frente procedural ya conoce su altura. En un hito sin cota de cornisa
// solo se aplica el pie. No deducir el alto de un edificio de su color.
export const enlucido = /* glsl */ `
  void enlucidoLocal(inout vec3 base, vec2 p, float sem, float alero, float mascara) {
    float px = max(fwidth(p.x),fwidth(p.y));
    float cerca = mascara*(1.-smoothstep(.055,.21,px));
    float pano = sin(1.7*p.x+sem+.6*sin(p.y*2.1+sem));
    float gota = sin(6.4*p.x+2.6*sem+.42*sin(1.3*p.y+pano));
    float humedad = .51+.27*pano+.22*gota;
    float pie = 1.-smoothstep(.025,.18+.75*humedad,p.y);
    float expuesto = smoothstep(.05,.48+.21*humedad,alero);
    vec3 mancha = vec3(.29,.36,.43)*pie*(.35+.65*humedad);
    base *= 1.+cerca*(expuesto*(.065*pano+.023*gota-mancha)-.08*(1.-expuesto));
  }
`

export const frente = /* glsl */ `
  bool superficieLocal(inout vec3 base, inout vec3 n, inout float r, inout float cavidad) {
    if (uDetalleZona < .5 || uColor != 1. || vInfo.w < .5 || vTecho > .5 ||
        vFaldon.z < -.5 || vLargo < .01 || es(vInfo.z,ESTILO_RANCHO) ||
        es(vInfo.z,ESTILO_GALPON) || es(vInfo.z,ESTILO_MODERNO)) return false;
    vec2 p = vec2(vPared.x,vMundo.y-vBase);
    float alero = vInfo.w*gAltoPiso+gPretil-p.y;
    float sem = 17.*fract(vInfo.y*.0137)+13.*fract(vLargo*.731);
    float peso = gFriso*smoothstep(-.05,.04,alero);
    if (es(vInfo.z,ESTILO_PUBLICO) || es(vInfo.z,ESTILO_ECLECTICO))
      peso *= smoothstep(.8,.86,p.y);
    enlucidoLocal(base,p,sem,alero,peso);
    if (uConAtlas > .5) granoLocal(base,n,r,cavidad,p,sem,peso);
    return true;
  }
`
