// La escena ofrece piezas de base con id, familia, semilla y tamaño proyectado.
// Preparar no toca el árbol visible. Solo aplicar puede cambiar la representación,
// de forma síncrona en el cuadro que lo solicita. null devuelve la pieza original.
export function crearCambioZona({ preparar, aplicar, pedirCuadro, cupos, lote = 2 }) {
  if (!Number.isInteger(lote) || lote < 1) throw new Error('Lote inválido')
  const fichas = new Map()
  let cerrado = false
  function cancelar(f) {
    const pendiente = f.pendiente
    if (!pendiente) return
    f.pendiente = null
    pendiente.control.abort()
    pendiente.recurso?.liberar()
  }
  function quitar(f) {
    fichas.delete(f.pieza.id)
    cancelar(f)
    if (f.actual) {
      aplicar(f.pieza, null)
      f.actual.liberar()
    }
  }
  async function solicitar(f, nivel) {
    const solicitud = { control: new AbortController(), nivel }
    f.pendiente = solicitud
    try {
      const recurso = await preparar(f.pieza, nivel, f.epoca, solicitud.control.signal)
      if (f.pendiente !== solicitud) {
        recurso?.liberar()
        return
      }
      if (!recurso) throw new Error('Sin recurso de detalle')
      solicitud.recurso = recurso
    } catch {
      if (f.pendiente !== solicitud) return
      f.pendiente = null
      f.fallo = nivel
    }
    pedirCuadro(1)
  }
  function admite({color, hoy, estable, desactivar = []}, pieza) {
    return !cerrado && color && !hoy && estable && !desactivar.includes(pieza.familia)
      && pieza.umbral > 0 && pieza.pixeles >= pieza.umbral * (fichas.has(pieza.id) ? .8 : 1)
  }
  function cuadro(visita, piezas) {
    const { epoca, nivel } = visita
    if (cerrado) return
    const cupo = nivel !== 'bajo' ? cupos[nivel] ?? 0 : 0
    const candidatas = new Map()
    if (cupo) {
      const prioridad = p => p.pixeles * (fichas.has(p.id) ? 1.1 : 1)
      const orden = piezas.filter(p => admite(visita, p))
        .sort((a,b) => prioridad(b) - prioridad(a) || a.id.localeCompare(b.id))
      for (const pieza of orden) {
        candidatas.set(pieza.id, pieza)
        if (candidatas.size >= cupo) break
      }
    }
    for (const f of fichas.values()) {
      const pieza = candidatas.get(f.pieza.id)
      if (!pieza || f.epoca !== epoca || pieza.semilla !== f.pieza.semilla) quitar(f)
    }
    let tareas = 0, faltan = false
    for (const pieza of candidatas.values()) {
      let f = fichas.get(pieza.id)
      if (!f) {
        f = { pieza, epoca }
        fichas.set(pieza.id, f)
      }
      if (f.pendiente && f.pendiente.nivel !== nivel) cancelar(f)
      if (f.fallo !== nivel) f.fallo = null
      if (f.nivel === nivel || f.fallo) continue
      if (f.pendiente && !f.pendiente.recurso) continue
      if (tareas >= lote) { faltan = true; continue }
      tareas++
      if (!f.pendiente) {
        void solicitar(f, nivel)
        continue
      }
      const anterior = f.actual
      const entrante = f.pendiente.recurso
      aplicar(f.pieza, entrante)
      f.actual = entrante
      f.nivel = nivel
      f.pendiente = null
      anterior?.liberar()
    }
    if (faltan) pedirCuadro(1)
  }
  return {
    cuadro, admite,
    estado() {
      const todas = [...fichas.values()]
      return { visibles: todas.filter(f=>f.actual).length, preparando: todas.filter(f=>f.pendiente).length,
        fallidos: todas.filter(f=>f.fallo).length }
    },
    liberar() {
      cerrado = true
      for (const f of fichas.values()) quitar(f)
    },
  }
}

// La primera pieza usa las coordenadas y el material de la propia malla.
// El recurso es solo la selección del acabado, sin nueva geometría o textura.
export function crearDetallePlaza({ uniforme, pedirCuadro, centro }) {
  const gestor = crearCambioZona({
    pedirCuadro, cupos:{ medio:1, alto:1 },
    preparar: (_, nivel) => ({ valor:nivel === 'alto' ? 2 : 1, liberar() {} }),
    aplicar: (_, recurso) => { uniforme.value = recurso?.valor ?? 0 },
  })
  const plaza = { id:'plaza-bolivar', familia:'plaza', semilla:0, umbral:18, pixeles:0 }
  const piezas = [plaza]
  return {
    ...gestor,
    cuadro(visita, posicion, focal) {
      // Distancia al volumen de la plaza, no al centro. Tamaño aparente
      // de un banco de tres metros, medido en píxeles de la imagen interna.
      const distancia = Math.hypot(Math.max(0,Math.abs(posicion.x-centro.x)-48),
        posicion.y-(centro.y ?? 0), Math.max(0,Math.abs(posicion.z-centro.z)-48))
      plaza.pixeles = 3*focal/Math.max(1,distancia)
      gestor.cuadro(visita, piezas)
      return gestor.admite(visita, plaza)
    },
  }
}
