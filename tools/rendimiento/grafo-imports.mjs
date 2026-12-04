// El grafo de imports estáticos de la página (#422): qué módulos de src/ arrastra la entrada sin un import()
// diferido. Lo usa la guardia de tests/unit/entrada-sin-hitos.test.js; no lee el build, lee las fuentes.
import { dirname, resolve } from 'node:path'
import { init, parse } from 'es-module-lexer'

// es-module-lexer lee el código como JavaScript: sabe qué es comentario, texto, plantilla o expresión regular, y
// distingue `import()` (d > -1) e `import.meta` (d === -2) de un import estático (d === -1).
await init

/** Las rutas relativas de los imports y reexportaciones estáticos de un módulo, en orden; los paquetes (`three`) no cuentan. */
export const importsEstaticos = (codigo) =>
  parse(codigo)[0].filter((i) => i.d === -1 && i.n?.startsWith('.')).map((i) => i.n)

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
