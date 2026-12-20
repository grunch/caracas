import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const m = normalizarMarcas(MARCAS, { hitos:HITOS, coords }).find(m => m.id === 'san-jacinto')
const texto = e => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
it('documenta la presencia en 1772 y conserva la transición posterior (#96)', () => {
 expect(vivaEn(m,0)).toBe(false)
 for (let e=1;e<=6;e++) expect(vivaEn(m,e)).toBe(true)
 expect(nombreEn(m,2).nombre).toBe('San Jacinto'); expect(nombreEn(m,3).nombre).toBe('Mercado de San Jacinto')
})
it('ofrece una ficha histórica propia para cada etapa (#96)', () => { expect(texto(1)).toMatch(/Martí/); expect(texto(2)).toMatch(/1812/) })

it('distingue el mercado de 1889 de la sede inaugurada en 1897', () => {
 expect(texto(3)).toMatch(/1875/); expect(texto(3)).toMatch(/anterior a la nueva sede/); expect(texto(4)).toMatch(/septiembre de 1897/)
})

// Antes en tests/e2e/issue-96-1772.spec.js (#672): con la cámara sobre el lugar en 1772, tocar la marca abre su ficha;
// al pasar a 1889 con la ficha abierta, la época y el texto que rige cambian.
it('la ficha que abre la marca en 1772 y lo que muestra en 1889, sin navegador (#672)', () => {
 expect(distanciaAlPunto(marcaDelSitio('san-jacinto'), [9400, 7100])).toBeLessThan(CERCA_PX)
 const antes = fichaEn('san-jacinto', 1)
 expect([antes.existe, antes.titulo]).toEqual([true, 'Convento de San Jacinto']); expect(antes.rige).toContain('Martí')
 const despues = fichaEn('san-jacinto', 3)
 expect([despues.existe, despues.cuando]).toEqual([true, 'Hacia 1889']); expect(despues.rige).toContain('1889')
})
