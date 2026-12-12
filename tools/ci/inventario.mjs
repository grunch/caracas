import { relative } from 'node:path'
import { writeFileSync } from 'node:fs'

export default class Inventario {
  onBegin(config, suite) {
    const pruebas = suite.allTests().map(t => ({ id: t.id, archivo: relative(process.cwd(), t.location.file) }))
    writeFileSync(process.env.CI_LISTA, JSON.stringify(pruebas))
  }
}
