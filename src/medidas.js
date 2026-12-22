// Paño, medio vano, alféizar, dintel, media puerta, altura de puerta, ciegos y remate (metros).
export const MEDIDAS = [
  [3.8, 0.48, 0.55, 3.25, 1.1, 3.3, 0.3, 0.55],
  [3.4, 0.5, 0.5, 3.25, 0.85, 3.3, 0.15, 0.55],
  [3.4, 0.55, 0.6, 2.6, 0.7, 3.0, 0.1, 1.05],
  [3.3, 0.6, 0.75, 2.75, 0.75, 3.05, 0.1, 1.0],
  [4.4, 1.6, 0.95, 2.55, 0.9, 2.9, 0.05, 0.8],
  [4.0, 0.65, 0.85, 2.85, 0.7, 2.9, 0.2, 0.55],
  [3.0, 0.35, 1.05, 1.8, 0.45, 2.0, 0.5, 0.12],
  [3.4, 0.5, 1.0, 2.6, 0.6, 2.8, 0.45, 0.3],
  [6.0, 0.8, 2.2, 3.3, 1.5, 3.4, 0.5, 0.15],
  [4.2, 0.7, 0.8, 2.7, 1.1, 3.3, 0.0, 1.0],
]

const fila = i => MEDIDAS[i].map(x => Number.isInteger(x) ? x.toFixed(1) : x).join(', ')

// Se usa el mismo sorteo en ambos shaders. El seno de JS y el de la GPU pueden discrepar.
export const GLSL_MEDIDAS = /* glsl */ `
  const float ESTILO_COLONIAL = 0.0, ESTILO_REPUBLICANO = 1.0, ESTILO_GUZMANCISTA = 2.0, ESTILO_ECLECTICO = 3.0,
    ESTILO_MODERNO = 4.0, ESTILO_QUINTA = 5.0, ESTILO_RANCHO = 6.0, ESTILO_ORILLAS = 7.0, ESTILO_GALPON = 8.0, ESTILO_PUBLICO = 9.0;
  bool es(float estilo, float cual) { return abs(estilo - cual) < 0.5; }

  /** Las medidas de cada estilo, en metros: el paño (de eje a eje de los vanos), el medio ancho del
   *  vano, el alféizar y el dintel de la ventana (desde el piso), el medio ancho y el alto de la puerta,
   *  qué parte de los paños de la planta baja quedan ciegos y cuánto ocupa el remate (alero, cornisa,
   *  balaustrada o pretil) en lo alto de la pared. */
  struct Medidas { float pano; float medio; float alfeizar; float dintel; float puertaMedio; float puertaAlto; float ciegos; float remate; };
  Medidas medidas(float estilo) {
    // colonial y republicano, como en la litografía de la calle de Caracas (1843): muro liso, una ventana
    // alta y angosta cada 3,5 m (casi de piso a techo), puerta grande, cornisa corrida y alero corto
    if (es(estilo, ESTILO_COLONIAL)) return Medidas(${fila(0)});
    if (es(estilo, ESTILO_REPUBLICANO)) return Medidas(${fila(1)});
    if (es(estilo, ESTILO_GUZMANCISTA)) return Medidas(${fila(2)});
    if (es(estilo, ESTILO_ECLECTICO)) return Medidas(${fila(3)});
    if (es(estilo, ESTILO_MODERNO)) return Medidas(${fila(4)});
    if (es(estilo, ESTILO_QUINTA)) return Medidas(${fila(5)});
    if (es(estilo, ESTILO_RANCHO)) return Medidas(${fila(6)});
    if (es(estilo, ESTILO_ORILLAS)) return Medidas(${fila(7)});
    if (es(estilo, ESTILO_GALPON)) return Medidas(${fila(8)}); // muro largo, ventanas altas, portón
    return Medidas(${fila(9)}); // público
  }

`

export const GLSL_TIPOS = /* glsl */ `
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

`
