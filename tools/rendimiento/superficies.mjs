// Carta de un periodo por familia. Es una prueba de los canales, sin sombras ni entorno de la escena.
import sharp from 'sharp'
import { crearAtlas } from '../../src/graficos/atlas-patrones.js'
import { familias, fase } from '../../src/graficos/superficies/biblioteca.js'

const lado = 256
const atlas = await crearAtlas(lado, null, true)
const piezas = Object.values(familias)
const width = lado*piezas.length, height = lado*2
const carta = Buffer.alloc(width*height*3)
for (const [i, pieza] of piezas.entries()) {
  const { celda, relieve, metros, cavidad, pigmento } = pieza
  function leer(x,y,k) {
    const u = celda%3*lado + (x+lado+Math.floor(fase(3)*lado))%lado
    const v = Math.floor(celda/3)*lado + (y+lado+Math.floor(fase(3)*lado))%lado
    return atlas.image.data[4*(v*3*lado+u)+k]/255
  }
  for (let y=0; y<lado; y++) for (let x=0; x<lado; x++) {
    const dx = (leer(x+1,y,2)-leer(x-1,y,2))*relieve*lado/(2*metros[0])
    const dy = (leer(x,y+1,2)-leer(x,y-1,2))*relieve*lado/(2*metros[1])
    for (const [fila, angulo] of [0, 1.38].entries()) {
      const sol = Math.max(0,(Math.cos(angulo)-dx*Math.sin(angulo))/Math.hypot(dx,dy,1))
      const luz = .21*(1-cavidad*leer(x,y,3)) + .65*sol + .08*(1-leer(x,y,1))*sol**8
      const lineal = luz*(.6+pigmento*(leer(x,y,0)-.5))
      const gris = Math.round(255*(1.055*Math.min(1,lineal)**(1/2.4)-.055))
      const j = 3*((fila*lado+y)*width+i*lado+x)
      carta.fill(gris,j,j+3)
    }
  }
}
await sharp(carta, { raw:{ width,height,channels:3 } }).png().toFile(process.argv[2])
atlas.dispose()
