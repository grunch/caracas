import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three'

// Ruido de valor periódico. La cuadrícula se envuelve antes de interpolar.
// La semilla fija mantiene cada mota de polvo anclada al suelo.
let semilla = 1772
const polvo = Float32Array.from({ length: 64*64 }, () => {
  semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0
  return semilla/2147483648 - 1
})
function moteado(u, v) {
  const x = u * (32/Math.PI), y = v * (32/Math.PI)
  const i = Math.floor(x), j = Math.floor(y)
  const f = x-i, g = y-j
  const a = j%64 * 64, b = (j+1)%64 * 64
  const l = i%64, r = (i+1)%64
  return (1-g)*((1-f)*polvo[a+l]+f*polvo[a+r]) + g*((1-f)*polvo[b+l]+f*polvo[b+r])
}

// Campos periódicos originales. Cada celda se repite cada 6,25 metros.
// Escalas enteras y una última fila/columna repetida evitan juntas al envolver.
function patron(i, u, v) {
  const onda = Math.sin
  const grano = moteado(u, v)
  const nube = onda(4*u + onda(3*v)) * onda(5*v + onda(u))
  switch (i) {
    case 0: return [.5+.22*nube+.15*grano, .89, .5+.2*grano, nube*nube] // cal
    case 1: {
      const canal = .5+.5*onda(10*u)
      return [.45+.28*canal+.1*grano, .69+.12*nube, .8*canal+.1*grano, .3*canal]
    }
    case 2: {
      const veta = onda(18*u+2*onda(2*v+onda(4*u)))
      return [.5+.39*veta, .61+.11*grano, .5+.3*veta, .2+.14*grano]
    }
    case 3: return [.5+.29*grano, .93, .5+.21*nube+.12*grano, .5+.3*nube]
    default: {
      const hoja = onda(13*u+9*v)*onda(17*v-6*u)
      return [.5+.44*hoja, .54+.2*nube, .5+.31*hoja, .1+.1*grano]
    }
  }
}

export async function crearAtlas(lado, signal, filtrado = false) {
  const ancho = 3*lado
  const pixeles = new Uint8ClampedArray(ancho*2*lado*4)
  const paso = 2*Math.PI/(lado-1)
  for (let i=0; i<5; i++) {
    const inicio = i%3*lado + Math.floor(i/3)*lado*ancho
    for (let y=0; y<lado; y++) {
      if (y%32 === 0) {
        await new Promise(r => setTimeout(r, 0))
        signal?.throwIfAborted()
      }
      for (let x=0; x<lado; x++) {
        const valores = patron(i, x*paso, y*paso)
        const offset = 4*(inicio+y*ancho+x)
        for (let k=0; k<4; k++) pixeles[offset+k] = 255*valores[k]
      }
    }
  }
  const atlas = new DataTexture(new Uint8Array(pixeles.buffer), ancho, 2*lado)
  atlas.generateMipmaps = filtrado
  atlas.minFilter = filtrado ? LinearMipmapLinearFilter : LinearFilter
  atlas.magFilter = LinearFilter
  atlas.needsUpdate = true
  return atlas
}
