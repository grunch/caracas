// HITOS_GEOMETRIA solo necesita los datos del modelo. Al construir el worker,
// evitar que las notas de revisión de cada hito viajen junto con sus partes.
// Conservar intactas las fuentes, el catálogo de la página y el desarrollo.
export function hitosWorkerVite() {
  return {
    name: 'hitos-worker',
    apply: 'build',
    transform(codigo, id) {
      if (!id.includes('/src/hitos/datos/') || !id.endsWith('.js') || !codigo.includes('verificar')) return null
      const listas = []
      function visitar(nodo) {
        if (!nodo || typeof nodo !== 'object') return
        if (nodo.type === 'Property' && !nodo.computed && nodo.key.name === 'verificar') {
          const valor = nodo.value
          // Solo literales sin efectos. Una expresión o un spread se conserva completo.
          if (valor.type === 'ArrayExpression' && valor.elements.length &&
              valor.elements.every(e => e?.type === 'Literal' && typeof e.value === 'string')) listas.push(valor)
        }
        for (const hijo of Object.values(nodo)) visitar(hijo)
      }
      visitar(this.parse(codigo))
      if (!listas.length) return null
      for (const { start, end } of listas.sort((a, b) => b.start - a.start)) {
        codigo = codigo.slice(0, start) + '[]' + codigo.slice(end)
      }
      return codigo
    },
  }
}
