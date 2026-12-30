// Los bytes de red son el coste en frío declarado de cada recurso, no una
// medición de transferencia. La memoria se reserva antes de entrar en cola.
const cupos = new Map([['bajo', 0], ['medio', 2 * 2 ** 20], ['alto', 6 * 2 ** 20]])
const positivo = n => Number.isSafeInteger(n) && n > 0
const texto = s => typeof s === 'string' && s.trim().length > 0

function indice({ version, piezas }) {
  if (version !== 1 || !Array.isArray(piezas)) throw new Error('Manifiesto de zona incompatible')
  const porId = new Map()
  for (const f of piezas) {
    if (![f.id, f.fuente, f.sustituto].every(texto) || porId.has(f.id) || !cupos.get(f.nivel)
      || !positivo(f.red) || !positivo(f.memoria) || !Number.isFinite(f.radio) || f.radio <= 0) {
      throw new Error('Ficha de detalle inválida')
    }
    porId.set(f.id, Object.freeze({ ...f }))
  }
  return porId
}

/**
 * Cada consumidor conserva la pieza base y consulta actual() antes de dibujar.
 * Una referencia caduca al cambiar de visita o al soltarla. listo solo notifica
 * el fin de la espera, incluso si el recurso falló o la visita quedó atrás.
 * cargar(ficha, señal, época) devuelve un recurso con liberar().
 */
export function crearRecursosZona({ manifiesto, cargar, memoria, concurrencia = 2 }) {
  if (!positivo(memoria) || !positivo(concurrencia)) throw new Error('Límites de zona inválidos')
  const porId = indice(manifiesto)
  const entradas = new Map(), cola = new Set()
  let epoca, nivel = 'bajo', activos = 0, reservado = 0, red = 0, cerrado = false
  const vigente = e => entradas.get(e.ficha.id) === e

  function retirar(e) {
    if (!vigente(e)) return
    entradas.delete(e.ficha.id)
    cola.delete(e)
    red -= e.ficha.red
    if (!e.cargando) reservado -= e.ficha.memoria
    e.fin()
    e.control.abort()
    e.recurso?.liberar()
    e.recurso = null
  }

  async function ejecutar(e) {
    e.cargando = true
    activos++
    try {
      const recurso = await cargar(e.ficha, e.control.signal, epoca)
      if (!recurso || typeof recurso.liberar !== 'function') throw new Error('Recurso incompleto')
      if (vigente(e)) e.recurso = recurso
      else recurso.liberar()
    } catch {
      retirar(e)
    } finally {
      activos--
      e.cargando = false
      // Si el cargador no admite cancelación, la memoria sigue reservada
      // hasta que se haya descartado la respuesta tardía.
      if (!vigente(e)) reservado -= e.ficha.memoria
      e.fin()
      avanzar()
    }
  }

  function avanzar() {
    while (!cerrado && activos < concurrencia && cola.size) {
      const e = cola.values().next().value
      cola.delete(e)
      void ejecutar(e)
    }
  }

  function visita({ epoca: año, nivel: solicitado, ahorrarDatos = false, explicito = false }) {
    const siguiente = cupos.has(solicitado) && (!ahorrarDatos || explicito) ? solicitado : 'bajo'
    if (año === epoca && siguiente === nivel) return
    epoca = año
    nivel = siguiente
    for (const e of [...entradas.values()]) retirar(e)
  }

  function pedir(id, distancia) {
    const ficha = porId.get(id), cupo = cupos.get(nivel)
    if (cerrado || !ficha || !Number.isFinite(distancia) || distancia < 0 || distancia > ficha.radio
      || cupos.get(ficha.nivel) > cupo) return null
    let e = entradas.get(id)
    if (!e) {
      if (reservado + ficha.memoria > memoria || red + ficha.red > cupo) return null
      const entrada = { ficha, control: new AbortController(), refs: 0, recurso: null }
      entrada.listo = new Promise(resolve => { entrada.fin = resolve })
      e = entrada
      entradas.set(id, e)
      reservado += ficha.memoria
      red += ficha.red
      cola.add(e)
    }
    e.refs++
    avanzar()
    let suelta = false
    return {
      listo: e.listo,
      actual: () => !suelta && vigente(e) ? e.recurso : null,
      soltar() {
        if (suelta) return
        suelta = true
        if (--e.refs === 0) retirar(e)
      },
    }
  }

  return {
    visita, pedir,
    estado: () => ({ memoria: reservado, red, activos, enCola: cola.size,
      referencias: [...entradas.values()].reduce((s, e) => s + e.refs, 0) }),
    liberar() {
      cerrado = true
      for (const e of [...entradas.values()]) retirar(e)
    },
  }
}
