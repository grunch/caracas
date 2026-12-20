import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const m = normalizarMarcas(MARCAS, { hitos:HITOS, coords }).find(m => m.id === 'casa-natal')
const texto = e => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
it('documenta la presencia en 1772 y conserva la transición posterior (#99)', () => {
 expect(vivaEn(m,0)).toBe(false)
 for (let e=1;e<=6;e++) expect(vivaEn(m,e)).toBe(true)
 expect(m.nace).toBe(1); expect(nombreEn(m,1).nombre).toBe('Casa de los Bolívar'); expect(nombreEn(m,2).nombre).toBe('Casa natal del Libertador')
})
it('ofrece una ficha histórica propia para cada etapa (#99)', () => { expect(texto(1)).toMatch(/siglo XVIII/); expect(texto(2)).toMatch(/1812/) })

// Antes en tests/e2e/issue-99-1772.spec.js (#672): con la cámara sobre el lugar en 1772, tocar la marca abre su ficha;
// al pasar a 1889 con la ficha abierta, la época y el texto que rige cambian.
it('la ficha que abre la marca en 1772 y lo que muestra en 1889, sin navegador (#672)', () => {
 expect(distanciaAlPunto(marcaDelSitio('casa-natal'), [9195, 7085])).toBeLessThan(CERCA_PX)
 const antes = fichaEn('casa-natal', 1)
 expect([antes.existe, antes.titulo]).toEqual([true, 'Casa de los Bolívar']); expect(antes.rige).toContain('siglo XVIII')
 const despues = fichaEn('casa-natal', 3)
 expect([despues.existe, despues.cuando]).toEqual([true, 'Hacia 1889']); expect(despues.rige).toContain('1889')
})
