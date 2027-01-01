import { bancos, bancoPlaza } from '../../hitos/datos/plaza-bolivar.js'

// La lista incluye sólo personas que ya entraron en el ramal transversal.
// Mantener la prioridad del ocupante, incluso si cambia el orden de llegada.
export function reservar(reservas, visitas) {
  for (const [id, a] of reservas) if (!visitas.includes(a)) reservas.delete(id)
  for (const a of visitas) {
    if (reservas.has(a.plaza.id)) continue
    let primero = a
    for (const otro of visitas) {
      if (otro.plaza.id === a.plaza.id && otro.k < primero.k) primero = otro
    }
    reservas.set(a.plaza.id, primero)
  }
}

export function prepararAsiento(a, regreso = {}) {
  // Escala de figuras y proyeccion. Este módulo diferido no carga el renderizador.
  const talla = .93 + .025 * (a.k % 5)
  const [x,y,z] = a.plaza.asiento
  const avance = .43 * talla
  const largo = Math.hypot(x-a.x, z-a.z) - avance
  const velocidad = 1.08 + .07 * (a.k % 5)
  const duracion = largo / velocidad
  const tramo = duracion + 2.5
  const ida = { x:a.x, z:a.z, giro:a.giro, largo, k:a.k }
  const vuelta = { ...ida, x:x-avance*Math.sin(a.giro), z:z-avance*Math.cos(a.giro),
    giro:a.plaza.giro, pivotar:regreso.pivotar, viraje:regreso.viraje }
  const pausa = 2.4 + 6.2 + (a.k % 7) * .43
  // El pie exterior barre 28 cm al pivotar, más el vuelo de la falda. Girar lejos de la tabla
  // y usar parte de la espera de pie para dar dos pasos cortos hacia atrás.
  // La rejilla sigue validando la ida entera, incluidos los pasos hacia atrás.
  const aproximacion = { ...ida, largo:largo-RETROCESO*talla }
  const banco = bancos[a.plaza.banco]
  const frente = (x-banco.x)*Math.sin(banco.giro) + (z-banco.z)*Math.cos(banco.giro) + bancoPlaza.fondoTabla/2
  return { altura:y/talla, frente, avance, ida, aproximacion, vuelta, talla, duracion:aproximacion.largo/velocidad,
    tramo, pausa, total:2*tramo+pausa }
}

const RETROCESO = .36 // metros a escala de la figura
const PASOS_S = .9

function retroceder(a, talla, avance, u) {
  const suave = t => t*t*(3-2*t)
  const [x,,z] = a.plaza.asiento
  const giro = a.plaza.giro
  const falta = RETROCESO * (1-suave(u))
  const distancia = avance + falta*talla
  // El pie de apoyo queda fijo en el suelo mientras se mueve la pelvis.
  const pies = [-1,1].map(lado => {
    const f = suave(Math.max(0,Math.min(1,2*u - Number(lado>0))))
    return { x:lado*.09, z:.055 + RETROCESO*(1-f) - falta, giro:0, alza:.07*Math.sin(Math.PI*f) }
  })
  return {
    x:x+distancia*Math.sin(giro), z:z+distancia*Math.cos(giro), giro, pies,
    accion:'girar', asiento:0, peso:.046*(pies[0].alza-pies[1].alza)/.07,
    paso:0, fase:0, hombros:0, caderas:0, gesto:0, mirada:0,
  }
}

// La pelvis se desplaza en sentido contrario al avance de los zapatos
// en poseHumana. Al inclinarse se mantienen los dos apoyos en el mundo.
export function sentarse(a, u, caminar, t = u) {
  const { altura, frente, avance, aproximacion, vuelta, talla, duracion, tramo, pausa, total } =
    a.ruta?.visita ?? prepararAsiento(a)
  const [x,,z] = a.plaza.asiento
  // Tras el giro, el frente de la tabla está alineado con el eje Z de la ropa.
  function juntoAlBanco(p) {
    const distancia = Math.hypot(x-p.x,z-p.z)
    if (distancia < frente + .48*talla) {
      p.bordeAsiento = (frente-distancia)/talla
      p.alturaAsiento = altura
    }
    return p
  }
  u %= total
  if (u < tramo) {
    const finGiro = tramo - PASOS_S
    if (u >= finGiro) return juntoAlBanco(retroceder(a, talla, avance, (u-finGiro)/PASOS_S))
    // Adelantar solo el reloj de la pausa. Mantener el paso de llegada,
    // los 0,95 s de giro, el instante de sentarse y el horario de salida.
    const pausaRestante = finGiro - .95 - duracion
    const f = Math.max(0,Math.min(1,(u-duracion)/pausaRestante))
    const reloj = u + f*(duracion + 2.5 - finGiro)
    const p = caminar(aproximacion, t, reloj)
    return { ...p, accion:u < duracion ? 'acercarse' : 'girar', asiento:0 }
  }
  const local = u - tramo
  if (local >= pausa) return juntoAlBanco({ ...caminar(vuelta, t, local-pausa), accion:'regresar', asiento:0 })
  const f = Math.min(1, local/1.2, (pausa-local)/1.2)
  const asiento = f*f*(3-2*f)
  const distancia = avance * (1-asiento)
  return {
    x:x-distancia*Math.sin(a.giro), z:z-distancia*Math.cos(a.giro), giro:a.plaza.giro,
    accion:local < 1.2 ? 'sentarse' : local > pausa-1.2 ? 'levantarse' : 'sentado',
    asiento, alturaAsiento:altura, bordeAsiento:(frente-distancia)/talla, falda:a.k%3===1,
    paso:0, fase:0, peso:0, hombros:0, caderas:0, gesto:0, pies:null,
    mirada:.15*Math.sin(.95*t+a.k)*asiento, respirar:.003*Math.sin(2.1*t+a.k)*asiento,
  }
}
