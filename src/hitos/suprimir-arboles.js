import {puntoEnPoligono,vidaSinHito} from './suprimir.js'
import {poligonosConVida} from './datos/fases-geometricas.js'
import {desempacarVida,empacarVida,tramosDeVida} from '../vida.js'

/** Reservas explícitas de edificios cerrados. Conserva los árboles de las épocas anteriores,
 * las posiciones/semillas y los datos del paquete; no aplica esta regla a jardines de otros hitos.
 *
 * La reserva de un hito que **muere** se queda solo las épocas en que el hito está en pie: el árbol que lo
 * sobrevive vuelve después, en otra instancia con la vida del tramo que le queda (el hueco de src/vida.js). Sin
 * eso, los árboles de monte de las riberas del Guaire morían bajo las reservas de cauce de puentes que ya no
 * estaban y no volvían nunca (#448). */
export function suprimirArbolesDeHitos(datos,hitos){
  const zonas=hitos.flatMap(h=>poligonosConVida(h,'sinArboles').map(({poligono,desde,hasta})=>({poligono,desde,hasta,
    x0:Math.min(...poligono.map(p=>p[0])),x1:Math.max(...poligono.map(p=>p[0])),
    y0:Math.min(...poligono.map(p=>p[1])),y1:Math.max(...poligono.map(p=>p[1]))})))
  if(!zonas.length)return datos
  const nace=Uint16Array.from(datos.nace),muere=Uint16Array.from(datos.muere)
  const vuelven=[] // los tramos de más de un árbol partido: { de: el árbol que lo da, nace, muere }
  for(let i=0;i<datos.n;i++){
    let vida=empacarVida({nace:nace[i],muere:muere[i]})
    for(const z of zonas){
      const x=datos.x[i],y=datos.y[i]
      if(x<z.x0||x>z.x1||y<z.y0||y>z.y1||!puntoEnPoligono([x,y],z.poligono))continue
      vida=vidaSinHito(vida,z.desde,z.hasta)
    }
    const {nace:n,muere:m,hueco}=desempacarVida(vida)
    const tramos=tramosDeVida(n,m,hueco)
    nace[i]=tramos[0].nace;muere[i]=tramos[0].muere
    for(const tramo of tramos.slice(1))vuelven.push({de:i,...tramo})
  }
  if(!vuelven.length)return {...datos,nace,muere}
  // Un árbol por tramo: el mismo lugar, el mismo radio y la misma especie, y la semilla sale de x e y
  // (src/arboles.js), así que es el mismo árbol, dibujado solo en las épocas de su tramo.
  const total=datos.n+vuelven.length
  const estirar=(origen,Tipo,deTramo=null)=>{
    const a=new Tipo(total)
    if(origen)a.set(origen)
    vuelven.forEach((t,k)=>{a[datos.n+k]=deTramo?deTramo(t):origen?origen[t.de]:0})
    return a
  }
  return {...datos,n:total,
    x:estirar(datos.x,Uint16Array),y:estirar(datos.y,Uint16Array),radio:estirar(datos.radio,Float32Array),
    silvestre:estirar(datos.silvestre,Uint8Array),
    nace:estirar(nace,Uint16Array,t=>t.nace),muere:estirar(muere,Uint16Array,t=>t.muere)}
}
