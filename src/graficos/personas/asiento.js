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
  const duracion = largo / (1.08 + .07 * (a.k % 5))
  const tramo = duracion + 2.5
  const ida = { x:a.x, z:a.z, giro:a.giro, largo, k:a.k }
  const vuelta = { ...ida, x:x-avance*Math.sin(a.giro), z:z-avance*Math.cos(a.giro),
    giro:a.plaza.giro, pivotar:regreso.pivotar, viraje:regreso.viraje }
  const pausa = 2.4 + 6.2 + (a.k % 7) * .43
  return { altura:y/talla, avance, ida, vuelta, duracion, tramo, pausa, total:2*tramo+pausa }
}

// La pelvis se desplaza en sentido contrario al avance de los zapatos
// en poseHumana. Al inclinarse se mantienen los dos apoyos en el mundo.
export function sentarse(a, u, caminar, t = u) {
  const { altura, avance, ida, vuelta, duracion, tramo, pausa, total } =
    a.ruta?.visita ?? prepararAsiento(a)
  u %= total
  if (u < tramo) {
    const p = caminar(ida, t, u)
    return { ...p, accion:u < duracion ? 'acercarse' : 'girar', asiento:0 }
  }
  const local = u - tramo
  if (local >= pausa) return { ...caminar(vuelta, t, local-pausa), accion:'regresar', asiento:0 }
  const f = Math.min(1, local/1.2, (pausa-local)/1.2)
  const asiento = f*f*(3-2*f)
  const [x,,z] = a.plaza.asiento
  const distancia = avance * (1-asiento)
  return {
    x:x-distancia*Math.sin(a.giro), z:z-distancia*Math.cos(a.giro), giro:a.plaza.giro,
    accion:local < 1.2 ? 'sentarse' : local > pausa-1.2 ? 'levantarse' : 'sentado',
    asiento, alturaAsiento:altura, falda:a.k%3===1,
    paso:0, fase:0, peso:0, hombros:0, caderas:0, gesto:0, pies:null,
    mirada:.15*Math.sin(.95*t+a.k)*asiento, respirar:.003*Math.sin(2.1*t+a.k)*asiento,
  }
}
