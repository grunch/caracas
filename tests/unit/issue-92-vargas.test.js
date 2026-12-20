import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const m = normalizarMarcas(MARCAS, { hitos:HITOS, coords }).find(m => m.id === 'hospital-vargas')
const texto = e => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
it('distingue el hospital en obras de su funcionamiento posterior (#92)', () => {
 expect(vivaEn(m,2)).toBe(false);expect(vivaEn(m,3)).toBe(true)
 expect(nombreEn(m,3).nombre).toBe('Hospital Vargas (en construcción)')
 for(let e=4;e<=6;e++) {expect(nombreEn(m,e).nombre).toBe('Hospital Vargas');expect(texto(e)).toContain('1891')}
 expect(texto(3)).toContain('1888');expect(texto(3)).toContain('43')
})

// Antes en tests/e2e/issue-92-vargas.spec.js (#672): con la cámara sobre el lugar en 1889, tocar la marca abre su ficha;
// al pasar a 1911 con la ficha abierta, la época y el texto que rige cambian.
it('la ficha que abre la marca en 1889 y lo que muestra en 1911, sin navegador (#672)', () => {
 expect(distanciaAlPunto(marcaDelSitio('hospital-vargas'), [9660, 4640])).toBeLessThan(CERCA_PX)
 const antes = fichaEn('hospital-vargas', 3)
 expect([antes.existe, antes.titulo]).toEqual([true, 'Hospital Vargas (en construcción)']); expect(antes.rige).toContain('1888')
 const despues = fichaEn('hospital-vargas', 4)
 expect([despues.existe, despues.cuando]).toEqual([true, 'Hacia 1911']); expect(despues.rige).toContain('1891')
})
