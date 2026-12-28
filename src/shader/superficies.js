// Superficies de las viviendas, en metros. Solo se modifica el color. Las máscaras
// de tinta, las reservas, las posiciones y las siluetas siguen a cargo del dibujo.
// Véanse las referencias y las decisiones interpretativas en docs/superficies.md.
export const GLSL_SUPERFICIES = /* glsl */ `
#if SUPERFICIES > 0
  // Una familia por parcela, sin bordes entre zonas. Las mezclas cambian con
  // la época del fragmento, también durante el paso de la ola por la calle.
  vec3 encalado(vec3 base, float estilo, float semilla, float h, float w) {
    if (es(estilo, ESTILO_RANCHO) || es(estilo, ESTILO_GALPON)) return base;
    float distancia = length(vMundo.xz);
    float centro = 1.0 - smoothstep(240.0, 1100.0, distancia);
    float reformas = smoothstep(1.0, 5.0, epocaAqui(distancia));
    float tono = azar(semilla * 4.87);
    // La base de teja y cal ya es cálida. Al inicio se conserva más cal clara.
    vec3 cal = mix(vec3(1.03, 1.08, 1.16), vec3(1.0, 0.99, 0.97), tono);
    vec3 ocre = vec3(1.10, 0.64, 0.30), rosa = vec3(1.12, 0.52, 0.47);
    vec3 pintura = tono < .35 ? ocre : tono < .55 ? rosa :
                   tono < .78 ? vec3(.24,1.05,1.18) : vec3(.32,.74,1.63);
    float pintada = es(estilo, ESTILO_MODERNO) || es(estilo, ESTILO_PUBLICO) ? .18 : .86;
    vec3 tinte = mix(cal, pintura, pintada * reformas * mix(.38,1.,centro));
    vec3 zocalo = mix(vec3(.63,.32,.20),vec3(.21,.47,.64),step(.54, tono));
    tinte *= mix(vec3(1.),zocalo,(.48+.38*reformas)*lleno(h-.8,w)*detalle(2.,w));
    float calClara = es(estilo,ESTILO_COLONIAL) ? .32 * (1. - reformas) : 0.;
    return mix(base,vec3(.94,.89,.78),calClara) * tinte * (.89+.17*azar(semilla*3.71));
  }

  // El aparejo asoma en desconchados, salvo en el zócalo de piedra y las
  // fábricas de ladrillo. Las juntas se funden antes de ocupar un solo píxel.
  vec3 fabrica(float estilo, vec2 uv, float sem, float w) {
    if (es(estilo, ESTILO_ORILLAS) || es(estilo, ESTILO_RANCHO)) {
      float cana = barras(uv.x+.012*sin(uv.y*9.+sem),.072,.033,w);
      return mix(vec3(.31,.19,.105),vec3(.58,.41,.21),cana); // bahareque
    }
    if (es(estilo, ESTILO_MODERNO)) {
      return vec3(.43,.42,.39)*(1.-.16*barras(uv.y, .68, .018, w));
    }
    bool adobe = es(estilo,ESTILO_COLONIAL);
    bool ladrillo = es(estilo,ESTILO_GALPON) || es(estilo,ESTILO_REPUBLICANO);
    bool piedra = es(estilo,ESTILO_PUBLICO) || es(estilo,ESTILO_ECLECTICO);
    vec2 pieza = adobe ? vec2(.44,.19) : ladrillo ? vec2(.27,.085) :
                 piedra ? vec2(.72,.32) : vec2(.41,.24);
    vec3 cara = adobe ? vec3(.49,.31,.17) : ladrillo ? vec3(.46,.16,.085) :
                piedra ? vec3(.56,.51,.43) : vec3(.40,.35,.28);
    if (!piedra && !ladrillo && !adobe)
      uv += .079 * vec2(ruido(uv*4.+sem),ruido(uv*3.-sem)); // mampostería irregular
    float fila = floor(uv.y/pieza.y);
    uv.x += pieza.x * (.5*mod(fila,2.) + .06*azar(fila+sem));
    float piezaId = floor(uv.x/pieza.x)+fila*53.+sem;
    cara *= 1.+.32*(azar(piezaId)-.5)*detalle(pieza.y,w);
    float junta = max(barras(uv.x,pieza.x,.014,w),barras(uv.y,pieza.y,.014,w));
    return mix(cara,vec3(.68,.59,.46),.78*junta*detalle(pieza.y,w));
  }

  vec3 friso(vec3 c, float estilo, float sem, vec2 uv, float bajoCornisa, float w) {
    // La sombra de la cornisa y la humedad del zócalo se leen antes que el grano.
    float sombraBorde = 1.-smoothstep(.05,.50+w,abs(bajoCornisa));
    float baseMuro = 1.-smoothstep(.12,.64+w,uv.y);
    c *= 1.-detalle(2.7,w)*(.19*sombraBorde+.13*baseMuro);
    float cerca = detalle(.92,w);
    if (cerca<=0.) return c;
    // Paños de enlucido y exposición del muro. La orientación modifica la
    // humedad sin desplazar el grano al girar la cámara.
    vec2 p = uv+vec2(sem,-sem);
    float pano = manchas(p*vec2(.92,1.55));
    float gota = ruido(p*vec2(5.7,.63));
    float erosion = .63*pano+.37*gota;
    float pie = 1.-smoothstep(.08,.91,uv.y+.5*(.5-erosion));
    float remate = 1.-smoothstep(.0,.53,abs(bajoCornisa)-.20*gota);
    float humedad = max(pie,.72*remate)*(.97-.33*clamp(vLuz,0.,1.));
    float edad = .42+.56*azar(sem*1.13);
    vec3 cal = c*(.87+.24*pano);
    cal = mix(cal,vec3(.88,.80,.67),.18*edad*smoothstep(.54,.79,pano));
    cal *= 1.-humedad*edad*(.16+.39*gota);
    float perdida = smoothstep(.80,.88,erosion+.15*humedad)*edad;
    if (es(estilo,ESTILO_GALPON)) perdida = max(perdida,.84);
    if (es(estilo,ESTILO_ECLECTICO) || es(estilo,ESTILO_PUBLICO))
      perdida = max(perdida,.64*lleno(uv.y-.8,w));
    if (perdida>0.) cal = mix(cal,fabrica(estilo,uv,sem,w),perdida*detalle(.85,w));
#if SUPERFICIES > 1
    // El desplazamiento se suma después de escalar. Multiplicar también la
    // semilla pierde precisión en el seno y forma bandas en muros cercanos.
    if (w<.011) {
      float grano = manchas(uv*89.+sem)-.5;
      cal *= 1.+grano*.23*detalle(.022,w);
    }
    if (w<.06 && pie>0.) {
      float barro = smoothstep(.72,.86,ruido(uv*17.+sem))*pie*detalle(.12,w);
      cal *= 1.-.19*barro;
    }
#endif
    return mix(c,cal,cerca);
  }

  vec3 carpinteria(vec3 color, vec2 q, vec2 e, float sem, bool horizontal, bool puerta, float w) {
    vec2 borde = e-abs(q);
    float rebaje = 1.-smoothstep(.02,.14+w,min(borde.x,borde.y));
    color *= 1.-.23*rebaje*detalle(1.6,w);
    float cerca = detalle(.52,w);
    if (cerca<=0.) return color;
    vec2 tabla = horizontal ? q.yx : q;
    float veta = ruido(tabla*vec2(14.,1.4)+sem);
    float desgaste = smoothstep(.54,.79,veta+.18*azar(sem*3.7));
    vec3 maderaVista = vec3(.39,.215,.105)*(.68+.57*veta);
    vec3 acabado = mix(color*(.79+.34*veta),maderaVista,.22*desgaste);
#if SUPERFICIES > 1
    float fibra = sin(210.*tabla.x+11.*veta+sem);
    acabado *= 1.+.105*fibra*detalle(.03,w);
#endif
    if (puerta) {
      float herraje = trazo(abs(q.y)-.55*e.y,.023,w)*lleno(.64*e.x-abs(q.x),w);
      float tirador = trazo(length(q-vec2(.10,1.1-e.y))-.053,.013,w);
      acabado = mix(acabado,vec3(.09,.072,.058),max(herraje,tirador)*detalle(.15,w));
    }
    return mix(color,acabado,cerca);
  }

  vec3 hierroForjado(vec3 metal, float eje, float paso, float w) {
    float brillo = barras(eje+.006,paso,.005,w)*detalle(.045,w);
    return metal*(.82+.23*azar(vInfo.y)) + vec3(.16,.15,.12)*brillo;
  }
#endif
`
