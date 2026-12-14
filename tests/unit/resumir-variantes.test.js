import { expect, test } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('rechaza mezclar GPU físicas o dimensiones diferentes aunque ambas corridas usen GPU', () => {
  const dir = mkdtempSync(join(tmpdir(), 'variantes-'))
  try {
    const base = { año: 1936, conGpu: true, movil: false, gpu: 'GPU A', ventana: [900,600] }
    const archivos = [0,1].map(i => join(dir, i+'.json'))
    writeFileSync(archivos[0], JSON.stringify(base))
    for (const otra of [{gpu:'GPU B'}, {ventana:[1200,800]}, {calidad:{minimo:true}}]) {
      writeFileSync(archivos[1], JSON.stringify({...base,...otra}))
      const r = spawnSync(process.execPath,['tools/rendimiento/resumir-corridas.mjs', ...archivos])
      expect(r.status).toBe(2)
    }
  } finally { rmSync(dir,{recursive:true,force:true}) }
})
