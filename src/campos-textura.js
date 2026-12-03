/** Los campos categóricos conservan su rejilla para las consultas de CPU (buscador y árboles). */
export function rutaCampo(url, campos, liviano = false) {
  const campo = campos[url]
  if (!campo) return url
  const distancia = /\/(suelo-manzanas(?:-modernas)?|calles-1772)\.png$/.test(url)
  // un campo sin variante reducida (no ahorraba bytes, #477) usa el WebP completo también en liviano:
  // volver al PNG haría que el modo que existe para bajar menos bajara varias veces más
  const elegida = liviano && distancia ? campo.reducido ?? campo.completo : campo.completo
  return elegida ?? url
}

let pedido
export function cargarIndiceCampos() {
  return pedido ??= fetch('datos/campos.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
}
