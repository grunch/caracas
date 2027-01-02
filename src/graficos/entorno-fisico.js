import {darTextura} from './superficies/fibras.js'
import {penumbra,sombrasDeCalle} from './penumbra.js'
import { coberturaEpocas } from './despliegue.js'
import { extenderFirme } from './superficies/red.js'
import { crearContactos } from './personas/contacto.js'
import { integrarVanos } from './superficies/vanos.js'
import { superficiesHito, superficiesCiudad } from './superficies/biblioteca.js'
import { usaDetalleDeZona } from '../graficos.js'
import { relieveVisita } from './relieve-visita.js'
import { reflejo, reflejoDeHito, acabadoCiudad } from './reflejo.js'
import { fuerzaDeRelieve } from './atlas-visita.js'
import { Color, PMREMGenerator, Scene } from 'three'
import { Sky } from 'three/addons/objects/Sky.js'
import { personalizarHito } from '../hitos/material.js'
import { GLSL_HOY } from '../shader/hoy.js'

export function atmosfera(direccion) {
  const cielo = new Sky()
  cielo.scale.setScalar(100)
  const { uniforms: u } = cielo.material
  u.turbidity.value = 3.2
  u.rayleigh.value = 1.6
  u.mieCoefficient.value = .004
  u.mieDirectionalG.value = .78
  u.sunPosition.value.copy(direccion).multiplyScalar(450000)
  // La mitad inferior del cubo representa luz rebotada en tierra.
  u.uSueloEntorno = { value: new Color(0x8f7d65) }
  cielo.material.fragmentShader = 'uniform vec3 uSueloEntorno;\n' + cielo.material.fragmentShader
    .replace('gl_FragColor = vec4( texColor, 1.0 );',
      'gl_FragColor = vec4(mix(uSueloEntorno, texColor, smoothstep(-.04,.04,direction.y)), 1.);')
  return cielo
}

function precalcular(renderer, direccion, valle) {
  const escena = new Scene()
  const cielo = atmosfera(direccion)
  if(valle){
    const m=cielo.material
    m.fragmentShader=valle.cieloDelValle+m.fragmentShader.replace('texColor, smoothstep','1.76*cieloValle(direction,vSunDirection), smoothstep')
  }
  escena.add(cielo)
  const generador = new PMREMGenerator(renderer)
  const anterior = renderer.getRenderTarget()
  const ajustes = ['autoClear','autoClearColor','autoClearDepth','autoClearStencil'].map(k => [k,renderer[k]])
  try {
    // En r187 la cara mínima del PMREM es 256. El destino conserva sus propios mipmaps.
    return generador.fromScene(escena, 0, .1, 200, { size: 256 })
  } finally {
    renderer.setRenderTarget(anterior)
    for (const [k,v] of ajustes) renderer[k] = v
    generador.dispose()
    cielo.geometry.dispose()
    cielo.material.dispose()
  }
}

const irradiancia = (local = '') => /* glsl */ `
  uniform samplerCube uEntorno;
  uniform vec3 uCieloColor, uTierraColor;
  uniform float uNivelCielo;
  // Curva de los niveles GGX de PMREMGenerator de Three.js r187.
  vec3 cieloFiltrado(vec3 dir, float r) {
    return textureLod(uEntorno,dir,uNivelCielo*r*(2.-r)).rgb*.24;
  }
  ${relieveVisita}
  ${local}
  ${reflejo}
`

// La mezcla con la cartografía actual requiere sus dos muestreadores. Usar una variante
// sin los mapas de iluminación mientras se ve la capa, incluidas ambas transiciones.
export function aplicarEntorno({ material, U }, mapa, atlas, params, ampliar = params && coberturaEpocas(params)) {
  const piloto = atlas && params && usaDetalleDeZona(params) && !params.getAll('sinDetalle').includes('superficies')
  const ambiente = new Color(0xfff5e4).multiplyScalar(.015)
  const sombras=piloto && ampliar && params.get('realismo')==='1' && !params.getAll('sinDetalle').includes('penumbra')
  if (piloto) U.contactos = crearContactos()
  const luz = {
    ...atlas?.uniforms,
    uEntorno: { value: mapa }, uReflejos: U.uReflejos ?? { value: 1 }, uNivelCielo: { value: mapa.mipmaps.length-1 },
    uCieloColor: { value: new Color(0xa4bff0).multiplyScalar(.44).add(ambiente) },
    uTierraColor: { value: new Color(0x625060).multiplyScalar(.44).add(ambiente) },
    uLuzSol: U.uLuzSol,
  }
  const previo = material.onBeforeCompile, clave = material.customProgramCacheKey()
  let hoy = false
  // Las capas posteriores capturan la clave al instalarse. Three también incluye los defines.
  material.defines = { ...material.defines, CARTOGRAFIA_ACTUAL: 0 }
  material.customProgramCacheKey = () => clave + (piloto ? (ampliar ? ':epocas' : ':zona') : '') + (hoy ? ':hoy' : ':cielo')
  material.onBeforeCompile = function(s, r) {
    previo.call(this,s,r)
    if (hoy) return
    Object.assign(s.uniforms, luz)
    if (piloto) s.uniforms.uDetalleZona = U.uDetalleZona
    if (piloto) s.fragmentShader = integrarVanos(s.fragmentShader)
    if (piloto && ampliar) s.fragmentShader = extenderFirme(s.fragmentShader)
    s.fragmentShader = '#define LUZ_FISICA 1\n' + s.fragmentShader
      .replace(GLSL_HOY, 'uniform vec3 uLuzSol;\n'+irradiancia(piloto ? superficiesCiudad : '')+acabadoCiudad)
      .replace(/if\s*\(esSuelo\s*>\s*0\.5\)\s*diffuseColor\.rgb\s*=\s*hoyEn\([^;]+;/, '')
      .replace(/outgoingLight\s*=\s*mix\(conRaya,\s*conSol,\s*uColor\);/,
        'conSol = luzSuperficie(diffuseColor.rgb,nMundo,normalize(cameraPosition-vMundo),uSol,sol,acabadoCiudad(piso,vCubierta,empedrado),celdaCiudad(piso,vTecho),planoVisita(nMundo),gFriso);\n$&')
  }
  material.needsUpdate = true
  // El material compartido también se instancia en balcones y fachadas cercanas.
  personalizarHito.set(U, m => {
    m.defines.LUZ_FISICA = 1
    if (piloto) {
      m.defines.DAMERO_PLAZA = 1
      if (ampliar) m.defines.ENSAYO_EPOCAS = 1
      // Ensayo optativo hasta disponer de comparaciones en hardware móvil.
      if (sombras || params.has('sombrasPaseo')) m.defines.SOMBRAS_PASEO = 1
      const { uContactos, uCantidadContactos } = U.contactos
      Object.assign(m.uniforms, { uContactos, uCantidadContactos })
    }
    Object.assign(m.uniforms, luz)
    if(piloto && U.rebote)Object.assign(m.uniforms,U.rebote.uniforms)
    let fisica=irradiancia(piloto ? superficiesHito : '')
    if(piloto && U.rebote){
      fisica=U.rebote.glsl+fisica.replace(/vec3 difusa\s*=/,
        'if(uColor==1. && uDetalleZona>1.5)cavidad=rebotePlaza(n,cavidad,vMundo,vAlto);\n$&')
    }
    if(piloto && ampliar && params.get('realismo')==='1' && !params.getAll('sinDetalle').includes('fibras')){
      m.defines.FIBRAS_MERCADO=1
      fisica=darTextura(fisica)
    }
    if(sombras)fisica=fisica.replace('vec3 luzSuperficie(',penumbra+'\nvec3 luzSuperficie(')
    m.fragmentShader = m.fragmentShader.replace('void main() {', fisica+reflejoDeHito+'\nvoid main() {')
      .replace(/tono\s*\*\s*\(ambiente\s*\+\s*directa\s*\*\s*sol\)\s*\*\s*luzDeColor\(sol\)\s*\*\s*0\.3183/, `luzSuperficie(tono,N,V,uSol,sol,acabadoHito(tono),celdaHito(),planoVisita(N),${fuerzaDeRelieve('N', 'tono')})`)
    if(sombras)m.fragmentShader=sombrasDeCalle(m.fragmentShader)
  })
  return {
    entorno(textura) { luz.uEntorno.value=textura },
    get reflejosActivos() { return luz.uReflejos.value === 1 },
    reflejos(activos) { luz.uReflejos.value = activos ? 1 : 0 },
    actualizar(opacidadHoy) {
      if (hoy === (opacidadHoy > 0)) return
      hoy = !hoy
      material.defines.CARTOGRAFIA_ACTUAL = Number(hoy)
      material.needsUpdate = true
    },
  }
}

export function iluminar(renderer, ciudad, luz, atlas, params, ampliar, valle) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return
  const destino = precalcular(renderer, ciudad.U.uSol.value)
  const perfil = aplicarEntorno(ciudad, destino.texture, atlas, params, ampliar)
  const anterior = luz.estado
  luz.estado = () => ({ ...anterior(), entorno: .24, reflejos: perfil.reflejosActivos, niveles: destino.texture.mipmaps.length })
  let alternativo, fallido=false
  luz.actualizar = opacidad => {
    perfil.actualizar(opacidad)
    if (!ciudad.U.uPaseo) return
    const activo=ciudad.U.uPaseo.value && !opacidad && ciudad.U.uColor.value>0
    if(activo && !alternativo && !fallido){
      try { alternativo=precalcular(renderer,ciudad.U.uSol.value,valle) }
      catch(e){ fallido=true; console.warn('Se conserva el entorno original',e) }
    }
    perfil.entorno(activo && alternativo ? alternativo.texture : destino.texture)
    if(!activo && alternativo){ alternativo.dispose();alternativo=null }
  }
  luz.reflejos = perfil.reflejos
  const liberar = e => {
    if (e.persisted) return
    alternativo?.dispose()
    destino.dispose()
    removeEventListener('pagehide', liberar)
  }
  addEventListener('pagehide', liberar)
}
