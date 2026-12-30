import { crearPalacioArzobispal, ENVOLVENTE, CUBIERTAS, AMPLIACION } from './palacio-arzobispal-modelo.js'
import { MAT } from './lienzo.js'

const COMPONENTES = ['todo', 'comun', 'epoca', 'ampliacion']

/** Las mallas del modelo que entran en un componente: 'epoca' (fachadas, muros con su color y cubiertas, que
 * cambian entre la envolvente colonial y la de 1876–1877), 'ampliacion' (el tramo sin vanos del oeste, desde 1911),
 * 'comun' (el patio, igual en todas las fechas) o 'todo'. Sin los grupos con nombre, lo común se tragaría la
 * envolvente y quedaría duplicada entre épocas. */
export function piezasDelArzobispal(edificio, componente = 'todo') {
  if (!COMPONENTES.includes(componente)) throw new RangeError(`componente desconocido del Palacio Arzobispal: ${componente}`)
  const grupos = [ENVOLVENTE, CUBIERTAS].map(nombre => {
    const grupo = edificio.getObjectByName(nombre)
    if (!grupo) throw new Error(`palacio arzobispal: el modelo no tiene el grupo «${nombre}»`)
    return grupo
  })
  const ampliacion = edificio.getObjectByName(AMPLIACION)
  const cuelgaDe = (objeto, padres) => {
    for (let padre = objeto; padre; padre = padre.parent) if (padres.includes(padre)) return true
    return false
  }
  const componenteDe = (objeto) => cuelgaDe(objeto, [ampliacion]) ? 'ampliacion' : cuelgaDe(objeto, grupos) ? 'epoca' : 'comun'
  const piezas = []
  edificio.traverse(objeto => {
    if (objeto.isMesh && (componente === 'todo' || componente === componenteDe(objeto))) piezas.push(objeto)
  })
  return piezas
}

/** Lleva el estudio del Palacio Arzobispal al lienzo común de hitos.
 * Frente +Z del estudio → −b (norte, la plaza); −X (la fachada lateral) → +a (este, la calle de Gradillas a
 * Sociedad). El origen es el centro del cuerpo de seis balcones. Vida, tinta, relieve y sombras los aporta el lienzo.
 */
export function palacioArzobispal(p, { anio, componente = 'todo' }) {
  const { edificio } = crearPalacioArzobispal({ anio, nivelDetalle: 'ciudad' })
  const q = p.en(0, 0, 0, Math.PI)
  const geometrias = new Set(), materiales = new Set()
  edificio.traverse(o => { if (o.isMesh) { geometrias.add(o.geometry); materiales.add(o.material) } })
  edificio.updateMatrixWorld(true)
  try {
    for (const objeto of piezasDelArzobispal(edificio, componente)) {
      q.geo(objeto.geometry.clone().applyMatrix4(objeto.matrixWorld), {
        color: objeto.material.color.toArray(), // Three.js guarda el color en lineal
        mat: objeto.userData.mat === 'teja' ? MAT.TEJA : MAT.LISO,
      })
    }
  } finally {
    geometrias.forEach(g => g.dispose())
    materiales.forEach(m => m.dispose())
  }
}
