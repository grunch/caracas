// vUv.x mide el avance sobre el frente. vUv.y va de la pared a la calzada.
// El perfil del retiro ya resuelve la rampa del acceso y los ingletes.
export function encuentro(epoca) {
  const cuneta = epoca === 1 ? '' : /* glsl */ `
    float cunetaLocal = 1.-smoothstep(.015,.10+pxBorde,abs(vUv.y-1.04));
    float pasoLocal = smoothstep(.15,.48,vUv.y)*(1.-smoothstep(.57,.85,vUv.y));
    tono *= 1.+pesoBorde*(.083*pasoLocal-.28*cunetaLocal*(.7+.3*polvoLocal));
  `
  return /* glsl */ `
  if (uDetalleZona > .5 && uColor == 1.) {
    vec2 huellaBorde = fwidth(vUv);
    float pxBorde = max(huellaBorde.x,huellaBorde.y);
    float pesoBorde = (1.-smoothstep(.04,.20,pxBorde))*(1.-smoothstep(1.10,1.54,vUv.y));
    float polvoLocal = .5+.32*sin(vUv.x*1.62)+.18*sin(3.63*vUv.x+.72*vUv.y);
    float contactoCalle = 1.-smoothstep(.015,.11+.24*polvoLocal+pxBorde,vUv.y);
    tono *= 1.-pesoBorde*contactoCalle*vec3(.27,.33,.39);
    ${cuneta}
  }
  `
}
