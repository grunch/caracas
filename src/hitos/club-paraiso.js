import { caja, cornisa, cuerpo, tejado, vano, verja, TONO } from './piezas.js'

// Casa-club de Jahn. Los paños oscuros representan la sombra de las galerías.
export function clubParaiso(p) {
  const ocre = 0xc98c55
  const ala = (q, largo, alto) => cuerpo(q, { largo, ancho: 8, alto, techo: 'cuatro', altoTecho: 1.6 })
  function galeria(q, cantidad, paso, y, arco = true) {
    for (let i = 0; i < cantidad; i++) {
      const x = (i - (cantidad - 1) / 2) * paso
      const puerta = q === p && y < 1 && Math.abs(x) < 3
      vano(q.en(x, puerta ? 0 : y, 4), { ancho: paso * .72, alto: puerta ? 3.4 : 2.8, arco, segmentos: 4, color: TONO.MADERA })
      if (!arco) {
        // Ventanas pareadas con antepecho, travesaño y parteluz.
        vano(q.en(x, y, 4.08), { ancho: .14, alto: 2.8, arco, color: TONO.CAL })
        vano(q.en(x, y + 2, 4.08), { ancho: 2.2, alto: .12, arco, color: TONO.CAL })
        vano(q.en(x, y - .2, 4), { ancho: 2.6, alto: .2, arco, color: ocre })
      }
    }
  }

  ala(p, 17, 8.7)
  ala(p.en(0, 0, -22), 32, 5)
  ala(p.en(22, 0, -22), 12, 4)
  cuerpo(p.en(25, 0, -36.5, Math.PI / 2), { largo: 21, ancho: 6, alto: 4, altoTecho: 1.2, techo: 'cuatro' })
  galeria(p.en(0, 0, -22), 5, 3, .6)
  galeria(p.en(6, 0, -22, Math.PI), 10, 4, .6, false)
  galeria(p.en(0, 0, 0, Math.PI), 5, 3, .6)
  for (const lado of [-1, 1]) {
    const giro = lado * Math.PI / 2
    const lateral = p.en(lado * 12, 0, -11, giro)
    ala(lateral, 14, 5)
    galeria(lateral, 4, 3.2, .6)
    galeria(lateral.en(0, 0, 0, Math.PI), 5, 2.6, .6)
    const torre = p.en(lado * 12, 0, 0)
    caja(torre, { ancho: 8, fondo: 8, alto: 13 })
    for (const y of [4, 8.5, 12.8]) cornisa(torre.en(0, y, 0), { largo: 8, ancho: 8, color: ocre })
    for (const cara of [torre, torre.en(0, 0, 0, giro)]) {
      galeria(cara, 2, 3, .6, false)
      galeria(cara, 2, 3, 5, false)
      galeria(cara, 3, 2.3, 9.4)
      verja(cara.en(-3.5, 9.2, 4.15), { largo: 7, alto: 1 })
    }
  }
  for (const y of [.6, 5]) galeria(p, 7, 2.3, y)
  cornisa(p.en(0, 4, 0), { largo: 16, ancho: 8, color: ocre })
  verja(p.en(-8, 4.35, 4.25), { largo: 16, alto: 1 })
  // Paso cubierto de vehículos, con el hastial mirando a la avenida.
  for (const x of [-3.5, 3.5]) {
    for (const z of [5, 9.5]) caja(p.en(x, 0, z), { ancho: 1, fondo: 1, alto: 4.3 })
  }
  caja(p.en(0, 4.2, 7), { ancho: 8, fondo: 6, alto: .4, color: ocre })
  tejado(p.en(0, 4.6, 7, Math.PI / 2), { largo: 6, ancho: 8, alto: 1.8 })
}
