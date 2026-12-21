import { Vector3 } from 'three'
import { materialPara } from './materiales.js'
import { lineal } from '../hitos/lienzo.js'

// #212 ya usaba verde ennegrecido en las barandas. Dos grados más de oxidación cálida.
export const hierro = [0x353e32, 0x383532, 0x56453d]
const rgb = tono => `vec3(${lineal(tono).map(v => v.toFixed(4)).join(', ')})`
const tonos = id => materialPara(id).paleta.map(rgb)
const [cal, ocre, blanco] = tonos('friso')
const [roja, oscura, clara, vieja] = tonos('teja')
const [cedro, nogal, miel] = tonos('madera')

// Semiplanos del cuadrilátero en metros, normales hacia dentro cualquiera sea su orientación.
function bordes({ poligono, centro }) {
  return poligono.map(([x, z], i) => {
    const [u, v] = poligono[(i + 1) % poligono.length]
    const n = new Vector3(z - v, u - x, x * v - z * u)
    if (n.dot(new Vector3(...centro, 1)) < 0) n.negate()
    return n
  })
}

const mascara = /* glsl */ `
  uniform float uAcabadoTorre;
  uniform vec3 uBordesTorre[4];
  bool enTorre(vec2 a) {
    vec3 p = vec3(a, 1.0);
    return dot(uBordesTorre[0], p) >= 0.0 && dot(uBordesTorre[1], p) >= 0.0
        && dot(uBordesTorre[2], p) >= 0.0 && dot(uBordesTorre[3], p) >= 0.0;
  }`

const colores = /* glsl */ `
  bool deTorre() { return vInfo.x < 0.0 && uColor == 1.0; }
  vec3 maderaTorre(float s) {
    return mix(mix(${cedro}, ${nogal}, azar(s * 3.3)), ${miel}, azar(s * 1.7));
  }
  vec3 hierroTorre() {
    return mix(${rgb(hierro[0])}, ${rgb(hierro[2])}, azar(vInfo.y * 0.37));
  }
  vec3 arcillaTorre(float s) {
    return mix(mix(${oscura}, ${vieja}, azar(s * 0.7)),
               mix(${roja}, ${clara}, azar(s * 1.3)), azar(s * 5.3));
  }`

const caliza = /* glsl */ `
  vec3 frisoTorre(vec3 base, vec2 p, float sem, float w) {
    float parche = manchas(p * vec2(0.64, 0.48) + sem);
    float grano = (ruido(p * 26.0 + sem) - 0.5) * detalle(0.09, w);
    float humedo = 1.0 - smoothstep(0.1, 0.55 + 0.6 * parche, p.y);
    vec3 cal = mix(mix(${ocre}, ${blanco}, azar(vInfo.y * 1.17)), ${cal}, parche);
    vec3 muro = mix(base, cal, 0.38 + 0.2 * parche);
    vec3 pie = mix(vec3(0.19, 0.23, 0.20), vec3(0.43, 0.24, 0.16), azar(vInfo.y * 2.73));
    float bajo = 1.0 - smoothstep(0.8 - w, 0.8 + w, p.y);
    muro = mix(muro, pie, 0.79 * bajo);
    muro *= 1.0 - 0.23 * banda(p.y, 0.78, 0.84, w) * detalle(0.3, w);
    return muro * (0.89 + 0.19 * parche + 0.17 * grano - 0.3 * humedo);
  }`

/** La distancia aInfo.x ya se consumió en el vértice.
 * En el fragmento aprovechamos el signo de su copia plana, sin interpoladores extra. */
export function instalarAcabados(material, traza, activo, general = false) {
  const compilar = material.onBeforeCompile, clave = material.customProgramCacheKey
  const base = clave.call(material)
  const limites = { value: bordes(traza) }
  material.customProgramCacheKey = () => base + (general ? ':ciudad-v1' : ':torre-v1')
  material.onBeforeCompile = function (s, renderer) {
    compilar.call(this, s, renderer)
    s.uniforms.uAcabadoTorre = activo
    s.uniforms.uBordesTorre = limites
    // El plugin de Vite compacta tanto el GLSL de origen como los patrones marcados.
    s.vertexShader = s.vertexShader
      .replace('attribute vec2 aAncla;', 'attribute vec2 aAncla;' + mascara)
      .replace('bool esPiso', `if (uAcabadoTorre > 0.5 && vPaleta > 0.5 && aInfo.w > 0.5 && enTorre(ancla)) vInfo.x = -1.0;
        bool esPiso`)
    s.fragmentShader = s.fragmentShader
      .replace('vec3 madera(float', colores + '\n  vec3 madera(float')
      .replace(/* glsl */ `float k = azar(semilla * 9.1);`, 'if (deTorre()) return maderaTorre(semilla); $&')
      .replaceAll(/* glsl */ `mix(c, HIERRO, hierro)`, 'mix(c, deTorre() ? hierroTorre() : HIERRO, hierro)')
      .replace(/* glsl */ `vec3 mad = madera(semilla, estilo);`, `$&
        if (deTorre()) mad *= 1.0 + 0.4 * (ruido(vec2(q.x * 58.0, q.y * 2.1) + sem) - 0.5) * detalle(0.1, w);`)
      .replace(/* glsl */ `vec3 r = rectVano(tipo, m, p);`, `$&
        if (deTorre() && es(tipo, PUERTA) && piso < 0.5) y = max(y, 0.05);`)
      .replace('void textura(', caliza + '\n  void textura(')
      .replace(/* glsl */ `textura(c, k, estilo, semilla, sem, piso, u, h, w2);`, `$&
        if (deTorre()) c = frisoTorre(c, vec2(u, h), sem, max(w2.x, w2.y));`)
      .replace('vec3 teja(float semilla) {', '$& if (deTorre()) return arcillaTorre(semilla);')
      .replace(/* glsl */ `c *= mix(0.84, detalleTeja, cerca);`, `$&
        if (deTorre()) c *= 1.0 + cerca * (0.32 * (tono - 0.5) + 0.2 * lomo - 0.2 * labio);`)
      .replace('mix(teja(semilla),c,0.18)', `mix(teja(semilla), c, deTorre() ? 0.84 : ${general ? '0.55' : '0.18'})`)
  }
  material.needsUpdate = true
  return () => {
    material.onBeforeCompile = compilar
    material.customProgramCacheKey = clave
    material.needsUpdate = true
  }
}
