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
  let escalas={}, pausaPrevia=false
  function reiniciar(){
    pausaPrevia=false
    anterior=null
    duracion=0
    nitida=true
    ms.length=0
    escalas={}
  }
  function cuadro(t,v){
    const dt=anterior===null?0:t-anterior
    const motivo=!v.visible?'oculta':!v.listo?'carga':!v.estable?'transicion':!v.movimiento?'reposo':
      dt<0 || (dt>250 && !pausaPrevia)?'pausa':null
    if(dt>80 && (!motivo || motivo==='pausa'))tirones++
    if(motivo){
      descartes[motivo]++
      alDescartar()
      reiniciar()
      // Una pausa aislada no decide el nivel. Si la vista sigue moviéndose
      // con intervalos largos, medirlos desde el primer cuadro tras la pausa.
      if(motivo==='pausa' && dt>250){
        anterior=t
        pausaPrevia=true
      }
      return null
    }
    pausaPrevia=dt>250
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
    pausaPrevia=dt>250
    anterior=t
    return ultima
  }
  return { cuadro,reiniciar,estado:()=>({ultima,descartes:{...descartes},tirones}) }
}
export function crearAutomatico(inicial='bajo') {
  const niveles=['bajo','medio','alto']
  let nivel=Math.max(0,niveles.indexOf(inicial)), buenas=0, malas=0, espera=0, demora=30000, pruebaHasta=0
  function limpiar(){
    buenas=malas=0
  }
  return {
    medir({p50,p90,nitida,escalas,cantidad},t,{manual,techo}) {
      const limite=Math.max(0,niveles.indexOf(techo))
      nivel=Math.min(nivel,limite)
      if(manual){ limpiar(); return niveles[nivel] }
      if(t>pruebaHasta && pruebaHasta){
        pruebaHasta=0
        demora=30000
      }
      const treinta=p50>=31 && p50<=34.5 && p90<36
      buenas=nitida && p90<20 && t>=espera && nivel<limite ? buenas+1 : 0
      // La resolución reacciona en doce cuadros. Si la imagen sigue reducida
      // casi toda la ventana y el tiempo no permite recuperar píxeles, aún
      // hay presión aunque el p90 ya haya bajado de 33 ms.
      const reducida=!nitida && cantidad>0 && (escalas?.[1]??0)<=cantidad*.2
      malas=!treinta && (p90>33 || (reducida && p50>=20)) ? malas+1 : 0
      if(malas>=2 && nivel>0) {
        nivel--
        // Solo penalizar una promoción que vuelve a fallar en los 30 s
        // siguientes. Dos descensos seguidos conservan la misma espera.
        if(pruebaHasta) demora=Math.min(120000,demora*2)
        pruebaHasta=0
        espera=t+demora
        limpiar()
      }else if(buenas>=5) {
        nivel++
        pruebaHasta=t+30000
        limpiar()
      }
      return niveles[nivel]
    },
    limpiar,
    reiniciar(inicio='bajo'){
      nivel=Math.max(0,niveles.indexOf(inicio))
      limpiar()
      pruebaHasta=0
      // Mantener la espera tras una bajada por rendimiento.
    },
    estado:()=>({nivel:niveles[nivel],buenas,malas,espera}),
  }
}

// El techo ya incorpora memoria, pantalla, software y pérdidas de contexto.
// En equipos livianos se conserva el inicio en Bajo de la visita normal.
export function techoAutomatico(decision, ahorro) {
  return ahorro || decision.techo !== 'alto' ? 'bajo' : 'alto'
}
