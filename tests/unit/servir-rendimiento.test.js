import { describe, expect, test } from 'vitest'
import { tipoDe, seComprime, archivoPedido, aceptaGzip } from '../../tools/rendimiento/servir-lib.mjs'

describe('tipoDe', () => {
  test('da el tipo de lo que el sitio sirve', () => {
    expect(tipoDe('assets/main-abc.js')).toBe('text/javascript; charset=utf-8')
    expect(tipoDe('index.html')).toBe('text/html; charset=utf-8')
    expect(tipoDe('datos/crece.json')).toBe('application/json; charset=utf-8')
    expect(tipoDe('plano/chico.webp')).toBe('image/webp')
  })

  test('lo que no conoce (los .pak y .bin de los datos) es un binario cualquiera, como en GitHub Pages', () => {
    expect(tipoDe('datos/ciudad.pak')).toBe('application/octet-stream')
    expect(tipoDe('datos/relieve.bin')).toBe('application/octet-stream')
  })
})

describe('seComprime', () => {
  test('el texto y los binarios de datos viajan con gzip, como los sirve GitHub Pages', () => {
    for (const ruta of ['index.html', 'assets/main.js', 'assets/main.css', 'datos/crece.json', 'datos/relieve.bin', 'datos/ciudad.pak']) {
      expect(seComprime(tipoDe(ruta)), ruta).toBe(true)
    }
  })

  test('las imágenes, que ya van comprimidas, no', () => {
    for (const ruta of ['plano/chico.webp', 'plano/crece.png', 'fotos/x.jpg']) {
      expect(seComprime(tipoDe(ruta)), ruta).toBe(false)
    }
  })
})

describe('aceptaGzip', () => {
  test('lee la cabecera Accept-Encoding del pedido', () => {
    expect(aceptaGzip('gzip, deflate, br')).toBe(true)
    expect(aceptaGzip('br')).toBe(false)
    expect(aceptaGzip(undefined)).toBe(false)
  })
})

describe('archivoPedido', () => {
  const raiz = '/srv/dist'

  test('la ruta del pedido, dentro de la carpeta servida y sin la consulta', () => {
    expect(archivoPedido(raiz, '/assets/main.js?v=1')).toBe('/srv/dist/assets/main.js')
  })

  test('una carpeta sirve su index.html', () => {
    expect(archivoPedido(raiz, '/')).toBe('/srv/dist/index.html')
    expect(archivoPedido(raiz, '/?sinintro&sinsw')).toBe('/srv/dist/index.html')
  })

  test('decodifica los nombres con espacios o acentos', () => {
    expect(archivoPedido(raiz, '/fotos/pante%C3%B3n.jpg')).toBe('/srv/dist/fotos/panteón.jpg')
  })

  test('no deja salir de la carpeta servida', () => {
    expect(archivoPedido(raiz, '/../secreto.txt')).toBeNull()
    expect(archivoPedido(raiz, '/assets/%2e%2e/%2e%2e/secreto.txt')).toBeNull()
    expect(archivoPedido(raiz, '/assets/..%2f..%2fsecreto.txt')).toBeNull()
  })

  test('una ruta mal codificada no rompe: no hay archivo', () => {
    expect(archivoPedido(raiz, '/%E0%A4%A')).toBeNull()
  })
})
