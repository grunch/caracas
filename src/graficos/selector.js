import { decidirDetalle, guardarPreferencia, leerPreferencia } from './preferencia.js'
import './selector.css'

const opciones = {
  auto: ['Automático', 'Empieza en Bajo y se adapta al rendimiento.'],
  bajo: ['Bajo', 'Vista habitual, sin descargas adicionales.'],
  medio: ['Medio', 'Detalle cercano. Hasta 2 MiB adicionales por zona.'],
  alto: ['Alto', 'Mayor detalle cercano. Hasta 6 MiB adicionales por zona.'],
}

/** El visor decide qué niveles están habilitados. Elegir uno aún en pruebas
 * no lo descarga ni cambia las protecciones que ya aplica el equipo. */
export function crearSelector({ equipo, alCambiar, almacen = () => localStorage }) {
  let preferencia = leerPreferencia(almacen)
  let configuracion = equipo
  let persistente = true
  const boton = document.createElement('button')
  boton.className = 'panel'
  boton.id = 'calidad-grafica'
  boton.type = 'button'
  boton.textContent = 'Gráficos'
  boton.setAttribute('aria-label', 'Calidad gráfica')
  boton.setAttribute('aria-haspopup', 'dialog')
  boton.setAttribute('aria-controls', 'detalle-zona')
  const dialogo = document.createElement('dialog')
  dialogo.id = 'detalle-zona'
  dialogo.setAttribute('role', 'dialog')
  dialogo.setAttribute('aria-labelledby', 'detalle-titulo')
  dialogo.innerHTML = `
    <form method="dialog">
      <h2 id="detalle-titulo">Calidad gráfica</h2>
      <fieldset><legend>Elige el detalle de la ciudad</legend></fieldset>
      <p role="status" aria-live="polite" aria-atomic="true"></p>
      <button type="submit">Listo</button>
    </form>`
  const campo = dialogo.querySelector('fieldset')
  const estado = dialogo.querySelector('[role=status]')
  const entradas = new Map()
  for (const [valor, [nombre, ayuda]] of Object.entries(opciones)) {
    const linea = document.createElement('label')
    const entrada = document.createElement('input')
    entrada.type = 'radio'
    entrada.name = 'detalle'
    entrada.value = valor
    entrada.checked = valor === preferencia
    const texto = document.createElement('span')
    const titulo = document.createElement('strong')
    titulo.textContent = nombre
    const descripcion = document.createElement('span')
    titulo.id = 'nombre-detalle-' + valor
    descripcion.id = 'ayuda-detalle-' + valor
    descripcion.textContent = ayuda
    entrada.setAttribute('aria-labelledby', titulo.id)
    entrada.setAttribute('aria-describedby', descripcion.id)
    texto.append(titulo, descripcion)
    linea.append(entrada, texto)
    campo.append(linea)
    entradas.set(valor, entrada)
    entrada.addEventListener('change', () => {
      preferencia = valor
      persistente = guardarPreferencia(almacen, valor)
      actualizar()
    })
  }
  function actualizar(cambios = {}) {
    configuracion = { ...configuracion, ...cambios }
    const d = decidirDetalle({ ...configuracion, preferencia })
    const partes = ['Nivel activo · ' + opciones[d.efectivo][0], d.motivo,
      persistente ? '' : 'La elección solo se conserva en esta visita']
    const mensaje = partes.filter(Boolean).join('. ') + '.'
    if (estado.textContent !== mensaje) estado.textContent = mensaje
    alCambiar(d)
  }
  boton.addEventListener('click', () => {
    dialogo.showModal()
    entradas.get(preferencia).focus()
  })
  dialogo.addEventListener('keydown', e => e.stopPropagation())
  dialogo.addEventListener('close', () => boton.focus())
  document.getElementById('botones').append(boton)
  document.body.append(dialogo)
  actualizar()
  return {
    actualizar,
    liberar() {
      if (dialogo.open) dialogo.close()
      boton.remove()
      dialogo.remove()
    },
  }
}
