import { readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { init, parse } from 'es-module-lexer'
import { expect, test } from 'vitest'
import { alcanzables } from '../../tools/rendimiento/grafo-imports.mjs'

await init
const leer = ruta => ruta.endsWith('.json') ? '' : readFileSync(ruta, 'utf8')
const paquetes = ruta => parse(leer(ruta))[0].filter(i => i.d === -1 && !/^(\.|node:)/.test(i.n)).map(i => i.n)

// El plan del CI corre antes de `npm ci`. Un paquete de npm en estos imports lo deja sin la muestra, y sin la muestra
// no reconoce la suite que ya pasó: la repite entera en ocho máquinas.
test.each(['tools/paquete-datos.mjs', 'tools/ci/planificar.mjs'])('%s arranca sin instalar nada', entrada => {
  const alcanzados = [...alcanzables(resolve(entrada), leer)]
  expect(alcanzados.flatMap(ruta => paquetes(ruta).map(p => p + ' en ' + relative('', ruta)))).toEqual([])
})
