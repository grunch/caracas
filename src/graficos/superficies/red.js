// El visor ya resolvió el firme de la época. La rugosidad no mueve
// bordillos ni modifica la capa de agua o la tinta del plano.
const grano = /* glsl */ `
    if (esSuelo>.5 && uDetalleZona>.5 && uColor==1.) {
      float tapado = planoViejo*(1.-modernasActivas(epoca));
      float seco = ciudad*(1.-enSuelo.r)*(1.-tapado);
      float duro = max(cemento,empedrado);
      float peso = max(calle.x,duro)*seco*(1.-smoothstep(.025,.115,pxMundo));
      vec2 p = vMundo.xz;
      float polvo = .5+.28*sin(p.x*2.76+p.y*.94)+.22*cos(p.y*6.21-p.x*1.57);
      float arido = sin(p.x*59.+p.y*13.)*sin(p.y*63.-p.x*29.);
      float fino = 1.-smoothstep(.008,.036,pxMundo);
      enColor *= 1.+peso*(.16*(polvo-.5)+mix(.16,.08,duro)*arido*fino);
      enColor *= mix(vec3(1.),vec3(.96,.88,.76),calle.y*peso*polvo);
    }
`
export function extenderFirme(programa) {
  return programa.replace(/enColor\s*=\s*sueloColor\([^;]+;/,'$&'+grano)
}
