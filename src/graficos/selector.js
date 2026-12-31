import { decidirDetalle, guardarPreferencia, leerPreferencia } from './preferencia.js'
import './selector.css'

const despliegue = import.meta.env?.VITE_DETALLE
const ayudaAuto = despliegue === 'manual'
  ? 'Bajo hasta que elijas otro nivel.'
  : despliegue === 'gradual'
    ? 'Bajo al abrir. Puede subir a Medio si el equipo está habilitado y la visita es fluida.'
    : 'Alto si tu equipo lo soporta. En teléfonos y equipos livianos, Bajo.'

const opciones = {
  auto: ['Automático', ayudaAuto],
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
  // en un teléfono queda solo el ícono (selector.css), para no sumarle una fila a la barra
  boton.innerHTML = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h9v2H3zM18 6h3v2h-3zM14 3.5h2v7h-2zM3 16h3v2H3zM12 16h9v2h-9zM8 13.5h2v7H8z"/></svg><span>Gráficos</span>'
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
      d.techo !== d.efectivo ? 'Máximo del equipo · ' + opciones[d.techo][0] : '',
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
  // junto a la ayuda: al llegar tarde no mueve los botones que siguen, alineados a la derecha
  document.getElementById('ayuda').after(boton)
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
