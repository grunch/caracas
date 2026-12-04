// El grafo de imports estáticos de la página (#422): qué módulos de src/ arrastra la entrada sin un import()
// diferido. Lo usa la guardia de tests/unit/entrada-sin-hitos.test.js; no lee el build, lee las fuentes.
import { dirname, resolve } from 'node:path'

// `import … from '…'`, `import '…'` y `export … from '…'` al comienzo de una línea (así no cuentan los de los
// comentarios). La cláusula no lleva comillas, paréntesis ni signos: `import(` e `import.meta` no entran.
const IMPORT_ESTATICO = /^[ \t]*(?:import|export)\s*(?:[\w$*{}\s,]+?\s*from\s*)?['"]([^'"\n]+)['"]/gm

/** Las rutas relativas de los imports estáticos de un módulo, en orden; los paquetes (`three`) no cuentan. */
export const importsEstaticos = (codigo) =>
  [...codigo.matchAll(IMPORT_ESTATICO)].map((m) => m[1]).filter((ruta) => ruta.startsWith('.'))

/**
 * Los módulos que alcanza `entrada` por imports estáticos (rutas absolutas, la entrada incluida). `leer(ruta)` da
 * el código; las `hojas` cuentan como alcanzadas pero no se siguen (el build las reemplaza, como src/hitos/livianos.js).
 */
export function alcanzables(entrada, leer, { hojas = [] } = {}) {
  const parar = new Set(hojas)
  const vistos = new Set([entrada])
  const pendientes = [entrada]
  while (pendientes.length > 0) {
    const ruta = pendientes.pop()
    if (parar.has(ruta)) continue
    for (const rel of importsEstaticos(leer(ruta))) {
      const destino = resolve(dirname(ruta), rel)
      if (vistos.has(destino)) continue
      vistos.add(destino)
      pendientes.push(destino)
    }
  }
  return vistos
}
