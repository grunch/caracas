import { instalarRecorteSuelo } from './recorte-suelo.js'
import { configurarSol, usarLuzFisica } from './sol.js'
import { atlasDeVisita } from './atlas-visita.js'
import { armonizar } from './extension.js'
import { instalarAgua } from './riberas.js'
import { instalarLuz, gradacion, gradacionFisica } from './iluminacion.js'
import { ampliarBosque, paisaje } from './vegetacion.js'
import { instalarPavimentos } from './pavimentos.js'
import { despliegueLocal, coberturaEpocas } from './despliegue.js'
import { elegirGraficos } from '../graficos.js'

// Los dos módulos son opcionales. Una descarga fallida no impide dibujar el mapa.
export async function cargarCapas({ equipo, gpu, renderer, sol, minimo, cielo, conTorre, conLaboratorio, coords, ciudad, liviano, pedirCuadro, obtenerArboles }) {
  const { params, porSoftware } = equipo
  if (!porSoftware) instalarRecorteSuelo(ciudad.suelo, ciudad.U)
  const despliegue = despliegueLocal(equipo, navigator.userAgentData, gpu)
  const ampliar = coberturaEpocas(params, despliegue.validado)
  const graficos = elegirGraficos(params, minimo)
  const luz = usarLuzFisica(params, minimo) ? configurarSol(ciudad.U, sol) : null
  const conAcabados = !minimo && !conLaboratorio && (conTorre || graficos.modo === 'experimental')
  const general = conAcabados && !conTorre && graficos.detalleColonial && !params.has('verbalcones')
  const atlas = conAcabados && !conTorre ? atlasDeVisita(liviano || porSoftware, pedirCuadro, luz) : null
  const ensayo=luz && ampliar && !porSoftware && params.get('realismo')==='1'
  if(ensayo && !params.getAll('sinDetalle').includes('rebote')){
    const m=await import('./rebote-mercado.js').catch(()=>null)
    if(m)ciudad.U.rebote=m.crearRebote(coords,pedirCuadro,undefined,!params.has('sinToldosRebote'))
  }
  const valle=ensayo
    && !params.getAll('sinDetalle').includes('atmosfera')
    ? await import('./cielo-valle.js').catch(()=>null) : null
  if(valle)ciudad.U.uPaseo={value:0}
  if (luz) await import('./entorno-fisico.js').then(m => m.iluminar(renderer, ciudad, luz, atlas, params, ampliar, valle))
    .catch(error => console.warn('Sin entorno prefiltrado', error))
  const opciones = { params, ampliar, coords, U: ciudad.U, liviano: liviano || porSoftware, pedirCuadro }
  const [perfil, piloto, torre, arquitectura] = await Promise.all([
    graficos,
    graficos.detalleColonial ? import('../detalle-colonial.js')
      .then(m => m.crearDetalleColonial(opciones))
      .catch(error => { console.warn('Sin balcones coloniales', error); return null }) : null,
    conAcabados ? import('./torre-piloto.js')
      .then(m => m.crearPiloto({ coords, ciudad, liviano, pedirCuadro, modo: graficos.modo,
        general: !conTorre, obtenerArboles }))
      .catch(error => { console.warn('Sin acabados de La Torre', error); return null }) : null,
    general ? import('./arquitectura.js').catch(error => { console.warn('Sin detalle cercano',error); return null }) : null,
  ])
  const entorno = conAcabados && !conTorre ? instalarPavimentos(ciudad) : null
  if(entorno) {
    entorno.luz = luz
    paisaje(ciudad.material)
    entorno.atlas = atlas
    entorno.bosque = m => ampliarBosque(m, opciones.liviano, entorno.atlas.bosque)
    instalarLuz(ciudad,cielo)
    if(valle && cielo)valle.instalarValle(cielo,ciudad.U)
    entorno.gradacion = valle ? fuente=>valle.aireDelValle(gradacionFisica(fuente)) : luz ? gradacionFisica : gradacion
    instalarAgua(ciudad,entorno,params,pedirCuadro)
    const aplicar = entorno.hitos
    entorno.hitos = m => { aplicar(m); armonizar(m); entorno.atlas.hitos(m) }
  }
  if (!arquitectura || !piloto) return [perfil,piloto,torre,entorno,despliegue]
  const detalle = arquitectura.ampliarDetalle(piloto, opciones)
  torre?.usarDetalleGeneral()
  return [perfil,detalle,torre,entorno,despliegue]
}
