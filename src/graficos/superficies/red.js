import { MAT } from '../../hitos/lienzo.js'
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
export const sombraVano=/* glsl */ `
#if defined(SEDES) && defined(ENSAYO_EPOCAS)
    if(uDetalleZona>.5 && uColor==1. && es(${MAT.VANO}.0) && vUv.y>=0.) {
      // El estudio marca los arcos con un desplazamiento de dos. Los
      // barandales tienen coordenadas negativas. Conservar la tracería.
      vec2 apertura=vec2(vUv.x,vUv.y>1.5?vUv.y-2.:vUv.y);
      float pxMarco=max(fwidth(apertura.x),fwidth(apertura.y));
      float ladoMarco=min(apertura.x,1.-apertura.x);
      float dintelMarco=vUv.y>1.5?1.:1.-apertura.y;
      float sombraDelMarco=1.-smoothstep(.012,.084+pxMarco,min(ladoMarco,dintelMarco));
      float perfil=1.-smoothstep(.006,.048,pxMarco);
      base*=1.-.25*perfil*sombraDelMarco;
    }
#endif
`
