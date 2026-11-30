/** Los campos categóricos conservan su rejilla para las consultas de CPU (buscador y árboles). */
export function rutaCampo(url, campos, liviano = false) {
  const campo = campos[url]
  if (!campo) return url
  const distancia = /\/(suelo-manzanas(?:-modernas)?|calles-1772)\.png$/.test(url)
  return (liviano && distancia ? campo.reducido : campo.completo) ?? url
}

let pedido
export function cargarIndiceCampos() {
  return pedido ??= fetch('datos/campos.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
}
