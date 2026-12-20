import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const m = normalizarMarcas(MARCAS, { hitos:HITOS, coords }).find(m => m.id === 'las-mercedes')
const texto = e => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
it('documenta la presencia en 1772 y conserva la transición posterior (#90)', () => {
 expect(vivaEn(m,0)).toBe(false)
 for (let e=1;e<=6;e++) expect(vivaEn(m,e)).toBe(true)
 expect(m.nace).toBe(1)
})
it('ofrece una ficha histórica propia para cada etapa (#90)', () => { expect(texto(1)).toMatch(/1772/); expect(texto(2)).toMatch(/1839/) })

// Antes en tests/e2e/issue-90-1772.spec.js (#672): con la cámara sobre el lugar en 1772, tocar la marca abre su ficha;
// al pasar a 1889 con la ficha abierta, la época y el texto que rige cambian.
it('la ficha que abre la marca en 1772 y lo que muestra en 1889, sin navegador (#672)', () => {
 expect(distanciaAlPunto(marcaDelSitio('las-mercedes'), [8880, 5830])).toBeLessThan(CERCA_PX)
 const antes = fichaEn('las-mercedes', 1)
 expect([antes.existe, antes.titulo]).toEqual([true, 'Convento de La Merced']); expect(antes.rige).toContain('1772')
 const despues = fichaEn('las-mercedes', 3)
 expect([despues.existe, despues.cuando]).toEqual([true, 'Hacia 1889']); expect(despues.rige).toContain('1889')
})
