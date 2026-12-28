/** La caja ya incluye el desplazamiento del hilo. Reservar también el borde del foco. */
export function cabeCartel({x0,x1,y0,y1}, {ancho,alto}, paneles) {
  return x0 >= 6 && y0 >= 6 && x1 <= ancho-6 && y1 <= alto-6 &&
    !paneles.some(p => x0 < p.right+6 && x1 > p.left-6 && y0 < p.bottom+6 && y1 > p.top-6)
}

/** La cronología conserva sus controles de año, reproducción y plano original. */
export function plegarCronologia(panel, pedirCuadro) {
  const boton = document.createElement('button')
  boton.type = 'button'
  boton.className = 'explicacion'
  boton.setAttribute('aria-controls','texto-epoca')
  const pie = panel.querySelector('.pie')
  pie.id = 'texto-epoca'
  panel.querySelector('.años').after(boton)
  function plegar(si) {
    panel.classList.toggle('compacto',si)
    boton.setAttribute('aria-expanded', String(!si))
    boton.textContent = si ? 'Detalles del año' : 'Ocultar detalles'
    pedirCuadro(2)
  }
  boton.addEventListener('click', () => plegar(!panel.classList.contains('compacto')))
  panel.addEventListener('click', e => {
    if (e.target.closest('button[data-indice]')) plegar(true)
  })
  plegar(document.body.classList.contains('en-plaza') || matchMedia('(max-height:500px) and (max-width:1120px)').matches)
  return plegar
}
