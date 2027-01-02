/**
 * El material de los hitos: propio, pero con los uniforms de la ciudad (crearMaterialCiudad), así suben con
 * la misma ola, aparecen y se van con las épocas, se apoyan en el relieve y pasan de tinta a color con todo
 * lo demás (como los árboles, src/arboles.js).
 * - Vértice: el piso de cada objeto es el más alto entre su ancla y su apoyo (anclado en una terraza, el plano de
 *   la terraza bajo el vértice, src/relieve.js); los "pies" bajan al terreno.
 * - Color: el tono del vértice con el detalle de su material (tejas, sillares, barrotes de reja, los canteros
 *   en X de la plaza, el reloj), bajo la misma luz que la ciudad.
 * - Tinta: papel; lo oscuro se raya a pluma, más tupido cuanto más oscuro, y la sombra propia va rayada fina.
 */
import { ShaderMaterial, DoubleSide, Color, Vector2 } from 'three'
import { GLSL_RELIEVE, GLSL_SUELO_DIBUJADO, UNIFORMS_RELIEVE } from '../relieve.js'
import { GLSL_EPOCAS } from '../shader/epocas.js'
import { DETALLE_ZONA, ESTATUA_LEJOS, PUESTO_LEJOS, MAT } from './lienzo.js'
import { GLSL_SOMBRA, UNIFORMS_DE_LUZ, uniformsDeLuz } from '../shader/sombra.js'

const glsl = (n) => n.toFixed(1)
const MARGEN_PIE_M = 0.5
/** El hito va apenas sobre su piso: con el suelo al ras (una terraza, src/relieve.js), sus patios y huertas no
 * parpadean con los triángulos del suelo (z-fighting). Las paredes que tocan la calle llevan pie y bajan igual. */
export const LEVANTE_M = 0.12

const VERTICE = /* glsl */ `
#ifdef DAMERO_PLAZA
  uniform float uColor;
#endif
  uniform float uOla, uAnchoOla, uDetalleZona, uEstatua, uPuestos;
  ${GLSL_EPOCAS}
  ${GLSL_RELIEVE}
  ${GLSL_SUELO_DIBUJADO}
  attribute vec4 aHito; // distancia del hito a la plaza, semilla, material, apoyo (0, 1 = pie, 2 = rasante, 3 = suelo dibujado)
  attribute vec2 aVida; attribute vec4 aAncla; attribute vec3 aColor; attribute vec2 aUv;
  varying vec3 vNormal, vMundo, vColor; varying vec2 vUv; varying float vExiste, vSube, vAlto;
  flat varying float vMat;
  float azar(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
  void main() {
    float sube = smoothstep(0.0, 1.0, (uOla - aHito.x - azar(aHito.y) * 60.0) / uAnchoOla);
    vExiste = vivoEn(aVida, epocaAqui(aHito.x));
    vSube = sube;
    // acostado, o fuera de su época: fuera de la vista, sin tocar el relieve (no cuesta ni un fragmento)
    // El color y el mapa de sombras usan este mismo vértice.
    bool puesto = aHito.z >= ${glsl(PUESTO_LEJOS)};
    float tipo = puesto ? aHito.z - ${glsl(PUESTO_LEJOS)} : aHito.z;
    bool silueta = tipo >= ${glsl(ESTATUA_LEJOS)};
    float deQue = silueta ? tipo - ${glsl(ESTATUA_LEJOS)} : tipo;
    bool detalle = deQue >= ${glsl(DETALLE_ZONA)};
    if (sube < 0.01 || vExiste < 0.02 || (detalle && uDetalleZona < 0.5) || (silueta && uEstatua > 0.5) || (puesto && uPuestos > 0.5 && uDetalleZona > 1.5)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
#ifdef DAMERO_PLAZA
    // Solo las placas oscuras de la maqueta, a 18 mm sobre el acabado de 25 cm.
    // El piloto resuelve los dos tonos en un plano continuo, también para la sombra.
    if (deQue == ${glsl(MAT.LOSA)} && position.y > .26 && uDetalleZona > .5 && uColor == 1.) {
      gl_Position = vec4(2.,2.,2.,1.);
      return;
    }
#endif
    // el piso: plano a la altura del ancla donde el terreno baja y donde sube lo sigue; en una terraza, su plano
    float piso = pisoDeHito(aAncla.xy, aAncla.zw, position.xz);
    if (aHito.w > 1.5) {
      // un puente. Su rasante (2): el ancla son las dos cabezas y la cota va recta de una a otra, sin seguir el
      // terreno intermedio (src/hitos/rasante.js); así ni el tablero ni las barandas se deforman con el relieve.
      // El pie de un apoyo y el lecho (3): sobre el suelo tal como se dibuja bajo el vértice.
      bool alSuelo = aHito.w > 2.5;
      vec2 d = aAncla.zw - aAncla.xy;
      float t = alSuelo ? 0.0 : clamp(dot(position.xz - aAncla.xy, d) / dot(d, d), 0.0, 1.0);
      piso = sueloDibujado(alSuelo ? position.xz : aAncla.xy);
      if (t > 0.0) piso = mix(piso, sueloDibujado(aAncla.zw), t);
    }
    float y = piso + ${LEVANTE_M.toFixed(2)} + position.y * sube * vExiste;
    if (aHito.w > 0.5 && aHito.w < 1.5) y = min(sueloEn(position.xz), piso) - ${glsl(MARGEN_PIE_M)};
    vMundo = vec3(position.x, y, position.z);
    // La sombra conserva el volumen sencillo. Cerca se abre el mismo
    // racimo sin superponer dos mallas ni descargar otras copas.
#ifndef SOMBRA_HITOS
    if (deQue == ${glsl(MAT.COPA_PLAZA)} && uDetalleZona > .5) {
      float cerca = 1.-smoothstep(32.,76.,distance(cameraPosition,vMundo));
      vMundo -= normal * aUv.x * cerca;
    }
#endif
    vNormal = normal;
    vColor = aColor;
    vUv = aUv;
    vMat = detalle ? deQue - ${glsl(DETALLE_ZONA)} : deQue;
    vAlto = position.y;
    gl_Position = projectionMatrix * viewMatrix * vec4(vMundo, 1.0);
  }`

const FRAGMENTO = /* glsl */ `
  uniform float uAnchoOla;
  ${GLSL_EPOCAS}
  uniform float uDetalleZona;
  uniform float uColor; uniform vec3 uLuzSol, uCielo, uTierra, uPapel;
  varying vec3 vNormal, vMundo, vColor; varying vec2 vUv; varying float vExiste, vSube, vAlto;
  flat varying float vMat;
  ${GLSL_SOMBRA}
  float azar2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  bool es(float m) { return abs(vMat - m) < 0.5; }

  // el césped de plazas, parques y cementerios. Con las capas de la visita lleva hierba (src/graficos/cesped.js);
  // sin ellas (el nivel mínimo), un grano simple
  vec3 verdeCesped() {
    vec3 verde = vec3(0.13, 0.22, 0.06);
#ifndef SEDES
    verde *= 0.85 + 0.3 * azar2(floor(vUv * 3.0));
#endif
    return verde;
  }

  // los canteros de la plaza: ocho cuñas entre los caminos en cruz y en X, la vuelta del borde y el redondel
  // del medio. p en metros desde el centro; m = (mitad del ancho, mitad del fondo). Positivo dentro del césped (m).
  float cantero(vec2 p, vec2 m) {
    vec2 q = abs(p);
    float d = min(q.x, q.y) - 2.6; // los caminos en cruz
    d = min(d, min(m.x - q.x, m.y - q.y) - 5.2); // la vuelta del borde
    d = min(d, abs(q.x * m.y - q.y * m.x) / length(m) - 2.3); // los caminos en X, hacia las esquinas
    return min(d, length(p) - 9.5); // el redondel de la estatua
  }

  void main() {
    if (vExiste < 0.02 || vSube < 0.01) discard;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vMundo);
    if (dot(N, V) < 0.0) N = -N; // las dos caras, cada una con su luz
    vec3 tono = vColor;
    if (uDetalleZona > .5 && uColor == 1.) {
      // La piedra conserva la respuesta difusa. En el hierro fino evitamos
      // el ruido de alta frecuencia y el vidrio opalino sigue siendo opaco.
      float rasante = 1. - clamp(dot(N, V), 0., 1.);
      if (es(${glsl(MAT.CRISTAL)})) {
        tono = mix(tono * vec3(.94,.96,.95), vec3(.46,.6,.64), .46 * rasante * rasante);
      } else if (es(${glsl(MAT.HIERRO)})) {
        tono += vec3(.018,.022,.026) * rasante * rasante;
      }
    }
    if (es(${glsl(MAT.LISTON)}) && uDetalleZona > .5 && uColor == 1.) {
      float id = floor(vUv.x * .25);
      float u = vUv.x - 4. * id;
      float testa = step(.5, vUv.y);
      float v = vUv.y - testa;
      float semilla = azar2(vec2(id, 7.));
      float cerca = 1. - smoothstep(12., 32., distance(cameraPosition, vMundo));
      // En una vista rasante un píxel puede cubrir mucho largo de tabla,
      // aunque la fibra transversal siga ocupando varios píxeles.
      float veta = v + .005 * sin(4. * u + semilla * 31.) + .002 * sin(13. * u + id);
      float anchoVeta = fwidth(veta);
      float banda = 1. - smoothstep(.008, .020, anchoVeta);
      float fino = 1. - smoothstep(.003, .008, anchoVeta);
      float grano = .13 * sin(142. * veta + id) * banda
        + .087 * sin(356. * veta + 1.3 * sin(u * 7.)) * fino;
      if (uDetalleZona > 1.5) {
        grano += .055 * sin(820. * veta + id) * (1. - smoothstep(.001, .0038, anchoVeta));
      }
      float respaldo = step(3.5, mod(id, 5.));
      float mitad = abs(N.y) > .5 ? .05 : mix(.0275, .16, respaldo);
      // En las caras de corte u es constante. Solo se desgastan sus aristas.
      float extremo = min(u, 3.-u);
      float canto = testa > .5 ? mitad-abs(v) : min(extremo, mitad-abs(v));
      float pxCanto = fwidth(canto);
      float borde = (1.-smoothstep(0., .008 + .5*pxCanto, canto))
        * (1.-smoothstep(.005,.019,pxCanto));
      tono *= vec3(1.28,1.12,.94) * (1. + cerca*((semilla-.5)*.26 + grano + .31*borde));
    }
#ifdef SEDES
    if(es(${glsl(MAT.VANO)}) && uColor==1.) tono=carpinteriaSede(tono);
#endif
    float trazo = 0.0; // tinta que el material pone por su cuenta (barrotes, juntas, agujas del reloj)
    float hierba = float(es(${glsl(MAT.CESPED)})); // cuánto césped hay: en color lleva su textura (src/graficos/cesped.js)
    float claro = 0.0; // 1: en tinta no se raya por oscuro (el material ya puso su trazo)

    if (es(${glsl(MAT.TEJA)})) {
      // tejas: canales pendiente abajo e hiladas a lo ancho. De lejos se apagan a su tono medio, como las de las
      // casas (detalle(), src/shader/vanos.js): más finas que un píxel titilaban en rayas y puntos (#980)
      float cerca = 1.0 - smoothstep(0.11, 0.3, length(fwidth(vUv))); // de 1/5 a 1/2 teja por píxel
      float canal = abs(fract(vUv.x / 0.42) - 0.5) * 2.0;
      float hilada = fract(vUv.y / 0.55);
      tono *= mix(0.908, (0.78 + 0.3 * canal - 0.16 * step(0.86, hilada)) * (0.9 + 0.2 * azar2(floor(vUv / vec2(0.42, 0.55)))), cerca);
      trazo = mix(0.055, 0.55 * step(0.9, canal), cerca);
      claro = 1.0; // en tinta, papel con sus rayas, como los tejados de las casas
    } else if (es(${glsl(MAT.VERJA)})) {
      // reja: murete de piedra, barrotes con lanza, largueros y un poste cada 3 m
      float ancho = fwidth(vUv.x);
      float barrote = step(abs(fract(vUv.x / 0.16) - 0.5), 0.14 + ancho * 2.0);
      float poste = step(abs(fract(vUv.x / 3.0 + 0.5) - 0.5), 0.022);
      float larguero = step(abs(vUv.y - 0.42), 0.035) + step(abs(vUv.y - 1.08), 0.035);
      float murete = step(vUv.y, 0.32);
      float lleno = max(max(barrote * step(vUv.y, 1.2), poste), max(larguero, murete));
      // de lejos los barrotes no se resuelven: queda una trama pareja
      float lejos = smoothstep(0.05, 0.16, ancho);
      float trama = step(0.5, azar2(floor(gl_FragCoord.xy * 0.5))) * step(vUv.y, 1.2);
      if (mix(lleno, max(max(trama, poste), max(larguero, murete)), lejos) < 0.5) discard;
      tono = mix(tono, vec3(0.42, 0.39, 0.33), murete);
      trazo = 1.0 - murete;
    } else if (es(${glsl(MAT.JARDIN)})) {
      vec2 m = vColor.xy;
      if (vColor.z < -0.5) {
        // Suelo verde de cementerios: sin el diseño de canteros en cruz/X de jardines formales.
        tono = verdeCesped();
        hierba = 1.0;
        trazo = step(0.9, azar2(floor(vUv * 9.0))) * 0.25;
        claro = 1.0;
      } else {
        float d = cantero(vUv, m);
        float cesped = smoothstep(0.0, 0.12, d);
        float brocal = smoothstep(-0.28, -0.2, d) * (1.0 - cesped);
        // el piso: liso y claro; con la variante 1, el mosaico en damero de ~1900
        vec2 celda = floor(vUv / 0.9);
        float damero = mod(celda.x + celda.y, 2.0);
        vec3 piso = vec3(0.56, 0.52, 0.43) * (0.94 + 0.06 * azar2(floor(vUv / 2.0)));
#ifdef PAVIMENTOS
        piso *= juntaDeLosa(anchoPixel, detallePiso);
#endif
        piso = mix(piso, piso * mix(0.8, 1.06, damero), vColor.z);
        tono = mix(mix(piso, vec3(0.38, 0.36, 0.31), brocal), verdeCesped(), cesped);
        hierba = cesped;
        // en tinta el césped va punteado sobre el papel, no rayado como lo oscuro
        trazo = max(brocal * 0.8, cesped * step(0.86, azar2(floor(vUv * 9.0))) * 0.7);
        claro = 1.0;
        // y el damero, a pluma: las baldosas oscuras con una raya fina, solo en lo pavimentado
        float baldosa = vColor.z * (1.0 - damero) * (1.0 - cesped) * (1.0 - brocal);
        trazo = max(trazo, baldosa * 0.4 * step(0.5, fract((vUv.x + vUv.y) / 0.3)));
      }
    } else if (es(${glsl(MAT.TIERRA)})) {
      tono *= 0.9 + 0.16 * azar2(floor(vUv * 1.7)) + 0.06 * azar2(floor(vUv * 0.4));
      trazo = 0.35 * step(0.93, azar2(floor(vUv * 4.0)));
    } else if (es(${glsl(MAT.LONA)})) {
      tono *= 0.9 + 0.1 * sin(vUv.x * 9.0) * sin(vUv.y * 5.0);
    } else if (es(${glsl(MAT.RELOJ)})) {
      // la esfera del reloj: aro, marcas de las horas y dos agujas (uv de −1 a 1)
      float r = length(vUv);
      float ang = atan(vUv.x, vUv.y);
      float aro = step(0.84, r);
      float horas = step(0.62, r) * step(r, 0.8) * step(abs(fract(ang / 0.5236 + 0.5) - 0.5), 0.1);
      float larga = step(abs(vUv.x), 0.05) * step(0.0, vUv.y) * step(vUv.y, 0.7);
      float corta = step(abs(vUv.y - vUv.x * 0.35), 0.06) * step(0.0, vUv.x) * step(vUv.x, 0.45);
      trazo = max(max(aro, horas), max(larga, corta));
      tono = mix(vec3(0.85, 0.83, 0.76), vec3(0.03), trazo);
    } else if (es(${glsl(MAT.SILLAR)})) {
      // sillares: hiladas de 45 cm con las juntas a tresbolillo
      vec2 s = vec2(dot(vMundo.xz, vec2(0.7071)) * 1.4142, vMundo.y) / vec2(0.9, 0.45);
      s.x += 0.5 * mod(floor(s.y), 2.0);
      vec2 j = abs(fract(s) - 0.5);
      float junta = step(0.46, max(j.x, j.y));
      tono *= (0.88 + 0.2 * azar2(floor(s))) * (1.0 - 0.3 * junta);
      trazo = 0.5 * junta;
    }

    // la luz de la ciudad (hemisferio + sol, como MeshLambert): difuso = albedo / π × irradiancia
    // con la sombra arrojada (src/shader/sombra.js): en color, sin sol directo y más fría
    float sol = solEn(vMundo, N);
    vec3 ambiente = mix(uTierra, uCielo, N.y * 0.5 + 0.5), directa = uLuzSol * max(dot(N, uSol), 0.0);
    vec3 luz = ambiente + directa;
    bool esLuz = es(${glsl(MAT.LUZ)});
#ifdef SEDES
    // Los códigos del mercado se leen solo en color. En tinta siguen siendo superficies lisas.
    if (uColor==1.) {
      if (hierba > 0.) tono = mix(tono, hierbaDe(tono), hierba);
      if (es(${glsl(MAT.TIERRA_PLAZA)})) tono = tierraDePlaza(tono);
      else if (es(${glsl(MAT.TOLDO)})) tono = toldoDePlaza(tono);
      else if (es(${glsl(MAT.MIMBRE)})) tono *= .81+.24*granoCal(vec2(vMundo.x+vMundo.z,vAlto*39.));
      else if (es(${glsl(MAT.MADERA)})) tono *= .71+.33*granoCal(vec2(vMundo.x*5.,vAlto));
      else if (es(${glsl(MAT.PIEDRA)}) || es(${glsl(MAT.CAL)})) tono = frisoDePlaza(tono,N);
    }
#endif
    vec3 enColor = esLuz ? tono : tono * (ambiente + directa * sol) * luzDeColor(sol) * 0.3183;

    // tinta: papel bajo la misma luz; lo oscuro, rayado en diagonal (más tupido cuanto más oscuro) y la
    // sombra propia con una raya fina; el material agrega su trazo
    float oscuro = (1.0 - claro) * (1.0 - smoothstep(0.03, 0.42, dot(tono, vec3(0.3, 0.5, 0.2))));
    float diag = fract((gl_FragCoord.x + gl_FragCoord.y) / 4.0);
    float otra = fract((gl_FragCoord.x - gl_FragCoord.y) / 4.0);
    float sombra = 1.0 - smoothstep(-0.1, 0.25, dot(N, uSol));
    float raya = max(step(1.0 - 0.75 * oscuro, diag), 0.55 * sombra * step(0.72, otra));
    vec3 papel = uPapel * luz * 0.3183;
    // la sombra arrojada, rayada como en la ciudad (la propia ya tiene su raya fina)
    // (gruesa y casi negra en los pisos: la plaza, los jardines, la tierra)
    float piso = float(es(${glsl(MAT.JARDIN)}) || es(${glsl(MAT.TIERRA)}));
    float arrojada = rayadoSombra((1.0 - sol) * step(0.0, dot(N, uSol)), vMundo, piso);
    vec3 enTinta = mix(papel, TINTA_SOMBRA, clamp(max(max(raya * 0.85, arrojada), trazo * 0.85), 0.0, 1.0));
    if (esLuz) enTinta = papel;

    gl_FragColor = vec4(mix(enTinta, enColor, uColor), 1.0);
    #include <colorspace_fragment>
  }`

const COMUNES = ['uColor', 'uOla', 'uAnchoOla', 'uEpocaDe', 'uEpocaA', 'uOlaEpoca',
  ...UNIFORMS_RELIEVE]

/** Las luces de main.js (HemisphereLight 1.6 y DirectionalLight 2.2), ya multiplicadas por su intensidad. */
export const LUZ_CIUDAD = Object.freeze({ cielo: [0xfff4e0, 1.6], tierra: [0x6b5a48, 1.6], sol: [0xfff1d6, 2.2] })
const luz = ([color, intensidad]) => new Color(color).multiplyScalar(intensidad)

// Las capas opcionales se registran por visita antes de crear las distintas mallas.
export const personalizarHito = new WeakMap()

/** `U`: los uniforms de la ciudad, compartidos; `sol`: la posición de la luz direccional. */
export function crearMaterialHitos({ U }) {
  const faltan = COMUNES.filter((k) => !U[k])
  if (faltan.length) throw new Error(`hitos: faltan uniforms de la ciudad (${faltan.join(', ')})`)
  const material = new ShaderMaterial({
    uniforms: {
      // el sol y el mapa de sombras de la ciudad; sin ellos (un U a medias), los de respaldo: el sol de siempre
      // y el mapa apagado (el sampler de sombra necesita su entrada aunque no se lea)
      ...uniformsDeLuz(),
      uDetalleZona: U.uDetalleZona ?? { value: 0 },
      uPuestos: U.uPuestos ??= { value: 0 },
      uEstatua: U.uEstatua ?? { value: 0 },
      ...Object.fromEntries(COMUNES.map((k) => [k, U[k]])),
      uMallaSuelo: U.uMallaSuelo ?? { value: new Vector2(0, 0) }, // sin malla del suelo, el relieve mismo
      ...Object.fromEntries(UNIFORMS_DE_LUZ.filter((k) => U[k]).map((k) => [k, U[k]])),
      uLuzSol: U.uLuzSol ?? { value: luz(LUZ_CIUDAD.sol) },
      uCielo: { value: luz(LUZ_CIUDAD.cielo) },
      uTierra: { value: luz(LUZ_CIUDAD.tierra) },
      uPapel: { value: new Color(0xf1e6cd) }, // el papel de las paredes de la ciudad en tinta
    },
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    side: DoubleSide,
  })
  personalizarHito.get(U)?.(material)
  return material
}

/**
 * Los hitos vistos desde el sol, para el mapa de sombras (src/acabado.js): el mismo vértice, sin color.
 * Las rejas no tiran sombra (sus barrotes se dibujan en el fragment: desde el sol serían un muro).
 */
export function crearMaterialSombraHitos(material) {
  return new ShaderMaterial({
    defines: { SOMBRA_HITOS: 1, ...material.defines },
    uniforms: material.uniforms,
    vertexShader: VERTICE,
    fragmentShader: /* glsl */ `
      varying float vExiste, vSube; flat varying float vMat;
      void main() {
        // Los suelos verdes siguen el DEM; no arrojan una sombra de losa sobre la ladera.
        if (vExiste < 0.02 || vSube < 0.01 || abs(vMat - ${glsl(MAT.VERJA)}) < 0.5 || abs(vMat - ${glsl(MAT.JARDIN)}) < 0.5) discard;
        gl_FragColor = vec4(1.0);
      }`,
    side: DoubleSide,
  })
}
