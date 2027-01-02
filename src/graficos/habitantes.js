import { coberturaEpocas } from './despliegue.js'
import { ocuparPuestos } from './personas/puestos.js'
import { altoEnPantalla, umbralFigura } from './personas/proyeccion.js'
import { Frustum, Matrix4, Sphere } from 'three'
import { plazaBolivar } from '../hitos/datos/plaza-bolivar.js'
import { MARCO_LA_GUAIRA } from '../hitos/datos/estaciones.js'
import { sueloDibujadoEn } from '../relieve.js'
import { crearPisos } from '../pisos-andar.js'
import { pisosDeModelos } from '../hitos/pisos-modelo.js'
import { pasoLibre } from './peatones.js'
import { figuras } from './figuras.js'

// Pasillos del modelo plaza-bolivar y galería sur de Caño Amarillo, sin cruzar
// rieles: los trenes y tranvías conservan en exclusiva sus corredores y horarios.
export function reparto(e,mercado) {
  const lista=[]
  const poner=(x,z,largo=0,giro=0,tipo='persona',estacion=false)=>{
    lista.push({x,z,largo,giro,tipo,estacion,k:lista.length})
  }
  if(e<3){
    poner(-1.5,-26,46)
    poner(1.7,-24,45)
    poner(-3,-8,0,Math.PI/2,'mula')
    poner(-3.1,10,0,0,'mula')
    poner(-13,4,0,Math.PI/2,'carreta')
    poner(-10.45,4,0,Math.PI/2,'mula')
    if(mercado) mercado(lista)
    else for(const s of [-1,1]) for(let j=-3;j<=3;j++) {
      poner(s*6.6,j*8-1.08)
      poner(s*6.3,j*8+1.15,0,Math.PI)
    }
  }else{
    for(const s of [-1,1]){
      poner(s*1.5,11,24)
      poner(s*1.8,-35,23)
      poner(12,s*2.1,23,Math.PI/2)
      poner(-35,s*2.1,23,Math.PI/2)
      poner(s*16,-4.2,0,Math.PI/2)
      poner(s*16+1,-4.2,0,-Math.PI/2)
    }
    // La vía férrea discurre al norte del cuerpo de la estación.
    poner(-18,5.78,33,Math.PI/2,'persona',true)
    poner(6,6.43,0,0,'persona',true)
    poner(7.2,6.43,0,-1.4,'persona',true)
    poner(-6,10.1,0,Math.PI/2,e<4?'coche':'motor',true)
    if(e<4)poner(-3.45,10.1,0,Math.PI/2,'caballo',true)
  }
  return lista
}

// La integral de una velocidad trapezoidal llega al mismo extremo en el
// tiempo previsto. En tramos mínimos hay que poder recoger el pie antes de girar.
function distancia(u, duracion, largo) {
  if (u >= duracion) return largo
  const rampa = Math.min(.32, duracion / 3)
  const velocidad = largo / (duracion - rampa)
  if (u < rampa) return velocidad * u * u / (2 * rampa)
  if (duracion - u < rampa) return largo - velocidad * (duracion - u) ** 2 / (2 * rampa)
  return velocidad * (u - rampa / 2)
}

function suave(t) {
  const u = Math.max(0, Math.min(1, t))
  return u * u * (3 - 2 * u)
}

// Plantas en el marco de entrada. Mientras el pie izquierdo sostiene la
// media vuelta, el derecho pasa por detrás y recibe el peso para la salida.
function pieEnGiro(lado, t, angulo) {
  const izquierdo = lado < 0
  const recoge = izquierdo && t > .72
  const parte = izquierdo ? (recoge ? (t - .72) / .28 : t / .28) : (t - .28) / .44
  const f = suave(parte)
  const alza = Math.sin(Math.PI * f)
  const mezclar = (a,b) => a + (b - a) * f
  const x = izquierdo ? (recoge ? mezclar(.025,.09) : mezclar(-.09,.025)) : mezclar(.09,-.09)
  const z = izquierdo ? (recoge ? mezclar(.28,-.055) : mezclar(.055,.28)) : mezclar(.055,-.055) - .12 * alza
  const yaw = izquierdo ? (Number(recoge) + f) * Math.PI / 2 : f * Math.PI
  const c = Math.cos(angulo), s = Math.sin(angulo)
  return { x: c*x - s*z, z: s*x + c*z, alza: .09*alza, giro: yaw-angulo }
}

export function caminar(a,t,relojDeTramo) {
  const velocidad = 1.08 + .07 * (a.k % 5)
  const duracion = a.largo ? Math.max(.4, a.largo / velocidad) : 0
  const tramo = duracion + 2.5
  const reloj = relojDeTramo ?? (t + a.k * 3.73 + 8) % (tramo * 2), vuelta = reloj >= tramo
  const u = reloj % tramo
  const d = distancia(u, duracion, a.largo)
  const s = vuelta ? a.largo - d : d
  const giroT = a.largo ? (u - duracion - 1.55) / .95 : -1
  const angulo = (a.viraje ?? Math.PI) * suave(giroT)
  const giro = a.giro + (a.largo && vuelta ? Math.PI : 0) + angulo
  let paso = 0, fase = 0
  if (u < duracion) {
    // Ajustar la longitud al trayecto. El primer y último medio paso juntan
    // ambos pies. El pie apoyado retrocede respecto al torso lo que este avanza.
    const maximo = .58 * (.93 + .025 * (a.k % 5))
    const cuantos = Math.ceil(a.largo / maximo)
    const largo = a.largo / cuantos
    const avance = d / largo
    const ciclo = (avance + .5) % 2
    paso = (1 - 2 * Math.abs(ciclo - 1)) * largo / maximo
    const amplitud = Math.min(1, 2 * avance, 2 * (cuantos - avance))
    fase = Math.sin(Math.PI * ciclo) * amplitud * largo / maximo
  }
  const pausa = a.largo ? Math.max(0, Math.min(1, (u - duracion) / .35, (tramo - u) / .35)) : 1
  const pies = giroT > 0 ? [-1,1].map(lado => (a.pivotar ?? pieEnGiro)(lado, giroT, angulo, a.viraje)) : null
  const peso = pies ? .046 * (pies[0].alza - pies[1].alza) / .09 : -.035 * fase
  const caderas = -.135 * paso
  const hombros = .16 * paso + Math.PI * (suave(giroT + .1) - suave(giroT))
  const mirada = Math.PI * (suave(giroT + .21) - suave(giroT))
  return { x:a.x + s * Math.sin(a.giro), z:a.z + s * Math.cos(a.giro), giro, fase, paso,
    pies, peso, caderas, hombros, mirada,
    reposo: pausa, gesto: pausa * (.5 + .44 * Math.sin(t * 2 + a.k)) }
}

// La plaza ya está en este módulo. No importar el catálogo completo de hitos
// en la vista del mapa para poder consultar los pisos de sus caminantes.
const pisosPlaza = pisosDeModelos([plazaBolivar])
const sinPisos = []

export function crearHabitantes(grupo,{coords,U,pedirCuadro,liviano,params,ampliar=coberturaEpocas(params),celdas=new Map()}) {
  let modelo, personas, carga, recuaAnterior, cerrado=false, anteriorNivel=0, refrescar=false
  const ensayo=coberturaEpocas(params)
  let mercado=false
  const sinPersonas=params.getAll('sinDetalle').includes('personas')
  function cargarPersonas(){
    if(carga) return
    const solicitud=import('./personas/instancias.js').then(({crearPaseantes})=>{
      if(cerrado || carga!==solicitud) return
      personas=crearPaseantes(grupo,U)
      refrescar=true
      if(enPantalla) pedirCuadro(2)
    }).catch(e=>{
      if(!cerrado && carga===solicitud) console.warn('Se mantienen las figuras simples',e)
    })
    carga=solicitud
  }
  const quieto=['quieto','capture','vitrina'].some(p=>params.has(p))
  const marcos=[plazaBolivar,MARCO_LA_GUAIRA].map(({x,y,eje:[a,b]})=>({
    ...coords.aMundo(x,y),angulo:Math.atan2(b,a),
  }))
  let paseo, solicitudPaseo, enPantalla=false
  const origen=marcos[0], cos=Math.cos(origen.angulo), sen=Math.sin(origen.angulo)
  const alMundo=(x,z)=>[origen.x+cos*x-sen*z,origen.z+sen*x+cos*z]
  function cargarPaseo(){
    const solicitud=import('./personas/destinos.js').then(({crearPaseo})=>{
      if(cerrado || solicitudPaseo!==solicitud) return
      paseo=crearPaseo(epoca,actores,alMundo,(Number(params.get('semillaPaseo'))|0)||1101,quieto?[]:visibles)
      for(const a of actores) if(!a.largo) a.tiempo=undefined
      refrescar=true
      if(enPantalla) pedirCuadro(2)
    }).catch(e=>{
      if(!cerrado && solicitudPaseo===solicitud) console.warn('Se mantienen las rutas simples',e)
    })
    solicitudPaseo=solicitud
  }
  const campo=new Frustum(), matriz=new Matrix4(), esfera=new Sphere()
  const visibles=[], cercanos=[]
  const alcance=liviano?54:84
  const cupoPlaza=liviano?8:22
  const malla=U?.uMallaSuelo?.value
  const celdaSuelo=malla && [malla.x,malla.y]
  let apoyos, catalogo, relieve
  const dibujado = (x,z) => sueloDibujadoEn(relieve,coords.hoja,celdaSuelo,x,z)
  const soporte = (x,z) => apoyos.alturaEn(x,z) ?? dibujado(x,z)
  let fijado=0, peatones=0
  let reloj=0, previo=0, ultima='', inicio=0, actores=[], epoca=-1
  return {
    // El guion nunca modifica el reloj de una visita interactiva.
    fijarTiempo(segundos){
      if(!quieto || !Number.isFinite(segundos) || segundos<0) throw new Error('Tiempo de captura inválido')
      fijado=segundos
    },
    actores(){
      return visibles.map(({a,pose,x,y,z,giro})=>({
        id:a.k, tipo:a.tipo, accion:pose.accion, asiento:pose.asiento, destino:a.plaza?.id, lugar:a.estacion===undefined?'calle':a.estacion?'estacion':'plaza',
        x,y,z,giro,paso:pose.paso,fase:pose.fase,gesto:pose.gesto,respirar:pose.respirar,
        peso:pose.peso, caderas:pose.caderas, hombros:pose.hombros, mirada:pose.mirada, pies:pose.pies?.map(p=>({...p})),
      }))
    },
    get peatones(){return peatones},
    actualizar(camera,e,suelo,{paso,pisos=sinPisos,t=performance.now()/1000,visible=!document.hidden,
      reducido=matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
      U?.contactos?.iniciar()
      const ojo=camera.position
      const clave=[e,Math.floor(ojo.x),Math.floor(ojo.z),Math.floor(ojo.y),visible,reducido].join('/')
      if(ultima!==clave){ultima=clave;inicio=t}
      const activo=visible&&!quieto&&!reducido&&t-inicio<16
      if(activo && enPantalla) reloj+=Math.min(.1,Math.max(0,t-previo))
      const reanudar=visible && !enPantalla
      enPantalla=visible
      previo=t
      const tiempo=quieto?fijado:reloj
      const nivel=(e===4 || ampliar) && !sinPersonas ? U?.uDetalleZona?.value??0 : 0
      const esperas=nivel && e>=3 && U?.esperas
      // El perfil cambia el dibujo. La ruta ya elegida vive hasta salir de la visita.
      if(epoca!==e || !paso){
        if(paseo) for(const a of actores) if(!a.largo) a.tiempo=undefined
        paseo?.liberar()
        paseo=solicitudPaseo=null
      }
      let n=0, cambio=false
      peatones=0
      cercanos.length=0
      if(e>0&&visible){
        if(epoca!==e || catalogo!==pisos || relieve!==suelo){
          catalogo=pisos
          relieve=suelo
          const disponibles=pisosPlaza.concat(pisos)
          apoyos=crearPisos(disponibles,{epoca:e,aMundo:coords.aMundo,suelo,dibujado})
        }
        // Mantener el reparto sencillo en Bajo. El ensayo conserva sus
        // puestos incluso en las capturas de referencia sin detalle.
        const puestos=e<3 && (ensayo || (ampliar && nivel>0))
        if(epoca!==e || mercado!==puestos){
          mercado=puestos
          actores=reparto(e,mercado?ocuparPuestos:null)
          epoca=e
        }
        campo.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        if(e===4 && nivel && paso && !solicitudPaseo) cargarPaseo()
        for(const a of paseo?.recorridos(paso,tiempo,reanudar)??actores) {
          const m=marcos[Number(a.estacion)]
          // Al levantar un hito: el desfase por semilla puede sumar hasta 60 m.
          if(U && U.uOla.value < Math.hypot(m.x,m.z)+U.uAnchoOla.value+60)continue
          // La pose depende del reloj. El suelo y la cámara pueden cambiar en reposo.
          if(a.tiempo!==tiempo){a.pose=paseo?paseo.pose(a,tiempo,caminar):caminar(a,tiempo);a.tiempo=tiempo}
          const p=a.puesto && nivel ? {...a.pose,
            mirada:.12*Math.sin(tiempo*.8+a.k),
            gesto:.32+.30*Math.sin(tiempo*1.8+Math.floor(a.k/2)+Math.PI*(a.k%2)),
          } : a.estacion && esperas ? esperas.atencion(a,a.pose,e,esperas.trenes) : a.pose
          const c=Math.cos(m.angulo),s=Math.sin(m.angulo)
          const x=m.x+c*p.x-s*p.z, z=m.z+s*p.x+c*p.z
          if(Math.hypot(ojo.x-x,ojo.z-z)>(liviano?42:84))continue
          // Los vehículos conservan la cota de su modelo. En la galería de
          // La Guaira no hay un andén dibujado que levante las suelas.
          const y=a.tipo==='persona'?soporte(x,z):suelo(x,z)+(a.estacion?.12:.37)
          esfera.center.set(x,y+1,z)
          esfera.radius=a.tipo==='persona'?1.2:2.7
          if(!campo.intersectsSphere(esfera)||ojo.distanceTo(esfera.center)>(liviano?42:84))continue
          // El mercado se enumera por filas. Al llenar el cupo liviano,
          // conservar a quien está cerca aunque su puesto venga después.
          let indice=n
          if(n===cupoPlaza){
            let mayor=(ojo.x-x)**2+(ojo.z-z)**2
            for(let i=0;i<n;i++){
              const d=(ojo.x-visibles[i].x)**2+(ojo.z-visibles[i].z)**2
              if(d>mayor){mayor=d;indice=i}
            }
            if(indice===n)continue
          }else n++
          const anterior=visibles[indice]
          if(anterior?.origenX!==undefined || anterior?.pose!==p || anterior.y!==y){
            visibles[indice]={a,pose:p,x,y,z,giro:p.giro-m.angulo}
            cambio=true
          }
          if(n===cupoPlaza && !(liviano && mercado)) break
        }
        if(esperas && paso)for(const a of esperas.viajeros(e,paso)){
          if(Math.hypot(ojo.x-a.x,ojo.z-a.z)>alcance+a.largo)continue
          if(U.uOla.value<Math.hypot(a.x,a.z)+U.uAnchoOla.value+60)continue
          if(a.tiempo!==tiempo){a.pose=caminar(a,tiempo);a.tiempo=tiempo}
          const pose=esperas.atencion(a,a.pose,e,null,esperas.tranvias)
          const {x,z,giro}=pose,y=soporte(x,z)
          esfera.center.set(x,y+1,z)
          esfera.radius=1.2
          if(!campo.intersectsSphere(esfera)||ojo.distanceTo(esfera.center)>alcance)continue
          visibles[n++]={a,pose,x,y,z,giro}
          cambio=true
        }
        // Las calles tienen su propio cupo. Los puestos del mercado no deben
        // agotarlo al mirar desde una esquina hacia la plaza.
        // A pie y en coche hay rejilla de colisiones de la época activa.
        if(paso) for(const celda of celdas.values()) {
          if(celda.epoca!==e) continue
          for(const a of celda.peatones) {
            if(Math.hypot(ojo.x-a.x,ojo.z-a.z)>alcance+a.largo)continue
            if(U && U.uOla.value < Math.hypot(a.x,a.z)+U.uAnchoOla.value+60)continue
            if(a.tiempo!==tiempo){a.pose=caminar(a,tiempo);a.tiempo=tiempo}
            const {x,z}=a.pose
            // El pie debe tocar el triángulo dibujado, que en pendientes
            // puede quedar por debajo de la altura del relieve detallado.
            const y=soporte(x,z)
            esfera.center.set(x,y+1,z)
            esfera.radius=1.2
            a.distancia=ojo.distanceTo(esfera.center)
            if(a.distancia>alcance || a.distancia<1 || !campo.intersectsSphere(esfera))continue
            a.y=y
            cercanos.push(a)
          }
        }
        cercanos.sort((a,b)=>a.distancia-b.distancia)
        for(const a of cercanos) {
          if(!pasoLibre(a,paso)) continue
          const {pose,y}=a
          if(visibles[n]?.origenX!==undefined || visibles[n]?.pose!==pose || visibles[n].y!==y){
            visibles[n]={a,pose,x:pose.x,y,z:pose.z,giro:pose.giro}
            cambio=true
          }
          n++
          if(++peatones>=(liviano?6:12)) break
        }
        if(n&&activo) pedirCuadro(1)
      }
      if(!cambio && visibles.length===n && !refrescar && !nivel && !anteriorNivel && recuaAnterior===U?.recuas) return
      visibles.length=n
      if(paseo) paseo.evitarCruces(visibles,(x,z)=>paso.libre(x,z) && (!esperas || esperas.seguro({x,z},e)),tiempo,quieto,soporte)
      const altoPx=globalThis.innerHeight??720
      if(nivel && !carga && visibles.some(v=>altoEnPantalla(v,camera,altoPx)>=umbralFigura(nivel))) cargarPersonas()
      if(!nivel && carga) {
        personas?.liberar()
        personas=null
        carga=null
      }
      anteriorNivel=nivel
      recuaAnterior=U?.recuas
      refrescar=false
      const reemplazos=personas?.actualizar(visibles,camera,altoPx,nivel,soporte,U?.contactos,e)
      modelo ??= figuras(grupo,U)
      modelo.iniciar()
      for(const {a,pose,x,y,z,giro} of visibles)
        if(!reemplazos?.has(a)) modelo.actor(a,e,x,y,z,giro,pose.paso,pose.gesto,pose.fase,pose)
      modelo.terminar()
    },
    liberar(){U?.contactos?.iniciar();cerrado=true;paseo?.liberar();paseo=solicitudPaseo=null;personas?.liberar();modelo?.liberar()},
  }
}
