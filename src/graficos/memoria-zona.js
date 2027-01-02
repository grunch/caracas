// Bytes de los buffers y texturas propios del detalle de esta zona.
// Incluir lotes ocultos hasta liberarlos. Excluir recursos comunes de la
// ciudad, memoria del controlador, programas y formatos internos de la GPU.
// Se consulta desde el laboratorio, nunca en el bucle de dibujo.
export function memoriaZona(grupo) {
  const vistos=new Set()
  let geometria=0, texturas=0, tablas=0
  function contar(dato) {
    if(!dato || vistos.has(dato)) return 0
    vistos.add(dato)
    return dato.byteLength
  }
  grupo?.traverse(m=>{
    const extra=m.userData.detalleZona
    if(!extra)return
    geometria+=contar(m.geometry.index?.array)
    for(const a of Object.values(m.geometry.attributes))geometria+=contar(a.array)
    geometria+=contar(m.instanceMatrix?.array)+contar(m.instanceColor?.array)
    texturas+=contar(extra.textura?.image.data)
    if(extra.marcha && !vistos.has(extra.marcha)){
      vistos.add(extra.marcha)
      tablas+=extra.marcha.bytes()
    }
  })
  return {geometria,texturas,tablas,bytes:geometria+texturas+tablas}
}
