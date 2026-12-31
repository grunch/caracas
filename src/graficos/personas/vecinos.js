// Una celda cubre el alcance longitudinal. Solo se consultan las nueve
// celdas contiguas. Las decisiones leen la ruta sin desplazar de ambos.
const alcance = 2.4
const celda = Math.hypot(alcance, 1.15)
const historial = new WeakMap()
const fijo = v => !v.a.largo || v.pose.asiento > 0

function objetivo(v, celdas, cos, sen, vecinos) {
  let mayor = 0, elegido = Infinity
  for (let i = v.i - 1; i <= v.i + 1; i++) {
    for (let j = v.j - 1; j <= v.j + 1; j++) {
      const grupo = celdas.get(i + '/' + j)
      if (!grupo) continue
      for (const otro of grupo) {
        if (otro === v) continue
        const dx = v.origenX - otro.origenX, dz = v.origenZ - otro.origenZ
        vecinos.push(otro)
        const distancia = Math.abs(dx * sen + dz * cos)
        const lateral = dx * cos - dz * sen
        if (distancia >= alcance || Math.abs(lateral) >= 1.15) continue
        // En sentidos opuestos ambos toman su derecha. Para adelantar
        // en el mismo eje se reparte el espacio por identidad.
        const opuesto = Math.cos(v.giro - otro.giro) < 0
        const signo = Math.abs(lateral) > .02 ? Math.sign(lateral)
          : opuesto || v.a.k < otro.a.k ? 1 : -1
        const espacio = 1.15 - Math.abs(lateral)
        const margen = fijo(otro) ? Math.min(.64, espacio) : Math.min(.4, espacio / 2)
        const desvio = signo * margen * Math.min(1, (alcance - distancia) / 1.6)
        if (Math.abs(desvio) > Math.abs(mayor) ||
          (Math.abs(desvio) === Math.abs(mayor) && otro.a.k < elegido)) {
          mayor = desvio
          elegido = otro.a.k
        }
      }
    }
  }
  return mayor
}

// La persona que motiva la maniobra no es la única que cuenta. Proyectar
// el desvío sobre la línea de centros de cada par. Dos caminantes pueden
// gastar como máximo la mitad del margen cada uno, sin depender del orden.
function invade(v, vecinos, x, z, soloFijos = false) {
  for (const otro of vecinos) {
    if (soloFijos && !fijo(otro)) continue
    const dx = otro.origenX - v.origenX, dz = otro.origenZ - v.origenZ
    const acerca = x * dx + z * dz
    if (acerca <= 1e-9) continue
    const d = Math.hypot(dx, dz)
    if (acerca > d * (d - .55) * (fijo(otro) ? 1 : .5)) return true
  }
  return false
}

export function evitarCruces(lista, libre, t, captura = false, soporte) {
  const celdas = new Map()
  for (const v of lista) {
    if (v.a.tipo !== 'persona' || v.a.estacion) continue
    v.origenX ??= v.x
    v.origenZ ??= v.z
    v.i = Math.floor(v.origenX / celda)
    v.j = Math.floor(v.origenZ / celda)
    const clave = v.i + '/' + v.j
    if (!celdas.has(clave)) celdas.set(clave, [])
    celdas.get(clave).push(v)
  }
  const vecinos = []
  for (const grupo of celdas.values()) for (const v of grupo) {
    const cos = Math.cos(v.giro), sen = Math.sin(v.giro)
    const previo = historial.get(v.a)
    const sigue = previo && t >= previo.t && t - previo.t <= .15
    const dt = sigue ? t - previo.t : 0
    const cabe = d => libre(v.origenX + cos * d, v.origenZ - sen * d)
    vecinos.length = 0
    let meta = fijo(v) ? 0 : objetivo(v, celdas, cos, sen, vecinos)
    // Si falta anchura, usar el margen disponible sin detener el reloj.
    while (Math.abs(meta) > .01 && !cabe(meta)) meta *= .8
    // Limitar la velocidad en el mundo, también mientras cambia el rumbo.
    let x = cos * meta, z = -sen * meta
    if (meta && invade(v, vecinos, x, z)) x = z = 0
    if (!captura) {
      const dx = sigue ? previo.x : 0, dz = sigue ? previo.z : 0
      const distancia = Math.hypot(x - dx, z - dz)
      const f = distancia ? Math.min(1, .65 * dt / distancia) : 1
      x = dx + (x - dx) * f
      z = dz + (z - dz) * f
    }
    // Al cruzarse dos caminantes la línea de centros puede invertir el
    // signo en un cuadro. Frenar hacia la nueva meta sin cortar de golpe
    // el desvío anterior. Conservar el límite duro ante puestos y obstáculos.
    if (fijo(v) || ((x || z) && (invade(v, vecinos, x, z, true) ||
      !libre(v.origenX + x, v.origenZ + z)))) x = z = 0
    if (!captura) historial.set(v.a, { t, x, z })
    v.x = v.origenX + x
    v.z = v.origenZ + z
    if (soporte && (x || z)) v.y = soporte(v.x, v.z)
  }
}
