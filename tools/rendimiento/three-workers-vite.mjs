// Plugin de Vite para los workers (#422): `import … from 'three'` da build/three.module.js, que trae entero
// build/three.core.js (animación, texturas, cámaras, cargadores…) aunque el worker de las casas solo use
// ShapeUtils y Vector2: Rollup no lo puede podar. Los módulos fuente de three.js (three/src/, que el paquete
// declara sin efectos al importarse) sí se podan uno a uno, así que en los workers 'three' se resuelve a
// three/src/Three.js. Es el mismo código de la misma versión, sin empaquetar.
// La página no lo usa: el build de three.js le quita los comentarios a sus shaders, y con los fuentes el JS de
// entrada crecía (medido: 264,7 → 267,7 kB).

export function threeEnWorkersVite() {
  return {
    name: 'three-en-workers',
    enforce: 'pre',
    async resolveId(id, importer, opciones) {
      if (id !== 'three') return null
      return this.resolve('three/src/Three.js', importer, { ...opciones, skipSelf: true })
    },
  }
}
