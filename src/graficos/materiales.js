// Escalas de repetición en metros y muestras sRGB de ensayo. Las fichas orientan los tonos,
// no son medidas colorimétricas. El laboratorio comparte datos, nunca objetos GPU.
const calYTeja = 'fuentes/imagenes/1839-commons-vista-de-caracas/ficha.json'
const referencias = 'docs/evidencias/referencias-visuales.json#'
const ficha = (escalaM, paleta, desgaste, rugosidad, procedencia) => ({
  escalaM, paleta: Object.freeze(paleta), desgaste, rugosidad, metalicidad: 0, procedencia,
})
const biblioteca = {
  base: ficha(1, [0xdddddd], 0, 1, 'docs/graficos-materiales.md'),
  friso: ficha(1, [0xf0e4c9, 0xe8d7b5, 0xf2eadd], 0.12, 0.92, calYTeja),
  teja: ficha(0.24, [0xb56546, 0x99553d, 0xbd7352, 0xa05e49], 0.24, 0.82, calYTeja),
  madera: ficha(0.16, [0x694431, 0x634636, 0x885d40], 0.18, 0.64, 'fuentes/imagenes/1843-banesco-calle-de-caracas/ficha.json'),
  pavimento: ficha(0.4, [0xa39b8e, 0xb6ad99, 0x978e85], 0.2, 0.88, referencias + 'bain'),
  follaje: ficha(0.6, [0x637843, 0x637446, 0x727e4b], 0, 0.8, referencias + 'lessmann'),
}

const clave = valor => typeof valor === 'string' || Number.isFinite(valor) ? valor : null

/** FNV-1a sobre unidades UTF-16. La tupla conserva tipos y separadores incluso en IDs compuestos. */
export function semillaPieza(casa, pieza, semilla = 0) {
  const texto = JSON.stringify([clave(casa), clave(pieza), clave(semilla) ?? 0])
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193)
  return h >>> 0
}

export function materialPara(id, opciones) {
  const nombre = typeof id === 'string' && Object.hasOwn(biblioteca, id) ? id : 'base'
  const material = biblioteca[nombre]
  const semilla = semillaPieza(opciones?.casa, opciones?.pieza, opciones?.semilla)
  const color = material.paleta[Math.floor(semilla / 2 ** 32 * material.paleta.length)]
  return { id: nombre, ...material, semilla, color }
}
