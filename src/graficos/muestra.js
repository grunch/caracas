import {
  BoxGeometry, Color, CylinderGeometry, DataTexture, IcosahedronGeometry,
  InstancedMesh, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, Object3D, Scene,
} from 'three'
import { CAMARAS, crearAleatorio } from '../../tools/capturas-referencia-lib.mjs'
import { materialPara } from './materiales.js'

// El objetivo de las tomas de laboratorio es la muestra de 12 × 8 m. El zoom óptico recorta
// el campo de la cámara de referencia sin acercar el ojo ni cambiar las dimensiones de las piezas.
export function encuadrar(camara, nombre) {
  const vista = CAMARAS[nombre]
  const pie = vista.tipo === 'a-pie'
  const distancia = pie ? vista.alejamiento : vista.dist
  const pitch = vista.pitch ?? 0
  const yaw = pie ? -0.18 : -0.46
  const radio = distancia * Math.cos(pitch)
  const altura = pie ? 1.6 : 1.85 + distancia * Math.sin(pitch)
  camara.position.set(Math.sin(yaw) * radio, altura, Math.cos(yaw) * radio)
  camara.lookAt(0, pie ? 2.1 : 1.85, 0)
  camara.fov = pie ? 60 : 35
  const recorte = { 'a-pie': 9.2, intermedia: 12.8, oblicua: 15.2, aerea: 18.5 }
  const alto = Math.max(recorte[nombre] * (camara.aspect > 1.8 ? 1.13 : 1), (pie ? 19 : 15.5) / camara.aspect)
  camara.zoom = 2 * distancia * Math.tan(camara.fov * Math.PI / 360) / alto
  camara.updateProjectionMatrix()
}

// Grano monocromo en espacio lineal. Solo se usa en esta probeta sintética de cal.
function grano(azar, desgaste) {
  const lado = 128
  const pixeles = new Uint8Array(lado * lado * 4)
  for (let i = 0; i < pixeles.length; i += 4) {
    const tono = 255 * (1 - (0.1 + desgaste) * azar())
    pixeles.set([tono, tono, tono, 255], i)
  }
  const textura = new DataTexture(pixeles, lado, lado)
  textura.generateMipmaps = true
  textura.minFilter = LinearMipmapLinearFilter
  textura.magFilter = LinearFilter
  textura.needsUpdate = true
  return textura
}

export function crearMuestra({ cielo, sol, semilla, perfil }) {
  const escena = new Scene()
  escena.background = new Color(0xeee6d4)
  const luz = sol.clone()
  const ambiente = cielo.clone()
  escena.add(ambiente, luz)
  // Misma dirección de luz que en el mapa. La caja de sombra solo cubre la maqueta.
  luz.position.setLength(20)
  Object.assign(luz.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 })
  luz.shadow.camera.updateProjectionMatrix()
  luz.shadow.normalBias = 0.012
  luz.shadow.bias = -0.00025
  const lado = perfil === 'completo' ? 1024 : 512
  luz.shadow.mapSize.set(lado, lado)
  const muestra = (id, pieza = 0) => materialPara(id, { casa: 'muestra', pieza, semilla })

  // Una llamada por lote de piezas. No se instancian ni descargan materiales de la ciudad.
  const aux = new Object3D()
  function lote(nombre, categoria, forma, piezas) {
    const ficha = muestra(categoria)
    const material = new MeshStandardMaterial({ roughness: ficha.rugosidad, metalness: ficha.metalicidad })
    const malla = new InstancedMesh(forma, material, piezas.length)
    malla.name = nombre
    malla.userData.categoria = categoria
    malla.castShadow = malla.receiveShadow = true
    piezas.forEach(([x, y, z, ancho, alto, fondo, color = ficha.color, giroX = 0, giroZ = 0], i) => {
      aux.position.set(x, y, z)
      aux.scale.set(ancho, alto, fondo)
      aux.rotation.set(giroX, 0, giroZ)
      aux.updateMatrix()
      malla.setMatrixAt(i, aux.matrix)
      malla.setColorAt(i, new Color(color))
    })
    escena.add(malla)
    return malla
  }

  // Fachada de 8 m con huecos reales, portón de 1,6 m y dos ventanas altas.
  const muros = [
    [-1.4, 3.02, -0.18, 8, 0.44, 0.36],
    [-1.4, 1.62, -3.62, 8, 3.24, 0.36],
    [-5.22, 1.62, -1.9, 0.36, 3.24, 3.08], [2.42, 1.62, -1.9, 0.36, 3.24, 3.08],
  ]
  const madera = muestra('madera').color
  const herrajes = 0x362f29
  const molduras = 0xffedc9
  const carpinteria = []
  for (const x of [-4.9, -2.7, -0.1, 2.1]) muros.push([x, 1.4, -0.18, 1, 2.8, 0.36])
  for (const x of [-3.8, 1]) {
    muros.push([x, 0.46, -0.18, 1.2, 0.92, 0.36])
    carpinteria.push([x, 1.86, -0.24, 1.2, 1.88, 0.12, 0x312e26])
    for (const lado of [-1, 1]) {
      carpinteria.push([x + lado * 0.49, 1.86, -0.11, 0.21, 1.88, 0.08, madera])
      carpinteria.push([x + lado * 0.645, 1.86, 0.055, 0.09, 1.88, 0.12, molduras])
    }
    for (const y of [0.9, 2.84]) carpinteria.push([x, y, 0.06, 1.55, 0.12, 0.33, molduras])
    for (const y of [1.16, 2.56]) carpinteria.push([x, y, 0.06, 1.2, 0.038, 0.035, herrajes])
    for (let i = -4; i <= 4; i++) carpinteria.push([x + i * 0.13, 1.86, 0.09, 0.033, 1.88, 0.032, herrajes])
  }
  carpinteria.push([-1.4, 1.4, -0.16, 1.6, 2.8, 0.1, herrajes], [-1.4, 2.86, 0.04, 2, 0.14, 0.23, molduras])
  for (const lado of [-1, 1]) {
    carpinteria.push([-1.4 + lado * 0.86, 1.4, 0.03, 0.12, 2.8, 0.14, molduras])
    carpinteria.push([-1.4 + lado * 2.4, 0.215, 0.02, 3.2, 0.43, 0.06, 0x986449])
    for (let i = 0; i < 4; i++) carpinteria.push([-1.4 + lado * (i + 0.5) * 0.2, 1.4, -0.07, 0.19, 2.8, 0.1, madera])
    const centro = -1.4 + lado * 0.4
    for (const y of [0.75, 1.9]) {
      carpinteria.push([centro, y, -0.01, 0.65, y < 1 ? 0.81 : 1.11, 0.047, 0x4a3027])
      carpinteria.push([centro, y, 0.018, 0.54, y < 1 ? 0.7 : 1, 0.036, madera])
    }
    carpinteria.push([-1.4 + lado * 0.12, 1.33, 0.057, 0.074, 0.13, 0.048, 0xe1b266])
    for (const y of [0.25, 1.25, 2.55]) {
      carpinteria.push([-1.4 + lado * 0.4, y, -0.015, 0.78, 0.1, 0.04, herrajes])
    }
  }
  for (let i = 0; i < 16; i++) carpinteria.push([-5.15 + i * 0.5, 3.14, 0.1, 0.1, 0.15, 0.42, madera])
  lote('Carpintería', 'madera', new BoxGeometry(), carpinteria)
  const pared = lote('Friso', 'friso', new BoxGeometry(), muros)
  const cal = muestra('friso')
  let textura = null

  const tejas = []
  const soporte = []
  const angulo = Math.atan(0.4)
  for (const lado of [-1, 1]) {
    soporte.push([-1.4, 3.656, -1.9 + lado * 1.1, 8.4, 0.1, 2.37, 0x773d29, lado * angulo])
    for (let fila = 0; fila < 6; fila++) {
      const z = (fila + 0.5) * 2.2 / 6
      for (let i = 0; i < 42; i++) {
        tejas.push([-5.5 + i * 0.2, 4.145 - z * 0.4, -1.9 + lado * z, 0.1, 0.4, 0.1,
          muestra('teja', tejas.length).color, Math.PI / 2 + lado * angulo])
      }
    }
  }
  lote('Faldones', 'teja', new BoxGeometry(), soporte)
  // Hastiales triangulares hasta la cumbrera, reutilizando la sección triangular de un prisma.
  const hastial = new CylinderGeometry(1, 1, 1, 3)
  hastial.rotateZ(Math.PI / 2)
  hastial.rotateX(-Math.PI / 2)
  lote('Hastiales', 'friso', hastial, [-5.22, 2.42].map(x => [x, 3.52, -1.9, 0.36, 0.56, 2.194]))
  const cubierta = lote('Tejas', 'teja', new CylinderGeometry(0.92, 1, 1, 8), tejas)
  const plano = new Color(muestra('teja').color)

  const baldosas = [[0, -0.23, -0.2, 12, 0.28, 8, 0xa88e72]]
  for (let f = 0; f < 20; f++) for (let i = 0; i < 20; i++) {
    baldosas.push([i * 0.6 - 5.7, -0.05, f * 0.4 - 4, 0.588, 0.1, 0.388, muestra('pavimento', f * 20 + i).color])
  }
  lote('Pavimento', 'pavimento', new BoxGeometry(), baldosas)
  lote('Tronco', 'madera', new CylinderGeometry(0.6, 1, 1, 8), [
    [4.26, 1.42, 0, 0.18, 2.84, 0.18, madera, 0, 0.06],
    [4.55, 2.36, 0, 0.095, 1.5, 0.095, madera, 0, -0.55],
  ])
  const azar = crearAleatorio(muestra('follaje').semilla)
  const hojas = Array.from({ length: 70 }, (_, i) => {
    const radio = 1.22 * Math.sqrt(azar())
    const t = i * 2.4
    const tamaño = 0.37 + azar() * 0.28
    return [4.2 + radio * Math.sin(t), 3.81 + azar() - radio, radio * Math.cos(t),
      tamaño, tamaño * 0.91, tamaño, muestra('follaje', i).color, t]
  })
  lote('Copa', 'follaje', new IcosahedronGeometry(1), hojas)

  function aplicar({ luz: iluminar, friso, tejas: variar }) {
    luz.castShadow = Boolean(iluminar && perfil !== 'minimo')
    ambiente.intensity = cielo.intensity * (iluminar ? 0.78 : 1)
    if (Boolean(pared.material.map) !== Boolean(friso)) {
      if (friso) textura = grano(crearAleatorio(cal.semilla), cal.desgaste)
      pared.material.map = friso ? textura : null
      if (!friso) {
        textura.dispose()
        textura = null
      }
      pared.material.needsUpdate = true
    }
    tejas.forEach((pieza, i) => cubierta.setColorAt(i, variar ? new Color(pieza[6]) : plano))
    cubierta.instanceColor.needsUpdate = true
  }
  function liberar() {
    for (const pieza of escena.children) {
      pieza.geometry?.dispose()
      pieza.material?.dispose()
      pieza.dispose?.()
    }
    textura?.dispose()
    escena.clear()
  }
  return { escena, aplicar, liberar }
}
