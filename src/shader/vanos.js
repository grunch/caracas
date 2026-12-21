import { conTope } from '../pedido-reintentable.js'

const acabado = await conTope(import('./acabado-vanos.js'), 5000, 'Sin respuesta de los acabados')
  .then(m => m.GLSL_ACABADO_VANOS)
  .catch(error => { console.warn('Fachadas sin adornos', error); return '' })
export const hayAcabado = Boolean(acabado)

/**
 * Las herramientas de dibujo de las fachadas y sus vanos (puertas, ventanas, vidrieras, balcones),
 * con sus rejas y marcos. Todo en metros sobre la pared: x desde el centro del paño, y dentro del
 * piso; w2 = cuántos metros de pared entran en un píxel (a lo largo, a lo alto), de las derivadas que
 * toma el main (src/material.js). Cada parte suma su color (c) y su tinta (k, para el grabado).
 * Lo usa GLSL_FACHADA (src/shader/fachada.js), que pone antes los estilos, Medidas y madera().
 */

/** Detalle, relleno, trazo, barras, rayado y manchas: lo fino se apaga a su tono medio, sin moiré. */
export const GLSL_DIBUJO = /* glsl */ `
  /** Cuánto sobrevive un detalle de t metros cuando un píxel mide w metros (el LOD, por derivadas). */
  float detalle(float t, float w) { return 1.0 - smoothstep(0.2 * t, 0.5 * t, w); }
  /** Relleno suavizado de una distancia con signo (negativa adentro). */
  float lleno(float d, float w) { return 1.0 - smoothstep(-w, w, d); }
  /** a <= t <= b, suavizado. */
  float banda(float t, float a, float b, float w) { return smoothstep(a - w, a + w, t) - smoothstep(b - w, b + w, t); }
  /** Un trazo de pluma de medio grosor g sobre d = 0; más fino que un píxel, se aclara en vez de titilar. */
  float trazo(float d, float g, float w) { float a = max(g, w); return (1.0 - smoothstep(a - w, a + w, abs(d))) * min(1.0, g / w); }
  /** Caja de medio tamaño e centrada en el origen (distancia con signo). */
  float caja(vec2 p, vec2 e) { vec2 q = abs(p) - e; return max(q.x, q.y); }
  /** Barras de grosor g cada per metros (la primera en x = 0); de lejos, su tono medio. */
  float barras(float x, float per, float g, float w) {
    float d = abs(fract(x / per + 0.5) - 0.5) * per;
    float nitida = 1.0 - smoothstep(0.5 * g - w, 0.5 * g + w, d);
    return mix(g / per, nitida, detalle(per, w));
  }
  /** El rayado de grabado de los tonos (vanos, sombras), en la pantalla como el de los árboles: líneas
   *  a 45° cada 4 píxeles, más gruesas cuanto más oscuro el tono y, pasado 0,5, cruzadas. Al ir en
   *  píxeles, no hace moiré a ninguna distancia. */
  float rayadoPantalla(float tono) {
    vec2 f = gl_FragCoord.xy;
    float a = abs(fract((f.x + f.y) * 0.25) - 0.5) * 2.0;
    float b = abs(fract((f.x - f.y) * 0.25) - 0.5) * 2.0;
    return max(1.0 - smoothstep(tono - 0.15, tono + 0.15, a), 1.0 - smoothstep(tono - 0.65, tono - 0.35, b));
  }
  /** Ruido de valor: las manchas de la cal, el barro y el óxido. */
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = azar(i.x + i.y * 57.0), b = azar(i.x + 1.0 + i.y * 57.0);
    float c = azar(i.x + (i.y + 1.0) * 57.0), d = azar(i.x + 1.0 + (i.y + 1.0) * 57.0);
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  /** Manchas: dos octavas de ruido en una grilla girada, para que no se vea la cuadrícula. */
  float manchas(vec2 p) {
    p = mat2(0.8, -0.6, 0.6, 0.8) * p;
    return 0.65 * ruido(p) + 0.35 * ruido(mat2(0.8, 0.6, -0.6, 0.8) * p * 2.3 + 17.0);
  }`

export const GLSL_VANOS = /* glsl */ `
  const float NADA = 0.0, VENTANA = 1.0, PUERTA = 2.0, VIDRIERA = 3.0, BALCON = 4.0;
  const vec3 HIERRO = vec3(0.09, 0.09, 0.10);

  /** Qué va en el paño i del piso. Arriba, ventanas (o puertas de balcón: todas en el primer piso de
   *  las guzmancistas y de las coloniales de dos pisos, algunas en las eclécticas y las públicas). En la planta baja, una puerta por
   *  pared (en el medio, en las públicas); las modernas, vidrieras de local; los ranchos y las orillas,
   *  una o dos ventanas junto a la puerta; el resto, ventanas con algún paño ciego. */
  float tipoDeVano(Medidas m, float estilo, float sem, float i, float n, float piso) {
    float r = azar(sem + i * 7.77 + piso * 3.17);
    if (piso > 0.5) {
      // los altos coloniales de las esquinas (calle de 1843) y los guzmancistas: balcón en el primer piso
      if ((es(estilo, ESTILO_GUZMANCISTA) || es(estilo, ESTILO_COLONIAL)) && piso < 1.5) return BALCON;
      if ((es(estilo, ESTILO_ECLECTICO) || es(estilo, ESTILO_PUBLICO)) && r < 0.6) return BALCON;
      return VENTANA;
    }
    float puerta = es(estilo, ESTILO_PUBLICO) ? floor(0.5 * n) : floor(azar(sem * 1.9 + 0.3) * n);
    // las paredes cortas (los polígonos tienen muchas) no llevan todas su puerta
    float conPuerta = es(estilo, ESTILO_PUBLICO) ? 0.1 + 0.08 * n : 0.35 + 0.15 * n;
    bool esLaPuerta = abs(i - puerta) < 0.5 && azar(sem * 2.3 + 0.7) < conPuerta;
    if (es(estilo, ESTILO_MODERNO)) return esLaPuerta ? PUERTA : (r < 0.7 ? VIDRIERA : VENTANA);
    if (esLaPuerta) return PUERTA;
    if (es(estilo, ESTILO_RANCHO)) return abs(i - puerta) < 1.5 && r < 0.6 ? VENTANA : NADA;
    if (es(estilo, ESTILO_ORILLAS)) return abs(i - puerta) < 2.5 && r < 0.65 ? VENTANA : NADA;
    if (r < m.ciegos) return NADA;
    return r > 0.9 && !es(estilo, ESTILO_COLONIAL) && !es(estilo, ESTILO_REPUBLICANO) ? PUERTA : VENTANA;
  }

  /** El rectángulo del vano dentro del piso: (centro en y, medio ancho, medio alto). */
  vec3 rectVano(float tipo, Medidas m, float p) {
    float tope = max(0.5 * p - 0.3, 0.3); // que quede muro entre paño y paño
    if (es(tipo, PUERTA)) return vec3(0.5 * m.puertaAlto, min(m.puertaMedio, tope), 0.5 * m.puertaAlto);
    float vidrio = min(2.6, gAltoPiso - 1.1); // deja lugar al letrero
    if (es(tipo, VIDRIERA)) return vec3(0.4 + 0.5 * vidrio, max(0.5 * p - 0.25, 0.4), 0.5 * vidrio);
    if (es(tipo, BALCON)) return vec3(0.5 * (0.15 + m.dintel), min(m.medio, tope), 0.5 * (m.dintel - 0.15));
    return vec3(0.5 * (m.alfeizar + m.dintel), min(m.medio, tope), 0.5 * (m.dintel - m.alfeizar));
  }

  ${acabado}

  /** Un vano: el adentro oscuro (con el zaguán y el patio al fondo, en la puerta colonial), o postigos y
   *  puertas de madera cerrados, según la semilla; la sombra del hueco, la reja, el balcón y el marco.
   *  En tinta: el adentro rayado, la madera con sus tablillas o tableros, el contorno a pluma. */
  void vano(inout vec3 c, inout float k, float tipo, Medidas m, float estilo, float semilla, float sem,
      float i, float piso, float p, float x, float y, vec2 w2) {
    if (tipo < 0.5) return;
    vec3 r = rectVano(tipo, m, p);
    vec2 q = vec2(x, y - r.x), e = r.yz;
#ifdef ACABADO_VANOS
    if (es(tipo, VIDRIERA)) { vidriera(c, k, sem, i, q, e, w2); return; }
#endif
    float w = max(w2.x, w2.y);
    float d = caja(q, e);
    float dentro = lleno(d, w);
#if SUPERFICIES > 0
    if (uColor>0. && es(tipo,VENTANA) && q.y < -e.y) {
      float bajo = 1.-smoothstep(0.,.46,-e.y-q.y);
      float rastro = ruido(vec2(q.x*9.,q.y*1.5)+sem+i);
      c *= 1.-.32*bajo*rastro*lleno(abs(q.x)-e.x-.11,w)*detalle(.65,w);
    }
#endif
    float cerrado = step(es(tipo, PUERTA) ? 0.4 : 0.5, azar(sem * 3.3 + i * 5.1 + piso * 1.7));

    vec3 adentro = OSCURO;
    float tAdentro = 0.35 + 0.65 * rayadoPantalla(0.8);
    if (es(tipo, PUERTA) && es(estilo, ESTILO_COLONIAL)) {
      float patio = lleno(caja(q - vec2(0.0, -0.3 * e.y), vec2(0.3 * e.x, 0.55 * e.y)), w);
      adentro = mix(adentro, vec3(0.62, 0.56, 0.42), 0.8 * patio);
      tAdentro *= 1.0 - 0.85 * patio; // en tinta, el patio del fondo queda en papel
    } else if (!es(estilo, ESTILO_COLONIAL) && !es(estilo, ESTILO_RANCHO)) {
      adentro += vec3(0.06, 0.07, 0.08) * smoothstep(-e.y, e.y, q.y); // el reflejo del vidrio
    }

    vec3 mad = madera(semilla, estilo);
    bool persiana = !es(tipo, PUERTA) && !es(estilo, ESTILO_COLONIAL) && !es(estilo, ESTILO_RANCHO);
    float tablillas = barras(q.y, 0.09, 0.03, w2.y);
    float junta = trazo(q.x, 0.012, w2.x) * step(0.3, e.x); // la junta entre las dos hojas
    float tablero = caja(vec2(abs(q.x) - 0.5 * e.x, abs(q.y) - 0.45 * e.y), vec2(0.3 * e.x, 0.36 * e.y));
    if (es(estilo, ESTILO_RANCHO)) { // tablas verticales, sin tableros
      mad = vec3(0.36, 0.31, 0.25);
      tablillas = barras(q.x, 0.18, 0.025, w2.x);
      persiana = true;
      junta = 0.0;
    }
    vec3 cerradoColor = mad * (persiana ? 1.0 - 0.25 * tablillas : 1.0 - 0.18 * lleno(tablero, w)) * (1.0 - 0.5 * junta);
#if SUPERFICIES > 0
    if (uColor>0. && cerrado*dentro>0.)
      cerradoColor = carpinteria(cerradoColor,q,e,sem+i*7.7+piso,persiana && !es(estilo,ESTILO_RANCHO),es(tipo,PUERTA),w);
#endif
    float tCerrado = persiana ? 0.15 + 0.55 * tablillas : 0.12 + max(junta, trazo(tablero, 0.01, w));

    c = mix(c, mix(adentro, cerradoColor, cerrado), dentro);
    k = mix(k, mix(tAdentro, tCerrado, cerrado), dentro);
    c *= 1.0 - 0.3 * dentro * (1.0 - smoothstep(0.0, 0.18, e.y - q.y)); // la sombra del dintel en el hueco
    k = max(k, trazo(d, 0.015, w));
    if (es(estilo, ESTILO_MODERNO) && es(tipo, VENTANA)) { // la ventana corrida: montantes de metal claro
      float montantes = barras(q.x + e.x, 0.8, 0.04, w2.x) * dentro;
      c = mix(c, vec3(0.80, 0.79, 0.76), montantes);
      k = max(k, montantes);
    }

#ifdef ACABADO_VANOS
    if (es(tipo, VENTANA)) enrejado(c, k, estilo, semilla, piso, q, e, w2);
    if (es(tipo, BALCON)) balcon(c, k, x, y, e, w2);
    marco(c, k, tipo, estilo, q, e, w);
#endif
  }

  /** El corredor de la quinta: en la planta baja, entre columnas, la sombra del porche, su baranda de
   *  balaustres blancos y la viga de arriba (los paños de las puntas quedan cerrados). */
  void porche(inout vec3 c, inout float k, float estilo, float i, float n, float piso, float x, float y, float p, vec2 w2) {
    if (!es(estilo, ESTILO_QUINTA) || piso > 0.5 || n < 2.5 || i < 0.5 || i > n - 1.5) return;
    float columna = lleno(0.5 * p - abs(x) - 0.2, w2.x);
    float hv = min(3.1, gAltoPiso - 0.75); // la viga, bajo el alero
    float hueco = banda(y, 0.35, hv, w2.y) * (1.0 - columna);
    float viga = banda(y, hv, hv + 0.3, w2.y);
    float baranda = banda(y, 0.35, 1.15, w2.y) * hueco;
    float balaustres = max(barras(x, 0.16, 0.05, w2.x) * baranda, banda(y, 1.1, 1.17, w2.y) * hueco);
    c *= 1.0 - 0.5 * hueco;
    c = mix(c, c * (0.85 + 0.25 * cos((0.5 * p - abs(x)) * 7.8)), columna * step(y, hv)); // la columna, redonda
    c = mix(c, vec3(0.9, 0.88, 0.82), balaustres);
    c = mix(c, c * 1.08 + 0.02, viga);
    k = max(k, hueco * rayadoPantalla(0.55)) * (1.0 - balaustres); // los balaustres, en papel
    k = max(k, max(trazo(0.5 * p - abs(x) - 0.2, 0.012, w2.x) * step(y, hv), trazo(y - hv, 0.012, w2.y)));
  }`
