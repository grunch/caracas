// Solo los cambios de vista cuentan como movimiento. El panel de medida,
// los servicios y la llegada de recursos también solicitan cuadros en reposo.
export function detectarMovimiento() {
  let posicion, rotacion, zoom, fov
  return camara => {
    const cambio = !!posicion && (posicion.distanceToSquared(camara.position) > 1e-12 ||
      1 - Math.abs(rotacion.dot(camara.quaternion)) > 1e-12 ||
      zoom !== camara.zoom || fov !== camara.fov)
    if (!posicion) {
      posicion = camara.position.clone()
      rotacion = camara.quaternion.clone()
    } else {
      posicion.copy(camara.position)
      rotacion.copy(camara.quaternion)
    }
    zoom = camara.zoom
    fov = camara.fov
    return cambio
  }
}

// El reloj avanza únicamente con dibujos reales. Un intervalo largo se
// informa aparte y corta la ventana para que no fuerce un cambio de nivel.
export function crearVentanas(alDescartar=()=>{}) {
  let anterior=null, duracion=0, nitida=true, ultima=null, tirones=0
  const descartes={carga:0,oculta:0,transicion:0,reposo:0,pausa:0}
  const ms=[]
  let escalas={}
  function reiniciar(){
    anterior=null
    duracion=0
    nitida=true
    ms.length=0
    escalas={}
  }
  function cuadro(t,v){
    const dt=anterior===null?0:t-anterior
    const motivo=!v.visible?'oculta':!v.listo?'carga':!v.estable?'transicion':!v.movimiento?'reposo':
      dt<0 || dt>250?'pausa':null
    if(dt>80 && (!motivo || motivo==='pausa'))tirones++
    if(motivo){
      descartes[motivo]++
      alDescartar()
      reiniciar()
      return null
    }
    anterior=t
    if(dt<=0)return null
    nitida=nitida&&v.nitida
    // Una bajada de resolución puede ocurrir dentro de los tres segundos.
    // Conservar los intervalos lentos sin atribuirlos todos a la última escala.
    const escala=v.escala??1
    escalas[escala]=(escalas[escala]??0)+1
    ms.push(dt)
    duracion+=dt
    if(duracion<2999.99)return null
    ms.sort((a,b)=>a-b)
    const percentil=q=>ms[Math.ceil(q*ms.length)-1]
    const p50=percentil(.5), p90=percentil(.9)
    ultima=Object.freeze({p50,p90,p99:percentil(.99),cantidad:ms.length,duracion,nitida,
      modo:v.modo,escala:escalas[escala]===ms.length?escala:null,
      escalas:Object.freeze(escalas),hz:Math.round(1000/p50)})
    reiniciar()
    anterior=t
    return ultima
  }
  return { cuadro,reiniciar,estado:()=>({ultima,descartes:{...descartes},tirones}) }
}
