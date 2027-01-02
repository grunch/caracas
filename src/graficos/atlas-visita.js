import { MAT } from '../hitos/lienzo.js'
import { crearGestorTexturas } from './texturas.js'

// Cuánto relieve lleva un hito (GLSL). El friso de cal es de las paredes claras, con los mismos límites que su pátina
// (patinaDeCal, extension.js): ni los pisos ni lo oscuro (granito, bronce, hierro, copas) lo llevan. Se apaga de a poco.
export const fuerzaDeRelieve = (normal, tono) => `(es(${MAT.LISO}.0) || es(${MAT.CAL}.0) ?
    (1. - smoothstep(.18, .65, abs(${normal}.y))) * smoothstep(.25, .57, dot(${tono}, vec3(.213, .715, .072))) : 1.)`

// Una sola lectura. El relieve se deriva en pantalla y se atenúa antes de
// perder resolución. La media texela de margen impide mezclar celdas.
const acabado = /* glsl */ `
  uniform sampler2D uAtlasVisita;
  uniform float uConAtlas, uBrilloAtlas;
  vec3 detalleVisita(vec3 color, float celda, vec3 pos, vec3 n, vec3 v, vec3 luz, float sol) {
    vec2 p = .16 * (abs(n.y) > .65 ? pos.xz : vec2(abs(n.x) > abs(n.z) ? pos.z : pos.x, pos.y));
    float peso = (1.-smoothstep(75.,155.,distance(cameraPosition,pos))) *
                 (1.-smoothstep(.011,.029,max(length(dFdx(p)),length(dFdy(p)))));
    vec2 origen = vec2(mod(celda,3.), floor(celda/3.));
    vec2 tam = vec2(textureSize(uAtlasVisita,0));
    vec2 lado = tam / vec2(3.,2.);
    vec4 material = textureLod(uAtlasVisita,(origen*lado+.5+fract(p)*(lado-1.))/tam,0.);
    vec3 dx = dFdx(pos), dy = dFdy(pos);
    vec3 pendiente = dFdx(material.b)*normalize(dx) + dFdy(material.b)*normalize(dy);
    vec3 normal = normalize(n-.28*pendiente);
    float relieve = dot(normal-n,luz)*sol;
    float brillo = pow(max(0.,dot(reflect(-luz,normal),v)),16.) * (1.-material.g) * sol;
    return color * (1.+peso*(.26*(material.r-.5)+relieve+.13*brillo*uBrilloAtlas-.035*material.a));
  }
`

const hitos = /* glsl */ `
  float celdaVisita = -1.;
  if (es(${MAT.CAL}.) || es(${MAT.LISO}.)) celdaVisita = 0.;
  if (es(${MAT.TIERRA_PLAZA}.) || es(${MAT.PIEDRA}.) || es(${MAT.CAMINO}.)) celdaVisita = 3.;
  if (es(${MAT.FRONDAS}.)) celdaVisita = 4.;
  if (celdaVisita >= 0.) enColor = mix(enColor, detalleVisita(enColor,celdaVisita,vMundo,N,V,uSol,sol), ${fuerzaDeRelieve('N', 'tono')});
`
// Las hojas recortadas (4) no lo llevan: traen su propia lámina, son muchas capas y descartan píxeles. Después de un
// discard las derivadas de detalleVisita no valen en los vecinos, y el borde de cada hoja salía negro.
const bosque = 'if (vParte < 3.5) enColor = detalleVisita(enColor,vParte == 1. ? 2. : 4.,vMundo,N,V,uSol,clamp(luz,0.,1.));'

export function atlasDeVisita(liviano, pedirCuadro, luz = null) {
  const fisica = !!luz
  const uBrilloAtlas = luz?.uReflejos ?? { value: 1 }
  const uAtlasVisita = { value: null }, uConAtlas = { value: 0 }
  const gestor = crearGestorTexturas({
    cargar: async (lado, signal) => (await import('./atlas-patrones.js')).crearAtlas(lado, signal, fisica),
  })
  let uso
  function actualizar(distancia, color, camara, altoPx) {
    // Un motivo de 10 m. La focal cambia con la visita, el zoom y la resolución efectiva.
    const px = fisica ? altoPx * (camara.zoom ?? 1) * 5 /
      (Math.tan(camara.fov * Math.PI / 360) * Math.max(.01, distancia)) : 0
    if (!color || (fisica ? px < 12 : distancia > 160)) {
      if (!uso) return
      uConAtlas.value = 0
      uAtlasVisita.value = null
      uso.liberar()
      uso = null
    } else if (!uso && (fisica ? px >= 16 : distancia <= 110)) {
      const pedido = uso = gestor.adquirir(liviano ? 128 : 256)
      return pedido.lista.then(textura => {
        if (!textura || pedido !== uso) return
        uAtlasVisita.value = textura
        uConAtlas.value = 1
        pedirCuadro(2)
      })
    }
  }
  function instalar(material, codigo) {
    Object.assign(material.uniforms, { uAtlasVisita, uConAtlas, uBrilloAtlas })
    const aplicar = `if (uConAtlas > .5 && uColor == 1.) { ${codigo} }\n`
    material.fragmentShader = acabado + material.fragmentShader.replace('gl_FragColor', aplicar+'gl_FragColor')
  }
  return {
    uniforms: { uAtlasVisita, uConAtlas },
    actualizar, estado: gestor.estado,
    hitos: m => { if (!m.defines.LUZ_FISICA) instalar(m, hitos) },
    bosque: m => instalar(m, bosque),
  }
}
