// Las dos huellas de un cuadrante de jardineras.poligonos, reflejadas en los ejes.
// La distancia solo interesa en el exterior, junto al bordillo de 16 cm de radio.
export const damero = /* glsl */ `
  float distanciaJardin(vec2 p) {
    float a = max(max(6.-p.x,p.y-35.),dot(p-vec2(6.,13.),normalize(vec2(22.,-23.))));
    float b = max(max(6.-p.y,p.x-36.),dot(p-vec2(14.,6.),normalize(vec2(-1.,1.))));
    return min(min(a,b),min(42.-p.x,40.-p.y));
  }

  void losasPlaza(inout vec3 base, inout float r, inout float cavidad) {
    vec2 p = abs(vUv);
    vec2 px = max(fwidth(vUv),vec2(.0001));
    float huella = max(px.x,px.y);
    float cerca = 1.-smoothstep(.08,.46,huella);
    float margen = distanciaJardin(p);
    float contacto = 1.-smoothstep(.14,.36+huella,margen);
    float paso = 1.-smoothstep(1.,3.2,min(min(p.x,p.y),.7071*abs(p.x-p.y)));
    cavidad = 1.-.24*contacto*cerca;
    r = mix(r,.23,cerca*paso*.64);
    if (uEpocaA < 3.5) return;

    // Centros impares, periodo 2 m. Filtrar cada eje y llevar el contraste
    // a su media antes de que quepa una pieza entera en un píxel.
    vec2 celda = floor(vUv*.5);
    vec2 borde = 1.-abs(mod(vUv,2.)-1.);
    vec2 cobertura = smoothstep(vec2(0.),px*.65,borde);
    float signo = mod(celda.x+celda.y,2.)-.5;
    float oscuro = .5+signo*cobertura.x*cobertura.y*(1.-smoothstep(.28,1.4,huella));
    float semilla = azar2(celda+vec2(45.,41.))-.5;
    float junta = 1.-min(smoothstep(.004,.016+px.x,borde.x),smoothstep(.004,.016+px.y,borde.y));
    float fino = 1.-smoothstep(.012,.09,huella);
    base *= mix(vec3(1.),vec3(.61,.63,.71),oscuro);
    base *= 1.+.14*semilla*cerca-.25*junta*fino+.035*paso*cerca;
    r = clamp(r+.42*semilla*cerca+.22*junta*fino,0.,1.);
  }
`
