/**
 * Un solo worker de casas para pedidos que van uno detrás de otro (src/ciudad-pedido.js): en el nivel mínimo
 * (src/calidad.js) las casas se levantan en un worker, y desde que el centro llega primero (src/centro-pedido.js)
 * son dos pedidos, el del pak del centro y el del entero. Con esto el segundo toma el worker que soltó el primero
 * en vez de abrir otro (que vuelve a bajar y compilar el módulo, y suma su memoria si coinciden).
 *
 * `crear()`: el worker suelto, si hay; si no, uno nuevo. `soltar(t)`: el pedido terminó bien y el worker queda para
 * el próximo (si ya había uno suelto, este se termina: nunca quedan dos). `cerrar()`: no hay más pedidos; termina
 * el que quedó suelto, y el que se suelte después (un pedido que seguía cuando otro falló) también se termina.
 */
export function trabajadorUnico(crearTrabajador) {
  let suelto = null
  let cerrado = false
  return {
    crear() {
      const t = suelto ?? crearTrabajador()
      suelto = null
      return t
    },
    soltar(t) {
      // que un mensaje o un error tardío no vuelva al pedido que ya terminó
      t.onmessage = null
      t.onerror = null
      if (suelto || cerrado) t.terminate()
      else suelto = t
    },
    cerrar() {
      cerrado = true
      suelto?.terminate()
      suelto = null
    },
  }
}
