export const GLSL_REMATE = /* glsl */ `
  // --- el remate: t = cuánto falta hasta lo alto de la pared ---

  /** El alero: la sombra honda bajo el tejado y, en las coloniales, los canecillos (las puntas de las vigas). */
  void alero(inout vec3 c, inout float k, float conCanecillos, float u, float t, float alto, vec2 w2) {
    float sombra = 1.0 - smoothstep(0.0, alto, t);
    float canecillos = conCanecillos * barras(u, 0.5, 0.1, w2.x) * banda(t, 0.04, 0.17, w2.y);
    c *= 1.0 - 0.5 * sombra;
    c = mix(c, vec3(0.24, 0.16, 0.10), max(canecillos, banda(t, -0.1, 0.04, w2.y)));
    k = max(k, max(sombra * rayadoPantalla(0.2 + 0.5 * sombra), canecillos));
  }
  /** Cornisa moldurada de alto 'alto': corona clara, su sombra, el friso, un filete y la sombra de abajo. */
  void cornisa(inout vec3 c, inout float k, float t, float alto, vec2 w2) {
    float w = w2.y;
    c = mix(c, c * 1.12 + 0.03, banda(t, -0.1, 0.1, w));
    c *= 1.0 - 0.38 * banda(t, 0.1, 0.17, w);
    c = mix(c, c * 1.1 + 0.02, banda(t, alto - 0.12, alto - 0.06, w));
    c *= 1.0 - 0.25 * banda(t, alto - 0.06, alto, w) * (1.0 - smoothstep(alto - 0.06, alto, t));
    k = max(k, max(max(trazo(t - 0.1, 0.012, w), trazo(t - 0.17, 0.012, w)), max(trazo(t - (alto - 0.12), 0.01, w), trazo(t - alto, 0.012, w))));
    k = max(k, 0.7 * banda(t, 0.1, 0.17, w));
  }
  /** Dentículos: tacos de 10 cm cada 20, en una banda de 16 cm que arranca en t = 0. */
  void denticulos(inout vec3 c, inout float k, float u, float t, vec2 w2) {
    float hueco = (1.0 - barras(u, 0.2, 0.1, w2.x)) * banda(t, 0.0, 0.16, w2.y);
    c *= 1.0 - 0.3 * hueco;
    k = max(k, 0.75 * hueco);
  }
  /** Balaustrada en el pretil: pasamanos, balaustres torneados con pedestales en los ejes y la base. */
  void balaustrada(inout vec3 c, inout float k, float x, float p, float t, float alto, vec2 w2) {
    float pedestal = lleno(0.5 * p - abs(x) - 0.2, w2.x);
    float torneado = 0.07 + 0.04 * sin((t - 0.09) / (alto - 0.17) * 3.1416);
    float entre = banda(t, 0.09, alto - 0.08, w2.y) * (1.0 - pedestal);
    float hueco = (1.0 - barras(x, 0.26, 2.0 * torneado, w2.x)) * entre;
    c = mix(c, c * 1.08 + 0.02, banda(t, -0.1, alto, w2.y)); // la piedra del pretil, clara
    c *= 1.0 - 0.45 * hueco;
    k = max(k, max(0.7 * hueco, max(trazo(t - 0.09, 0.012, w2.y), trazo(t - alto + 0.08, 0.012, w2.y)) * (1.0 - pedestal)));
    k = max(k, trazo(0.5 * p - abs(x) - 0.2, 0.012, w2.x) * banda(t, 0.0, alto, w2.y));
  }
  /** El pretil liso de las modernas: albardilla, su sombra, y el canto de la losa del techo abajo. */
  void pretil(inout vec3 c, inout float k, float t, float alto, vec2 w2) {
    float w = w2.y;
    c = mix(c, c * 1.1 + 0.03, banda(t, -0.1, 0.07, w));
    c *= (1.0 - 0.35 * banda(t, 0.07, 0.11, w)) * (1.0 - 0.14 * banda(t, alto - 0.08, alto, w));
    k = max(k, max(trazo(t - 0.07, 0.015, w), trazo(t - alto, 0.015, w)));
  }
  /** Lo alto de la pared de cada estilo. */
  void remate(inout vec3 c, inout float k, float estilo, float semilla, Medidas m, float x, float p, float u, float t, vec2 w2) {
    if (t > m.remate + 0.1) return;
    bool quintaColonial = es(estilo, ESTILO_QUINTA) && azar(semilla * 4.1) < 0.5;
    if (es(estilo, ESTILO_COLONIAL) || quintaColonial) { // la cornisa corrida y, encima, el alero corto
      cornisa(c, k, t - 0.2, 0.35, w2);
      alero(c, k, 1.0, u, t, 0.2, w2);
    }
    else if (es(estilo, ESTILO_ORILLAS) || es(estilo, ESTILO_RANCHO) || es(estilo, ESTILO_GALPON)) alero(c, k, 0.0, u, t, m.remate, w2);
    else if (es(estilo, ESTILO_MODERNO)) pretil(c, k, t, m.remate, w2);
    else if (es(estilo, ESTILO_GUZMANCISTA)) {
      balaustrada(c, k, x, p, t, 0.55, w2);
      cornisa(c, k, t - 0.55, 0.5, w2);
      denticulos(c, k, u, t - 0.55 - 0.2, w2);
    } else if (es(estilo, ESTILO_ECLECTICO) || es(estilo, ESTILO_PUBLICO)) {
      cornisa(c, k, t, 0.62, w2);
      denticulos(c, k, u, t - 0.2, w2);
      // el friso, con una tarja en cada paño
      float tarja = caja(vec2(x, t - 0.8), vec2(max(0.5 * p - 0.5, 0.2), 0.1));
      c = mix(c, c * 1.06, lleno(tarja, w2.y) * step(0.5, p));
      k = max(k, max(trazo(tarja, 0.01, max(w2.x, w2.y)), trazo(t - m.remate, 0.012, w2.y)));
    } else if (es(estilo, ESTILO_REPUBLICANO) || es(estilo, ESTILO_QUINTA)) cornisa(c, k, t, m.remate, w2);
  }


`
