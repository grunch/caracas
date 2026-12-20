import { it, expect } from 'vitest'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { normalizarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { CERCA_PX, distanciaAlPunto, fichaEn, marcaDelSitio } from './ficha-de-issue.js'
const coords = crearCoords({ ancho:18600, alto:14800, metro:0.5, plaza:[8968.2,6839] })
const marcas = normalizarMarcas(MARCAS, { hitos:HITOS, coords })
const iglesia = marcas.find(m => m.id === 'san-pablo')
const teatro = marcas.find(m => m.id === 'teatro-municipal')
const texto = (m, e) => contenidoDeFicha({marca:m, ficha:FICHAS[m.id], epoca:e}).parrafos.filter(p => p.rige).map(p => p.texto).join(' ')
// #97 documentó San Pablo en 1772 con la marca del teatro; #246 la separó: la iglesia y plaza hasta 1843, el teatro desde 1889
it('documenta la presencia en 1772 y conserva la transición posterior (#97, #246)', () => {
 for (let e=1;e<=6;e++) expect([vivaEn(iglesia,e), vivaEn(teatro,e)], `época ${e}`).toEqual([e < 3, e >= 3])
 expect(nombreEn(iglesia,1).nombre).toBe('Iglesia y plaza de San Pablo'); expect(nombreEn(iglesia,2).nombre).toBe('Iglesia y plaza de San Pablo'); expect(nombreEn(teatro,3).nombre).toBe('Teatro Municipal')
 expect(HITOS.find(h => h.id === 'teatro-municipal').nace).toBe(3); expect(HITOS.find(h => h.id === 'san-pablo').muere).toBe(3)
})
it('ofrece una ficha histórica propia para cada etapa (#97, #246)', () => { expect(texto(iglesia,1)).toMatch(/colonial/); expect(texto(teatro,3)).toMatch(/1876/) })

// Antes en tests/e2e/issue-97-1772.spec.js (#672): en 1772 se toca la iglesia (el teatro no tiene marca); en 1889 la
// iglesia ya no está y el teatro abre la suya. Que cada marca exista solo en su época ya lo comprueba el primer it.
it('las fichas que abren la iglesia en 1772 y el teatro en 1889, sin navegador (#672)', () => {
 for (const id of ['san-pablo', 'teatro-municipal']) expect(distanciaAlPunto(marcaDelSitio(id), [8345, 7670])).toBeLessThan(CERCA_PX)
 const iglesia1772 = fichaEn('san-pablo', 1)
 expect([iglesia1772.existe, iglesia1772.titulo]).toEqual([true, 'Iglesia y plaza de San Pablo']); expect(iglesia1772.rige).toContain('colonial')
 const teatro1889 = fichaEn('teatro-municipal', 3)
 expect([teatro1889.existe, teatro1889.titulo, teatro1889.cuando]).toEqual([true, 'Teatro Municipal', 'Hacia 1889']); expect(teatro1889.rige).toContain('1889')
})
