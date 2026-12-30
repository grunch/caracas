import { test, expect } from 'vitest'
import { silueta, HUESOS } from '../../../src/graficos/personas/siluetas.js'

for (const falda of [false,true]) for (const alto of [false,true]) {
  test('topología, normales, índices y pesos reproducibles '+JSON.stringify({falda,alto}), () => {
    const a = silueta(falda,alto), b = silueta(falda,alto)
    const { position:p, normal:n, hueso:h, peso:w, zona:z } = a.attributes
    expect(a.index.count / 3).toBeLessThan(alto ? 9000 : 4000)
    for(const k of Object.keys(a.attributes)) {
      const atributo = a.attributes[k]
      expect(atributo.count).toBe(p.count)
      expect(atributo.array.every(Number.isFinite)).toBe(true)
      expect(Buffer.from(atributo.array.buffer).equals(Buffer.from(b.attributes[k].array.buffer))).toBe(true)
    }
    expect(a.index.array).toEqual(b.index.array)
    expect(w.array.every(v=>v>=0 && v<=1)).toBe(true)
    // En una superficie cerrada cada arista se recorre una vez por sentido.
    const aristas=new Set()
    for(let i=0;i<a.index.count;i+=3)for(let j=0;j<3;j++) {
      const u=a.index.getX(i+j), v=a.index.getX(i+(j+1)%3)
      if(!aristas.delete(v*p.count+u)) aristas.add(u*p.count+v)
    }
    expect(aristas.size).toBe(0)
    expect(h.array.every(i=>Number.isInteger(i)&&i>=0&&i<HUESOS.length)).toBe(true)
    expect(z.array.every(i=>Number.isInteger(i)&&i>=0)).toBe(true)
    expect(a.index.array.every(i=>i>=0&&i<p.count)).toBe(true)
    let errorNormal=0, errorPeso=0
    for(let i=0;i<p.count;i++) {
      errorNormal=Math.max(errorNormal,Math.abs(1-Math.hypot(n.getX(i),n.getY(i),n.getZ(i))))
      errorPeso=Math.max(errorPeso,Math.abs(1-w.getX(i)-w.getY(i)))
    }
    expect(errorNormal).toBeLessThan(.0001)
    expect(errorPeso).toBeLessThan(.0001)
    a.computeBoundingBox()
    expect(a.boundingBox.min.y).toBeCloseTo(0,5)
    expect(a.boundingBox.max.y).toBeGreaterThan(1.70)
    expect(a.boundingBox.max.y).toBeLessThan(1.88)
    expect(a.boundingBox.max.x).toBeLessThan(.4)
    a.dispose()
    b.dispose()
  })
}

test('ninguna tapa une el cuello de la manga o la pernera con el borde opuesto',()=>{
  const g=silueta(false,true), {position:p}=g.attributes
  let maximo=0
  for(let i=0;i<g.index.count;i+=3){
    const alturas=[0,1,2].map(k=>p.getY(g.index.getX(i+k)))
    maximo=Math.max(maximo,Math.max(...alturas)-Math.min(...alturas))
  }
  expect(maximo).toBeLessThan(.28)
})

test('Alto distingue las cuatro puntas de cada mano y las mantiene unidas al antebrazo',()=>{
  for(const falda of [false,true]){
    const g=silueta(falda,true)
    const {position:p,hueso:h,zona:z}=g.attributes
    for (const antebrazo of [7,12]) {
      const puntas=new Set()
      for(let i=0;i<p.count;i++){
        if(h.getX(i)!==antebrazo || z.getX(i)!==0 || p.getY(i)>.717)continue
        expect(h.getY(i)).toBe(antebrazo)
        expect(Math.abs(p.getX(i))).toBeGreaterThan(.20)
        expect(Math.abs(p.getX(i))).toBeLessThan(.275)
        puntas.add(Math.round(p.getY(i)*1000))
      }
      expect(puntas.size).toBeGreaterThanOrEqual(4)
    }
    g.dispose()
  }
})

test('la guía de figuras coincide con los índices y arreglos de las cuatro mallas que genera',async()=>{
  const {readFile}=await import('node:fs/promises')
  const guia=await readFile(new URL('../../../docs/realismo/siluetas.md',import.meta.url),'utf8')
  for(const [nombre,falda] of [['Saco y pantalón',false],['Falda',true]]){
    const valores=[]
    for(const alto of [false,true]){
      const g=silueta(falda,alto)
      try {
        g.computeBoundingBox()
        expect(g.boundingBox.max.y).toBeCloseTo(1.773,4)
        valores.push(g.index.count/3,[...Object.values(g.attributes),g.index]
          .reduce((bytes,a)=>bytes+a.array.byteLength,0))
      } finally {g.dispose()}
    }
    expect(guia).toContain('| '+[nombre,...valores].join(' | ')+' |')
  }
})

test('las medias terminan dentro del ruedo sin perneras que atraviesen la falda al caminar', () => {
  for (const corta of [false, true]) for (const alto of [false, true]) {
    const g = silueta(true, alto, { corta })
    const { position, zona, hueso } = g.attributes
    const alturas = []
    for (let i = 0; i < position.count; i++) {
      if (zona.getX(i) !== 3 || ![4, 9].includes(hueso.getX(i))) continue
      if (hueso.getX(i) === hueso.getY(i) || [3, 8].includes(hueso.getY(i))) alturas.push(position.getY(i))
    }
    const borde = corta ? .295 : .145
    expect(Math.max(...alturas)).toBeGreaterThan(borde)
    expect(Math.max(...alturas)).toBeLessThan(borde + .08)
    g.dispose()
  }
})
