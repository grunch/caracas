import { GLSL_MEDIDAS, GLSL_TIPOS } from '../medidas.js'
import { BoxGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from 'three'
import { nivelDetalle, piezasDeFrente } from '../detalle-colonial-plan.js'
import { crearMaterialHitos, crearMaterialSombraHitos } from '../hitos/material.js'
import { lineal } from '../hitos/lienzo.js'
import { materialPara, semillaPieza } from './materiales.js'
import { trazarTorre, frentesTorre } from './torre-trazado.js'
import { instalarAcabados, hierro } from './torre-materiales.js'

const VENTANA = 1, PUERTA = 2
const panos = largo => Math.max(1, Math.floor(largo / 3.8 + 0.3))

/** El modelo conserva sus fachadas dibujadas. Las piezas se apoyan en ellas, en metros
 * desde el mismo origen de aPared. Un frente puede ser solo un tramo de la pared. */
export function piezasTorre(f) {
  const p = piezasDeFrente(f)
  const alto = f.altoPiso * f.pisos, ancho = f.hasta - f.desde, mitad = (f.desde + f.hasta) / 2
  const cal = 0xeadfc6, madera = 0x694431
  const caja = (tipo, x, y, z, w, h, d, color, fino = false, vano = 0, i = 0) => {
    if (x - w / 2 < f.desde - 0.001 || x + w / 2 > f.hasta + 0.001 || y + h / 2 > alto) return
    p.push({ tipo, x, y, z, w, h, d, color, fino, vano, i })
  }
  // Por debajo del faldón existente. La primera grada de cornisa y los balcones ya los dio #212.
  caja('filete', mitad, alto - 0.35, 0.05, ancho, 0.05, 0.11, cal)
  caja('alero', mitad, alto - 0.1, 0.18, ancho, 0.12, 0.4, madera)
  const canes = Math.floor(ancho / 0.76)
  for (let j = 0; j < canes; j++) {
    caja('can', f.desde + (j + 0.5) * ancho / canes, alto - 0.23, 0.22, 0.1, 0.14, 0.24, madera, true)
  }
  // Medidas coloniales, aMedida y rectVano en shader/fachada.js y shader/vanos.js.
  const e = f.altoPiso > 4.6 ? Math.min(f.altoPiso / 4.6, 1.2) : Math.max(0.5, Math.min(1, (f.altoPiso - 0.65) / 3.3))
  const n = panos(f.largo), paso = f.largo / n
  const dintel = 3.25 * e, pie = 0.55 * e, h = dintel - pie, puerta = 3.3 * e
  const radio = Math.min(1.1, Math.max(0.3, paso / 2 - 0.3))
  if (f.largo < 1.8) return p
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * paso
    const margen = Math.min(x - f.desde, f.hasta - x)
    if (margen < 0.75) continue
    caja('repisa', x, pie - 0.07, 0.13, 1.34, 0.14, 0.32, cal, false, VENTANA, i)
    caja('guardapolvo', x, dintel + 0.09, 0.14, 1.38, 0.18, 0.34, cal, false, VENTANA, i)
    caja('ceja', x, dintel + 0.21, 0.16, 1.48, 0.06, 0.38, cal, true, VENTANA, i)
    for (const lado of [-1, 1]) {
      caja('bastidor', x + lado * 0.52, pie + h / 2, 0.11, 0.08, h, 0.24, madera, false, VENTANA, i)
    }
    for (const y of [pie + 0.05, dintel - 0.05]) {
      caja('travesaño', x, y, 0.19, 0.96, 0.1, 0.08, madera, true, VENTANA, i)
    }
    // Reja volada dentro del bastidor, sólo en el detalle cercano.
    for (let j = -2; j <= 2; j++) {
      caja('reja', x + j * .16, pie + h / 2, .2, .035, h - .12, .04, 0x353e32, true, VENTANA, i)
    }
    if (margen < radio + 0.29) continue
    for (const lado of [-1, 1]) {
      caja('jamba', x + lado * (radio + 0.11), puerta / 2, 0.07, 0.22, puerta, 0.18, cal, false, PUERTA, i)
      caja('basa', x + lado * (radio + 0.11), 0.2, 0.09, 0.28, 0.4, 0.22, cal, true, PUERTA, i)
    }
    caja('portada', x, puerta + 0.11, 0.07, 2 * radio + 0.44, 0.22, 0.18, cal, false, PUERTA, i)
    caja('moldura', x, puerta + 0.26, 0.11, 2 * radio + 0.56, 0.08, 0.26, cal, true, PUERTA, i)
  }
  return p
}

function acabado(f, c) {
  const pieza = [c.tipo, c.x, c.y].join('/')
  if (c.tipo === 'reja' || c.tipo === 'barrote' || c.tipo === 'pasamanos') {
    return hierro[semillaPieza(f.semilla, pieza) % hierro.length]
  }
  if (c.tipo === 'losa') return c.color
  return materialPara(c.color === 0x694431 ? 'madera' : 'friso', { casa: f.semilla, pieza }).color
}

// Se decide en GPU para conservar la precisión del azar con seno de tipoDeVano. En CPU los
// redondeos de Math.sin cambian qué paños de la planta baja quedan ciegos en cada dispositivo.
const instancias = /* glsl */ `
  uniform float uAcabadoTorre;
  attribute vec4 aVano, aMarco;
  attribute vec3 aCentro, aTam, aAcabado;
  ${GLSL_MEDIDAS}
  ${GLSL_TIPOS}
  bool corresponde() {
    if (aVano.w == 0.0) return true;
    float largo = aVano.x, i = aVano.y, n = aVano.z;
    float sem = fract(aHito.y * 0.0137) * 97.0 + fract(largo * 0.731) * 13.0;
    float estilo = aAncla.z, piso = aAncla.w;
    if (aVano.w < 0. && azar(sem * 3.3 + i * 5.1 + piso * 1.7) < (aVano.w == -2. ? 0.4 : 0.5)) return false;
    return tipoDeVano(medidas(estilo), estilo, sem, i, n, piso) == abs(aVano.w);
  }
  vec3 orientar(vec3 p) {
    vec2 planta = aMarco.xy * p.x + aMarco.zw * p.z;
    return vec3(planta.x, p.y, planta.y);
  }`

export function materialesDePiezas(U, activo) {
  const material = crearMaterialHitos({ U })
  material.uniforms.uAcabadoTorre = activo
  // Como en #212, conservamos del hito el contrato de ola, época, luz y sombra. Cada pieza
  // usa el suelo de la casa, sin la terraza ni los 12 cm de levante de los hitos.
  material.vertexShader = material.vertexShader
    .replace('void main() {', instancias + '\n  void main() {')
    .replace('if (sube < 0.01', 'if (!corresponde() || sube < 0.01')
    .replace(/float piso\s*=\s*pisoDeHito[\s\S]*?vAlto\s*=\s*position\.y;/, `
      vec3 pieza = aCentro + orientar(position * aTam);
      float piso = sueloEn(aAncla.xy);
      // Una jamba baja hasta la calle aunque el ancla del patio esté más arriba.
      if (aHito.w > 0.5) {
        float desnivel = sueloEn(pieza.xz) - piso;
        if (aHito.w > 1.5) pieza.y += desnivel;
        else if (position.y < 0.0) pieza.y += min(desnivel, 0.0) - 0.04;
      }
      vMundo = vec3(pieza.x, piso + pieza.y * sube * vExiste, pieza.z);
      vNormal = orientar(normal);
      vColor = mix(aColor, aAcabado, uAcabadoTorre);
      vUv = uv;
      vMat = aHito.z;
      vAlto = pieza.y;`)
  const sombra = crearMaterialSombraHitos(material)
  sombra.vertexShader = material.vertexShader
  return { material, sombra }
}

const cajaUnidad = new BoxGeometry()
const adosadas = new Set(['cornisa','filete','pilastra','friso','marco','dintel','postigo','repisa'])

/** Una sola caja por nivel. Sin matrices ni índices replicados por pieza. */
export function geometria(piezas, general = false) {
  const g = new InstancedBufferGeometry().copy(cajaUnidad)
  // La última cara (-Z local) queda dentro del muro. Un balcón, una reja
  // separada o un lote mixto conservan las seis caras en la misma llamada.
  if (general && piezas.every(({c}) => adosadas.has(c.tipo) && c.z < c.d / 2 && c.y > c.h / 2)) {
    g.setDrawRange(0, 30)
  }
  g.clearGroups()
  g.instanceCount = piezas.length
  const atributo = (nombre, n, leer) => {
    const datos = new Float32Array(piezas.length * n)
    piezas.forEach(({ f, c }, i) => datos.set(leer(f, c), i * n))
    g.setAttribute(nombre, new InstancedBufferAttribute(datos, n))
  }
  atributo('aCentro', 3, (f, c) => [
    f.origen[0] + f.eje[0] * c.x + f.normal[0] * c.z, c.y,
    f.origen[1] + f.eje[1] * c.x + f.normal[1] * c.z,
  ])
  atributo('aMarco', 4, f => [...f.eje, ...f.normal])
  atributo('aTam', 3, (f, c) => [c.w, c.h, c.d])
  atributo('aVano', 4, (f, c) => [f.largo, c.i ?? 0, c.n ?? panos(f.largo), (c.vano ?? 0) * (c.cerrado ? -1 : 1)])
  atributo('aAncla', 4, (f,c) => [...f.ancla, f.estilo ?? 0, c.piso ?? 0])
  atributo('aHito', 4, (f, c) => [
    Math.round(Math.hypot(...f.ancla)), f.semilla, 0, ['basa','umbral'].includes(c.tipo) ? 2 : ['jamba','hoja'].includes(c.tipo) ? 1 : 0,
  ])
  atributo('aVida', 2, f => f.vida)
  atributo('aColor', 3, (f, c) => lineal(c.color))
  if (general) g.setAttribute('aAcabado', g.attributes.aColor)
  else atributo('aAcabado', 3, (f, c) => lineal(acabado(f, c)))
  return g
}

export function crearFachadas({ coords, ciudad, U, liviano = false, general = false, traza = trazarTorre(coords) }) {
  const grupo = new Group(), activo = { value: 0 }
  grupo.name = 'La Torre · fachadas'
  grupo.userData.categoria = 'fachadas'
  const restaurar = instalarAcabados(ciudad.material, traza, activo, general)
  const { material, sombra } = materialesDePiezas(U, activo)
  const frentes = [], niveles = new Map()
  let listo = false

  function crear(epoca, fino) {
    const piezas = []
    for (const f of frentes) {
      if (f.vida[0] !== epoca) continue
      for (const c of piezasTorre(f)) if (c.fino === fino) piezas.push({ f, c })
    }
    if (!piezas.length) return null
    const m = new Mesh(geometria(piezas), material)
    m.name = `La Torre · ${epoca === 1 ? 1772 : 1936} · ${fino ? 'molduras y canes' : 'vanos y balcones'}`
    m.frustumCulled = false
    m.castShadow = true
    m.customDepthMaterial = sombra
    m.visible = false
    grupo.add(m)
    return m
  }

  return {
    grupo,
    agregar(paquete) { frentes.push(...frentesTorre(paquete, traza)) },
    finalizar() { listo = true },
    actualizar({ epoca, distancia, materiales, volumen }) {
      if (!listo) return false
      const vigente = epoca === 1 || epoca === 5
      activo.value = vigente && materiales ? 1 : 0
      let cambio = false
      for (const corte of [1, 5]) {
        const anterior = niveles.get(corte)
        const nivel = volumen && epoca === corte ? nivelDetalle(distancia, anterior?.nivel ?? 0, liviano) : 0
        if (nivel === (anterior?.nivel ?? 0)) continue
        const lote = anterior ?? { mallas: [] }
        while (lote.mallas.length < nivel) lote.mallas.push(crear(corte, lote.mallas.length === 1))
        lote.mallas.forEach((m, i) => {
          if (m && m.visible !== (i < nivel)) {
            m.visible = i < nivel
            cambio = true
          }
        })
        lote.nivel = nivel
        niveles.set(corte, lote)
      }
      return cambio
    },
    liberar() {
      listo = false
      restaurar()
      for (const m of grupo.children) m.geometry.dispose()
      grupo.clear()
      niveles.clear()
      frentes.length = 0
      material.dispose()
      sombra.dispose()
    },
  }
}
