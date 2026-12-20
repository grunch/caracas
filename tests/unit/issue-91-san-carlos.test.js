import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const m = normalizarMarcas(MARCAS, { hitos:HITOS, coords }).find(m => m.id === 'san-carlos')
const texto = e => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
it('muestra el cuartel desde 1843, sin inventar obras en 1772 (#91)', () => {
 expect(vivaEn(m,0)).toBe(false); expect(vivaEn(m,1)).toBe(false)
 for(let e=2;e<=6;e++) expect(vivaEn(m,e)).toBe(true)
 expect(nombreEn(m,2).nombre).toBe('Cuartel Veterano')
 expect(nombreEn(m,3).nombre).toBe('Cuartel San Carlos')
})
it('cita la construcción documentada y el plano de 1843 (#91)', () => {
 expect(texto(2)).toMatch(/1785.*1790/)
 expect(texto(2)).toContain('Cuartel Veterano')
 expect(texto(3)).toContain('1889')
})

// Antes en tests/e2e/issue-91-san-carlos.spec.js (#672): con la cámara sobre el lugar en 1843, tocar la marca abre su ficha;
// al pasar a 1889 con la ficha abierta, la época y el texto que rige cambian.
it('la ficha que abre la marca en 1843 y lo que muestra en 1889, sin navegador (#672)', () => {
 expect(distanciaAlPunto(marcaDelSitio('san-carlos'), [9150, 4980])).toBeLessThan(CERCA_PX)
 const antes = fichaEn('san-carlos', 2)
 expect([antes.existe, antes.titulo]).toEqual([true, 'Cuartel Veterano']); expect(antes.rige).toContain('1785')
 const despues = fichaEn('san-carlos', 3)
 expect([despues.existe, despues.cuando]).toEqual([true, 'Hacia 1889']); expect(despues.rige).toContain('1889')
})
