// node tests/e2e/pasajes.mjs [ruta a ciudad.pak]
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { decodificarPak } from '../../src/pak.js'
import { choca } from '../../src/a-pie.js'
import { rejillaComoElVisor } from '../../tools/choca-a-pie-lib.mjs'
import { sedes } from '../../src/hitos/datos/sedes.js'
import { METRO } from '../../src/hitos/datos/marco.js'

const tipos = {
  vertices: Float32Array, techos: Uint32Array, vida: Uint32Array, historia: Uint8Array,
  marcos: Float32Array, alas: Float32Array, vuelos: Uint8Array, paletas: Uint8Array,
}
const b = gunzipSync(readFileSync(process.argv[2] ?? 'public/datos/ciudad.pak'))
const datos = decodificarPak(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), tipos, () => {})
const mundo = (x, y) => ({ x: x * METRO, z: y * METRO })
for (const epoca of [4, 5, 6]) {
  const rejilla = rejillaComoElVisor(datos, epoca, mundo)
  for (const [id, largo] of [['pasaje-linares', 36], ['pasaje-capitolio', 46]]) {
    const h = sedes.find(s => s.id === id)
    if (epoca < h.nace) continue
    const [u, v] = h.eje
    const { x, z } = mundo(h.x, h.y)
    for (let d = -largo; d <= largo; d += .25) {
      if (choca(rejilla, x - d*v, z + d*u)) throw Error(id + ', corte ' + epoca + ', metro ' + d)
    }
    if (!choca(rejilla, x - 7*u, z - 7*v)) throw Error('Falta la pared de ' + id)
    console.log(id, epoca, largo * 2, 'metros libres')
  }
  if(epoca===6) {
    const h=sedes.find(s=>s.id==='cine-hollywood')
    const [u,v]=h.eje
    const {x,z}=mundo(h.x,h.y)
    const libre=(a,b)=>{
      if(choca(rejilla,x+a*u-b*v,z+a*v+b*u)) throw Error('Hollywood, '+[a,b])
    }
    // A 1,50 m del frente, girando por la marquesina hasta la acera lateral.
    for(let d=-17;d<=11;d+=.25) {
      libre(d,19.5)
      libre(19.5,d)
    }
    for(let i=0;i<=60;i++) libre(11+8.5*Math.sin(i*Math.PI/120),11+8.5*Math.cos(i*Math.PI/120))
    console.log(h.id,epoca,'giro y dos aceras libres')
  }
}
