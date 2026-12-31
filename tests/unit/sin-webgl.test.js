import { describe, test, expect } from 'vitest'
import { enlacesSinWebgl, mostrarSinWebgl, CATALOGO_URL, PLANO_BASE, TEXTO_SIN_WEBGL } from '../../src/sin-webgl.js'

// el índice de plano/epocas.json, con la forma que publica el pipeline (niveles de 2048, 4096 y a veces 8192)
const INDICE = {
  planos: [
    { año: 1889, plano: 'b', niveles: [{ url: 'plano/1889/chico.webp', lado: 2048 }, { url: 'plano/1889/medio.webp', lado: 4096 }, { url: 'plano/1889/grande.webp', lado: 8192 }] },
    { año: 1772, plano: 'a', niveles: [{ url: 'plano/1772/chico.webp', lado: 2048 }, { url: 'plano/1772/medio.webp', lado: 4096 }] },
    { año: 1946, plano: 'c', niveles: [{ url: 'plano/1946/chico.webp', lado: 2048 }] },
  ],
}

/** Un DOM mínimo: elementos con hijos, atributos y clases, lo justo que usa el aviso. */
function crearDom() {
  const elemento = (etiqueta) => {
    const clases = new Set()
    return {
      etiqueta, hijos: [], atributos: {},
      classList: { add: (c) => clases.add(c), contains: (c) => clases.has(c) },
      set className(v) { for (const c of v.split(' ')) clases.add(c) },
      setAttribute(k, v) { this.atributos[k] = v },
      append(...h) { this.hijos.push(...h) },
      replaceChildren(...h) { this.hijos = h },
    }
  }
  const loading = elemento('div')
  loading.atributos.role = 'status'
  const body = elemento('body')
  return { body, loading, doc: { body, createElement: elemento, getElementById: (id) => (id === 'loading' ? loading : null) } }
}
const enlacesDe = (loading) => loading.hijos[0].hijos.at(-1).hijos.map((li) => li.hijos[0])

describe('enlacesSinWebgl', () => {
  test('sin índice quedan el plano de 1936 y el catálogo', () => {
    // Act
    const enlaces = enlacesSinWebgl(null)

    // Assert
    expect(enlaces).toEqual([
      { texto: 'Plano de 1936', href: PLANO_BASE.url },
      { texto: TEXTO_SIN_WEBGL.catalogo, href: CATALOGO_URL },
    ])
  })

  test('con índice, un enlace por época en orden de año, en el nivel más grande que no pasa de 4096 px', () => {
    // Act
    const enlaces = enlacesSinWebgl(INDICE)

    // Assert
    expect(enlaces.map((e) => e.texto)).toEqual(['Plano de 1772', 'Plano de 1889', 'Plano de 1936', 'Plano de 1946', TEXTO_SIN_WEBGL.catalogo])
    expect(enlaces.find((e) => e.texto === 'Plano de 1889').href).toBe('plano/1889/medio.webp')
    expect(enlaces.find((e) => e.texto === 'Plano de 1946').href).toBe('plano/1946/chico.webp')
  })

  test('descarta las épocas sin año o sin un nivel que se pueda abrir', () => {
    // Arrange
    const indice = { planos: [{ niveles: [{ url: 'x', lado: 2048 }] }, { año: 1911, niveles: [{ url: 'g', lado: 8192 }] }, { año: 1843 }] }

    // Act / Assert
    expect(enlacesSinWebgl(indice).map((e) => e.texto)).toEqual(['Plano de 1936', TEXTO_SIN_WEBGL.catalogo])
  })
})

describe('mostrarSinWebgl', () => {
  test('el cartel de carga pasa a ser un aviso persistente y apaga los controles del 3D', async () => {
    // Arrange
    const { doc, body, loading } = crearDom()

    // Act
    await mostrarSinWebgl({ doc })

    // Assert
    expect(body.classList.contains('sin-webgl')).toBe(true)
    expect(loading.atributos.role).toBe('alert')
    expect(loading.hijos[0].hijos[0].textContent).toBe(TEXTO_SIN_WEBGL.titulo)
    const enlaces = enlacesDe(loading)
    expect(enlaces.map((a) => a.href)).toEqual([PLANO_BASE.url, CATALOGO_URL])
    // lo de fuera del sitio abre aparte; los planos del sitio, en la misma pestaña
    expect(enlaces[1]).toMatchObject({ target: '_blank', rel: 'noopener' })
    expect(enlaces[0].target).toBeUndefined()
  })

  test('lo primero que propone es reiniciar el navegador: tras varias fallas de la GPU, recargar no alcanza', async () => {
    // Arrange
    const { doc, loading } = crearDom()

    // Act
    await mostrarSinWebgl({ doc })

    // Assert
    const parrafos = loading.hijos[0].hijos.map((h) => h.textContent ?? '')
    const reinicio = parrafos.findIndex((t) => /cierra el navegador por completo/i.test(t))
    const otroNavegador = parrafos.findIndex((t) => /otro navegador/i.test(t))
    expect(reinicio).toBeGreaterThan(0)
    expect(parrafos[reinicio]).toContain('chrome://restart')
    expect(otroNavegador).toBeGreaterThan(reinicio)
  })

  test('suma los planos de época cuando llega el índice', async () => {
    // Arrange
    const { doc, loading } = crearDom()

    // Act
    await mostrarSinWebgl({ doc, pedirIndice: async () => INDICE })

    // Assert
    expect(enlacesDe(loading).map((a) => a.textContent)).toContain('Plano de 1772')
  })

  test('si el índice falla, quedan el plano de 1936 y el catálogo', async () => {
    // Arrange
    const { doc, loading } = crearDom()

    // Act
    await mostrarSinWebgl({ doc, pedirIndice: async () => { throw new Error('503') } })

    // Assert
    expect(enlacesDe(loading)).toHaveLength(2)
  })
})
