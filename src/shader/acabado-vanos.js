import { GLSL_SUPERFICIES } from './superficies.js'

// Los adornos se compilan junto con las superficies. Las medidas y los huecos
// quedan en vanos.js, disponibles incluso si falla este módulo.
export const GLSL_ACABADO_VANOS = /* glsl */ `
  #define ACABADO_VANOS
  uniform vec2 uVolumen;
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


  ${GLSL_SUPERFICIES}
  /** El marco del vano y lo que lleva encima: liso en las quintas; con guardapolvo (frontón bajo) en las
   *  ventanas guzmancistas y públicas; con dintel y clave en las eclécticas; en las coloniales y las republicanas, solo la
   *  puerta (las ventanas llevan su reja volada). Las modernas, las orillas y los ranchos, sin marco. */
  void marco(inout vec3 c, inout float k, float tipo, float estilo, vec2 q, vec2 e, float w) {
    float g = 0.0;
    if (es(estilo, ESTILO_COLONIAL) || es(estilo, ESTILO_REPUBLICANO)) g = es(tipo, PUERTA) ? 0.22 : 0.0;
    else if (es(estilo, ESTILO_QUINTA)) g = 0.1;
    else if (es(estilo, ESTILO_GUZMANCISTA) || es(estilo, ESTILO_ECLECTICO) || es(estilo, ESTILO_PUBLICO)) g = 0.15;
    if (g <= 0.0) return;
    vec3 claro = c * 1.1 + 0.03;
    float dm = caja(q, e + g);
    c = mix(c, claro, lleno(dm, w) * (1.0 - lleno(caja(q, e), w)));
    k = max(k, trazo(dm, 0.012, w));
    if (es(tipo, PUERTA)) return;
    float sobre = q.y - e.y - g; // desde lo alto del marco
    float ancho = lleno(abs(q.x) - (e.x + g + 0.12), w);
    if (es(estilo, ESTILO_GUZMANCISTA) || es(estilo, ESTILO_PUBLICO)) {
      // el guardapolvo: una cornisita y, encima, un frontón triangular bajo
      float cornisita = banda(sobre, 0.0, 0.07, w) * ancho;
      float fronton = max(0.07 - sobre, (sobre - 0.07) - 0.26 * (1.0 - abs(q.x) / (e.x + g + 0.12)));
      c = mix(c, claro, max(cornisita, lleno(fronton, w)));
      c *= 1.0 - 0.3 * banda(sobre, -0.06, 0.0, w) * ancho; // la sombra que echa
      k = max(k, max(trazo(fronton, 0.012, w), trazo(sobre, 0.012, w) * ancho));
    } else if (es(estilo, ESTILO_ECLECTICO)) {
      // dintel saliente con su clave en el medio
      float dintel = banda(sobre, 0.0, 0.12, w) * ancho;
      float clave = lleno(caja(vec2(q.x * (1.0 + 0.8 * (q.y - e.y)), q.y - e.y - 0.06), vec2(0.1, 0.16)), w);
      c = mix(c, claro, max(dintel, clave));
      c *= 1.0 - 0.3 * banda(sobre, -0.06, 0.0, w) * ancho;
      k = max(k, max(trazo(sobre - 0.12, 0.012, w) * ancho, trazo(sobre, 0.012, w) * ancho));
    }
  }

  /** La reja volada (litografía de la calle de Caracas, 1843): su bastidor, la repisa moldurada abajo,
   *  el sombrerete arriba y la sombra que echa en la pared. */
  void volada(inout vec3 c, inout float k, vec2 q, vec2 e, vec2 w2, vec3 bastidorColor, vec3 sombrereteColor) {
    float w = max(w2.x, w2.y);
    float dentro = lleno(caja(q, e), w);
    float bastidor = lleno(caja(q, e + 0.09), w) * (1.0 - dentro);
    float repisa = banda(q.y, -e.y - 0.24, -e.y - 0.09, w2.y) * lleno(abs(q.x) - e.x - 0.18, w2.x);
    float sobre = q.y - e.y - 0.09;
    float sombrerete = banda(sobre, 0.0, 0.2, w2.y) * lleno(abs(q.x) - (e.x + 0.24 - 0.7 * sobre), w2.x);
    float sombra = banda(q.y, -e.y - 0.6, -e.y - 0.24, w2.y) * smoothstep(-e.y - 0.6, -e.y - 0.24, q.y)
      * lleno(abs(q.x) - e.x - 0.15, w2.x);
    c *= 1.0 - 0.35 * sombra;
    c = mix(c, bastidorColor, max(bastidor, repisa));
    c = mix(c, sombrereteColor, sombrerete);
    c *= 1.0 - 0.3 * banda(q.y, -e.y - 0.13, -e.y - 0.09, w2.y) * lleno(abs(q.x) - e.x - 0.18, w2.x); // la moldura de la repisa
    k = max(k, max(0.5 * max(bastidor, repisa), 0.4 * sombra));
    k = max(k, max(trazo(caja(q, e + 0.09), 0.012, w), sombrerete * (0.3 + 0.7 * barras(q.x, 0.1, 0.03, w2.x))));
  }

  /** Reja colonial de balaustres torneados, de madera, volada. */
  void rejaDeMadera(inout vec3 c, inout float k, float semilla, float estilo, vec2 q, vec2 e, vec2 w2) {
    vec3 mad = madera(semilla, estilo) * 0.85;
    float dentro = lleno(caja(q, e), max(w2.x, w2.y));
    float torneado = 0.035 + 0.03 * abs(sin(q.y * 9.0)); // el balaustre se hincha y se adelgaza
    float balaustres = barras(q.x + e.x, 0.13, torneado, w2.x) * dentro;
    float travesanos = (banda(q.y, -e.y, -e.y + 0.08, w2.y) + banda(q.y, e.y - 0.08, e.y, w2.y)) * dentro;
    c = mix(c, mad, max(balaustres, travesanos));
    k = max(k, max(balaustres, travesanos));
    volada(c, k, q, e, w2, mad, vec3(0.50, 0.31, 0.23));
  }

  /** Reja de hierro de las ventanas bajas: barrotes finos y dos travesaños. */
  void rejaDeHierro(inout vec3 c, inout float k, vec2 q, vec2 e, vec2 w2) {
    float dentro = lleno(caja(q, e), max(w2.x, w2.y));
    float barrotes = barras(q.x + e.x, 0.12, 0.022, w2.x);
    float travesanos = barras(q.y + e.y - 0.3, max(2.0 * e.y - 0.6, 0.3), 0.03, w2.y);
    float hierro = max(barrotes, travesanos) * dentro;
#if SUPERFICIES > 0
    c = mix(c, hierroForjado(HIERRO, q.x + e.x, 0.12, w2.x), hierro);
#else
    c = mix(c, HIERRO, hierro);
#endif
    k = max(k, hierro);
  }

  /** Las rejas: de madera torneada y voladas en las coloniales; de hierro y voladas, sobre repisa y bajo
   *  sombrerete de mampostería, en las republicanas; de hierro en las ventanas bajas de las demás. Las
   *  modernas, las orillas y los ranchos, sin reja. */
  void enrejado(inout vec3 c, inout float k, float estilo, float semilla, float piso, vec2 q, vec2 e, vec2 w2) {
    if (es(estilo, ESTILO_MODERNO) || es(estilo, ESTILO_RANCHO) || es(estilo, ESTILO_ORILLAS)) return;
    if (es(estilo, ESTILO_COLONIAL)) rejaDeMadera(c, k, semilla, estilo, q, e, w2);
    else if (es(estilo, ESTILO_REPUBLICANO)) {
      rejaDeHierro(c, k, q, e, w2);
      volada(c, k, q, e, w2, HIERRO, paredBase(semilla, estilo) * 1.08);
    } else if (piso < 0.5) rejaDeHierro(c, k, q, e, w2);
  }

  /** El balcón de una puerta de balcón: la losa de piedra, los barrotes y el pasamanos de hierro. */
  void balcon(inout vec3 c, inout float k, float x, float y, vec2 e, vec2 w2) {
    float en = lleno(abs(x) - e.x - 0.3, w2.x);
    float losa = banda(y, 0.0, 0.14, w2.y) * en;
    float baranda = banda(y, 0.14, 1.05, w2.y) * en;
    float hierro = max(barras(x, 0.11, 0.02, w2.x) * baranda, banda(y, 1.0, 1.06, w2.y) * en);
    c *= 1.0 - 0.15 * baranda; // la sombra de la baranda en la pared y en el vano
    c = mix(c, c * 1.08 + 0.03, losa);
    c *= 1.0 - 0.45 * banda(y, 0.0, 0.04, w2.y) * en; // el canto de abajo de la losa
#if SUPERFICIES > 0
    c = mix(c, hierroForjado(HIERRO, x, 0.11, w2.x), hierro);
#else
    c = mix(c, HIERRO, hierro);
#endif
    k = max(k, max(hierro, max(trazo(y - 0.14, 0.012, w2.y), trazo(y, 0.015, w2.y)) * en));
  }

  /** La vidriera de local de las modernas: vidrio con reflejo y montantes; encima, el letrero. */
  void vidriera(inout vec3 c, inout float k, float sem, float i, vec2 q, vec2 e, vec2 w2) {
    float w = max(w2.x, w2.y);
    float d = caja(q, e);
    float dentro = lleno(d, w);
    vec3 vidrio = mix(vec3(0.13, 0.16, 0.19), vec3(0.40, 0.45, 0.50), 0.25 + 0.5 * smoothstep(-e.y, e.y, q.y));
#if SUPERFICIES > 0
    // Reflejo del cielo y del frente opuesto, interrumpido por los montantes.
    float lado = q.x + e.x, panel = floor(lado);
    float reflejo = trazo(fract(lado)-.39+.28*q.y,.13,w);
    vidrio += vec3(.09,.12,.15)*detalle(.9,w)*(.67*reflejo+.33*azar(panel+sem));
#endif
    float montantes = max(barras(q.x + e.x, 1.0, 0.05, w2.x), banda(q.y, e.y - 0.62, e.y - 0.56, w2.y));
    c = mix(c, mix(vidrio, vec3(0.22, 0.22, 0.22), montantes), dentro);
    k = mix(k, 0.35 + 0.4 * barras(q.x, 0.14, 0.05, w2.x) + 0.25 * montantes, dentro);
    k = max(k, trazo(d, 0.02, w));
    // el letrero, de un color por local, con renglones de "letras"
    vec2 l = vec2(q.x, q.y - e.y - 0.4);
    float dl = caja(l, vec2(e.x, 0.24));
    float letrero = lleno(dl, w);
    float ka = azar(sem * 2.7 + i * 1.3);
    vec3 pintura = ka < 0.3 ? vec3(0.55, 0.16, 0.12) : ka < 0.55 ? vec3(0.16, 0.30, 0.22) : ka < 0.8 ? vec3(0.16, 0.22, 0.40) : vec3(0.85, 0.78, 0.6);
    float letras = barras(l.x, 0.17, 0.09, w2.x) * banda(l.y, -0.1, 0.1, w2.y) * step(0.25, azar(floor(l.x / 0.17) + sem))
      * lleno(abs(l.x) - e.x + 0.25, w2.x);
    c = mix(c, mix(pintura, vec3(0.95, 0.92, 0.84), letras), letrero);
    k = max(k, max(trazo(dl, 0.015, w), letras * letrero * 0.8));
  }

`
