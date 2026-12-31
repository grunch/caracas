// Variaciones interpretativas del mercado. Los pasos no modifican el trazado ni las colisiones.
export const mercado = /* glsl */ `
  vec3 tierraDePlaza(vec3 base) {
    vec2 p = vUv;
    float suelo = granoCal(p*.23+vec2(125.,124.))-.5;
    float polvo = granoCal(p*1.56+173.)-.5;
    float borde = smoothstep(29.,39.,max(abs(p.x),abs(p.y)));
    float eje = min(abs(p.x)*.75,abs(p.y)*1.3);
    float senda = 1.-smoothstep(1.,5.2,eje+1.2*suelo+.34*polvo);
#ifdef ENSAYO_EPOCAS
    if (uDetalleZona > .5 && uEpocaA < 3.) {
      // La misma cuadrícula y exclusiones que los puestos de plaza-bolivar.
      vec2 sector = floor(p/vec2(6.6,8.)+.5);
      vec2 d = abs(p-sector*vec2(6.6,8.));
      if (abs(sector.x)<=4. && abs(sector.x)>.5 && abs(sector.y)<=3.
          && mod(sector.x+sector.y+12.,7.)>.5) {
        float mesa = (1.-smoothstep(1.3,2.1,d.x))*(1.-smoothstep(.52,1.18,d.y));
        base *= 1.-.19*mesa;
        senda = max(senda,(1.-smoothstep(.18,.85,abs(d.y-1.22)))*(1.-smoothstep(1.5,2.45,d.x)));
      }
    }
#endif
    return base*vec3(.81,.85,1.06)*(1.+.35*suelo+.23*polvo+.19*senda-.18*borde);
  }
  vec3 toldoDePlaza(vec3 base) {
    float lote = granoCal(vMundo.xz*.14);
    float hilo = sin(vUv.x*23.+.7*sin(vUv.y*5.));
    float orillo = 1.-smoothstep(.01,.13,min(vUv.x,1.-vUv.x));
    return base*vec3(.93,.89,.87)*(.78+.31*lote+.07*hilo-.24*orillo);
  }
  vec3 frisoDePlaza(vec3 base, vec3 n) {
    vec2 p = vec2(abs(n.x)>.5?vMundo.z:vMundo.x,vAlto);
    float mancha = granoCal(p*vec2(1.6,.88));
    float pie = 1.-smoothstep(.42,.90+.56*mancha,vAlto);
    return base*(.75+.26*mancha-.27*pie+.06*granoCal(p*3.));
  }
`
