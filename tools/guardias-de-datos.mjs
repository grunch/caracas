#!/usr/bin/env node
// Qué guardias de los E2E dependen de los datos publicados y qué no pueden demostrar en un PR que cambia el
// pipeline (#473): `node tools/guardias-de-datos.mjs`. Solo imprime el inventario de
// tools/guardias-de-datos-lib.mjs, que el test de unidad mantiene igual a lo que hay en tests/e2e; así esta
// lista no se queda vieja como se queda una lista escrita a mano en un Markdown.
//
// Con --familia <release|faltan-datos|otra> imprime solo esa familia.
import { INVENTARIO, FAMILIAS, saltosDelArchivo, desajustesDelInventario } from './guardias-de-datos-lib.mjs'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const E2E = path.resolve(import.meta.dirname, '../tests/e2e')
const pedida = process.argv[process.argv.indexOf('--familia') + 1]
const familias = process.argv.includes('--familia') ? [pedida] : Object.keys(FAMILIAS)
if (familias.some((f) => !(f in FAMILIAS))) {
  console.error(`familia desconocida: ${pedida}; hay ${Object.keys(FAMILIAS).join(', ')}`)
  process.exit(2)
}

const saltos = readdirSync(E2E).filter((n) => n.endsWith('.js') || n.endsWith('.mjs')).sort()
  .flatMap((n) => saltosDelArchivo(`tests/e2e/${n}`, readFileSync(path.join(E2E, n), 'utf8')))
const linea = new Map(saltos.map((s) => [`${s.archivo}\u0000${s.motivo}`, s.linea]))

for (const familia of familias) {
  const suyas = INVENTARIO.filter((d) => d.familia === familia)
  console.log(`\n## ${familia} (${suyas.length}) · ${FAMILIAS[familia].que}`)
  for (const d of suyas) console.log(`  ${d.archivo}:${linea.get(`${d.archivo}\u0000${d.motivo}`) ?? '?'} — ${d.motivo}`)
}

const { sinDeclarar, declaradosQueNoEstan } = desajustesDelInventario(saltos, INVENTARIO)
if (sinDeclarar.length || declaradosQueNoEstan.length) {
  console.error(`\nEl inventario no describe lo que hay: ${sinDeclarar.length} sin declarar y ` +
    `${declaradosQueNoEstan.length} declaraciones huérfanas (lo dice también tests/unit/guardias-de-datos.test.js).`)
  for (const s of sinDeclarar) console.error(`  sin declarar: ${s.archivo}:${s.linea} — ${s.motivo}`)
  for (const d of declaradosQueNoEstan) console.error(`  ya no está: ${d.archivo} — ${d.motivo}`)
  process.exit(1)
}
