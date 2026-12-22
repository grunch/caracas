import { GLSL_MEDIDAS } from '../medidas.js'
import { GLSL_DIBUJO, GLSL_VANOS } from './vanos.js'

/**
 * Fachadas según el estilo de cada casa (aInfo.z, tools/geo/estilos.py):
 * 0 colonial · 1 republicano · 2 guzmancista · 3 ecléctico · 4 moderno · 5 quinta · 6 rancho ·
 * 7 casa de las orillas · 8 galpón de estación · 9 edificio público.
 * No hay texturas de fachada: todo sale de las coordenadas de la pared (aPared, src/ciudad.js), la
 * altura sobre la base de la casa, los pisos, el estilo y la semilla. fachadaEn() da el color de la
 * pared y la tinta que le toca en el grabado; de lejos, los detalles se apagan a su tono medio.
 * El alto de piso es el de cada pared (aPared.z → gAltoPiso): las casas no miden todas lo mismo. Los
 * techos van aparte (src/shader/techo.js).
 */
export const GLSL_FACHADA = /* glsl */ `
  ${GLSL_MEDIDAS}
  /** La cal: blanca las más; si no, crema, ocre, rosa viejo o añil claro. */
  vec3 cal(float semilla) {
    float k = azar(semilla * 5.3);
    if (k < 0.45) return vec3(0.93, 0.91, 0.85);
    if (k < 0.65) return vec3(0.92, 0.85, 0.70);
    if (k < 0.80) return vec3(0.86, 0.72, 0.50);
    if (k < 0.92) return vec3(0.85, 0.68, 0.62);
    return vec3(0.72, 0.78, 0.84);
  }
  /** Los pasteles de fin de siglo: ocre, rosa, crema, verde agua. */
  vec3 pastel(float semilla) {
    float k = azar(semilla * 7.9);
    if (k < 0.3) return vec3(0.88, 0.76, 0.55);
    if (k < 0.55) return vec3(0.88, 0.72, 0.68);
    if (k < 0.8) return vec3(0.93, 0.87, 0.73);
    return vec3(0.74, 0.84, 0.78);
  }

  /** Los ranchos: la mitad de chapa de zinc, la otra de bahareque. */
  bool esDeZinc(float semilla) { return azar(semilla * 8.3) > 0.5; }

  vec3 paredBase(float semilla, float estilo) {
    if(vPaleta>0.5 && es(estilo, ESTILO_COLONIAL))return muroDeManzana(floor((vPaleta-1.0)/6.0));
    if (es(estilo, ESTILO_RANCHO)) return esDeZinc(semilla) ? vec3(0.55, 0.57, 0.58) : vec3(0.58, 0.48, 0.38);
    if (es(estilo, ESTILO_MODERNO)) return mix(vec3(0.92, 0.91, 0.88), vec3(0.78, 0.77, 0.74), azar(semilla * 2.9));
    if (es(estilo, ESTILO_ECLECTICO)) return mix(vec3(0.90, 0.85, 0.74), vec3(0.76, 0.73, 0.68), azar(semilla * 3.7)); // crema o piedra
    if (es(estilo, ESTILO_REPUBLICANO) || es(estilo, ESTILO_GUZMANCISTA)) return pastel(semilla);
    if (es(estilo, ESTILO_PUBLICO)) return mix(vec3(0.88, 0.85, 0.78), vec3(0.78, 0.74, 0.66), azar(semilla * 3.1)); // piedra clara
    if (es(estilo, ESTILO_ORILLAS)) return cal(semilla) * 0.9; // cal más gastada
    // los galpones de las estaciones: revoque liso gris claro o ladrillo a la vista
    if (es(estilo, ESTILO_GALPON)) return azar(semilla * 9.7) < 0.6 ? vec3(0.80, 0.78, 0.72) : vec3(0.62, 0.40, 0.31);
    return cal(semilla);
  }

  /** La pared, con zócalo hasta 0,8 m sobre la base de la casa (los ranchos no tienen). */
  vec3 paredColor(float semilla, float estilo, float sobreLaBase) {
    float zocalo = es(estilo, ESTILO_RANCHO) ? 1.0 : mix(0.72, 1.0, step(0.8, sobreLaBase));
    return paredBase(semilla, estilo) * zocalo;
  }

  /** Alto de piso de la pared que se está dibujando (lo pone el main, de aPared.z) y cuánto sube sobre
   *  ella el pretil en la época que rige (0 si la pared o la fachada de la época no lo llevan). */
  float gAltoPiso = 4.2, gPretil = 0.0;
  const vec3 TINTA = vec3(0.16, 0.13, 0.11);
  const vec3 OSCURO = vec3(0.10, 0.09, 0.085); // el adentro de un vano abierto

  /** Las medidas a la altura de esta pared: en un piso bajo, puerta y ventanas se achican para caber
   *  bajo el remate; en uno muy alto se estiran (ventanas casi de piso a techo, calle de 1843). */
  Medidas aMedida(Medidas m) {
    float e = gAltoPiso > 4.6 ? min(gAltoPiso / 4.6, 1.2) : clamp((gAltoPiso - m.remate - 0.1) / m.puertaAlto, 0.5, 1.0);
    m.alfeizar *= e; m.dintel *= e; m.puertaAlto *= e;
    return m;
  }

  /** La carpintería de la casa: marrón, verde o azul gris (las coloniales, casi siempre marrón). */
  vec3 madera(float semilla, float estilo) {
    float k = azar(semilla * 9.1);
    if (k < (es(estilo, ESTILO_COLONIAL) ? 0.7 : 0.4)) return vec3(0.34, 0.22, 0.13);
    if (k < 0.85) return vec3(0.19, 0.31, 0.22);
    return vec3(0.25, 0.32, 0.40);
  }
  ${GLSL_DIBUJO}
  ${GLSL_VANOS}

  // --- el muro ---

  /** Chapa de zinc acanalada, con chorreaduras de óxido. */
  void chapaAcanalada(inout vec3 c, inout float k, float sem, float u, float h, vec2 w2) {
    float onda = barras(u, 0.076, 0.03, w2.x);
    float oxido = smoothstep(0.5, 0.8, manchas(vec2(u * 1.3, h * 0.35) + sem));
    float junta = barras(u, 0.84, 0.03, w2.x);
    c *= (1.0 - 0.22 * onda) * (1.0 - 0.3 * junta);
    c = mix(c, vec3(0.47, 0.29, 0.18), 0.6 * oxido);
    k = max(k, 0.45 * onda + 0.6 * junta + 0.2 * oxido);
  }
  /** Bahareque: barro manchado y, donde se cayó el friso, la caña a la vista. */
  void bahareque(inout vec3 c, inout float k, float sem, float u, float h, vec2 w2) {
    c *= 0.88 + 0.2 * manchas(vec2(u, h) * 1.7 + sem);
    float caido = smoothstep(0.62, 0.66, manchas(vec2(u, h) * 0.9 + sem * 1.3));
    float cana = barras(u, 0.06, 0.03, w2.x);
    c = mix(c, vec3(0.42, 0.34, 0.24) * (1.0 - 0.3 * cana), caido);
    k = max(k, caido * (0.2 + 0.5 * cana));
  }
  /** La cal gastada de las orillas: manchas, y el barro de la calle salpicado abajo. */
  void calGastada(inout vec3 c, inout float k, float sem, float u, float h, vec2 w2) {
    float mancha = smoothstep(0.45, 0.75, manchas(vec2(u * 0.8, h * 0.5) + sem));
    c *= 1.0 - 0.14 * mancha;
    c = mix(c, vec3(0.58, 0.49, 0.39), 0.35 * (1.0 - smoothstep(0.0, 1.3, h)));
    k = max(k, mancha * rayadoPantalla(0.3));
  }
  /** Almohadillado de la planta baja (eclécticas y públicas): hiladas de sillares con sus juntas. */
  void almohadillado(inout vec3 c, inout float k, float estilo, float piso, float u, float h, vec2 w2) {
    if (!(es(estilo, ESTILO_ECLECTICO) || es(estilo, ESTILO_PUBLICO)) || piso > 0.5) return;
    float en = banda(h, 0.8, gAltoPiso - 0.45, w2.y);
    float fila = floor((h - 0.8) / 0.5);
    float junta = max(barras(h - 0.8, 0.5, 0.035, w2.y), barras(u + 0.6 * mod(fila, 2.0), 1.2, 0.035, w2.x));
    c *= 1.0 - 0.3 * junta * en;
    k = max(k, 0.8 * junta * en);
  }
  /** El muro de cada estilo, antes de abrirle los vanos. */
  void textura(inout vec3 c, inout float k, float estilo, float semilla, float sem, float piso, float u, float h, vec2 w2) {
    if (es(estilo, ESTILO_RANCHO)) {
      if (esDeZinc(semilla)) chapaAcanalada(c, k, sem, u, h, w2);
      else bahareque(c, k, sem, u, h, w2);
      return;
    }
    if (es(estilo, ESTILO_ORILLAS)) calGastada(c, k, sem, u, h, w2);
    if (es(estilo, ESTILO_COLONIAL)) c *= 1.0 - 0.12 * manchas(vec2(u, h) * 3.0 + sem) * (1.0 - smoothstep(0.6, 1.0, h)); // zócalo salpicado de barro
    almohadillado(c, k, estilo, piso, u, h, w2);
    k = max(k, trazo(h - 0.8, 0.012, w2.y)); // el borde del zócalo
  }
  /** Pilastras entre paño y paño (guzmancistas y públicas). */
  void pilastras(inout vec3 c, inout float k, float estilo, float x, float p, float h, float hasta, vec2 w2) {
    if (!(es(estilo, ESTILO_GUZMANCISTA) || es(estilo, ESTILO_PUBLICO))) return;
    float d = 0.3 - (0.5 * p - abs(x)); // > 0 en la pilastra
    float en = banda(h, 0.8, hasta, w2.y);
    c = mix(c, c * 1.08 + 0.02, lleno(-d, w2.x) * en);
    c *= 1.0 - 0.25 * trazo(d, 0.02, w2.x) * en; // la sombra del canto
    k = max(k, trazo(d, 0.012, w2.x) * en);
  }
  /** Entre piso y piso: losas marcadas en las modernas; una imposta (moldura corrida) en las demás. */
  void losas(inout vec3 c, inout float k, float estilo, float piso, float pisos, float y, vec2 w2) {
    if (piso > pisos - 1.5) return;
    if (es(estilo, ESTILO_MODERNO)) {
      c = mix(c, c * 0.86, banda(y, gAltoPiso - 0.32, gAltoPiso + 0.01, w2.y));
      k = max(k, trazo(y - (gAltoPiso - 0.32), 0.015, w2.y));
      return;
    }
    c = mix(c, c * 1.08 + 0.02, banda(y, gAltoPiso - 0.3, gAltoPiso - 0.14, w2.y));
    c *= 1.0 - 0.3 * banda(y, gAltoPiso - 0.36, gAltoPiso - 0.3, w2.y);
    k = max(k, max(trazo(y - (gAltoPiso - 0.3), 0.012, w2.y), trazo(y - (gAltoPiso - 0.14), 0.012, w2.y)));
  }

  /** Cuánto de la pared son vanos, para el tono medio de lejos. */
  float cobertura(Medidas m) {
    return clamp(2.0 * m.medio / m.pano * (m.dintel - m.alfeizar) / gAltoPiso * (1.0 - 0.5 * m.ciegos), 0.0, 0.6);
  }

  /** La fachada de una pared: rgb, su color; a, su tinta en el grabado. pared = (metros desde la esquina,
   *  largo de la pared); h = altura sobre la base de la casa; info = aInfo; base = paredColor(); w2 =
   *  metros por píxel a lo largo y a lo alto (fwidth, tomado en el main fuera de toda rama). La pared se
   *  parte en paños y pisos; cada paño lleva su vano según el estilo y la semilla. */
  vec4 fachadaEn(vec2 pared, float h, vec4 info, vec3 base, vec2 w2) {
#if SUPERFICIES > 0
    if (uColor>0.) base = encalado(base,info.z,info.y,h,w2.y);
#endif
    float largo = pared.y;
    if (largo < 0.01 || info.w < 0.5) return vec4(base, 0.0);
#if SUPERFICIES > 0
    if (uColor > 0.99 && vFaldon.z < -0.5) {
      // Medianera ciega o puerta sencilla al corredor del patio.
      float paso = vFaldon.z < -1.5 && largo > 2.0 ? lleno(caja(vec2(pared.x-largo*.5,h-1.12),vec2(.46,1.1)), w2.x) : 0.;
      return vec4(mix(base,madera(info.y,info.z)*.67,paso),0.);
    }
#endif
    float u = pared.x, semilla = info.y, estilo = info.z, pisos = info.w;
    float alto = pisos * gAltoPiso + gPretil, t = alto - h;
    if (t < -0.12) return vec4(base, 0.0); // el hastial: la pared que sube hasta la cumbrera, lisa
    Medidas m = aMedida(medidas(estilo));
    float sem = fract(semilla * 0.0137) * 97.0 + fract(largo * 0.731) * 13.0; // cada pared, su reparto
    float piso = clamp(floor(h / gAltoPiso), 0.0, pisos - 1.0), y = h - piso * gAltoPiso;
    float n = largo < 1.8 ? 0.0 : max(1.0, floor(largo / m.pano + 0.3));
    float p = largo / max(n, 1.0);
    float i = clamp(floor(u / p), 0.0, max(n - 1.0, 0.0));
    float x = u - (i + 0.5) * p;

    // de lejos, el tono medio de la pared con sus vanos; tan lejos que no queda detalle, ni se dibuja
    float cerca = detalle(2.5, max(w2.x, w2.y));
    float cob = n > 0.5 ? cobertura(m) : 0.0;
    vec4 lejos = vec4(base * (1.0 - 0.4 * cob), 0.5 * cob);
    if (cerca <= 0.0) return lejos;

    vec3 c = base;
    float k = 0.0;
    textura(c, k, estilo, semilla, sem, piso, u, h, w2);
#if SUPERFICIES > 0
    if (uColor>0. && !es(estilo,ESTILO_RANCHO))
      c = friso(c,estilo,sem,vec2(u,h),t-m.remate,max(w2.x,w2.y));
#endif
    pilastras(c, k, estilo, x, p, h, alto - m.remate, w2);
    losas(c, k, estilo, piso, pisos, y, w2);
    if (n > 0.5 && t > m.remate) vano(c, k, tipoDeVano(m, estilo, sem, i, n, piso), m, estilo, semilla, sem, i, piso, p, x, y, w2);
    porche(c, k, estilo, i, n, piso, x, y, p, w2);
#ifdef ACABADO_VANOS
    remate(c, k, estilo, semilla, m, x, p, u, t, w2);
#endif
    return mix(lejos, vec4(c, clamp(k, 0.0, 1.0)), cerca);
  }`
