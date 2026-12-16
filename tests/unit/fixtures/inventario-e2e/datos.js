// Fixture de tests/unit/inventario-e2e.test.js: un ayudante importado por los specs de ejemplo.
import { existsSync } from 'node:fs'

export function hayDato(nombre) {
  return existsSync(`public/datos/${nombre}`)
}

export async function entrar(page) {
  await abrir(page)
}

async function abrir(page) {
  await page.locator('#entrar').click()
}
