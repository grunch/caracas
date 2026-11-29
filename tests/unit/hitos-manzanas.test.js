import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {paraMedir,separarRetiradas,casaEnZonas,zonasSinArboles,resumenDeRetiradas,tablaMd,ocupadasParaAmpliar,aplicarAjustes,resumenDeSolares,solaresQueActuan,sueloOcupadoParaAmpliar,zonasDeArboladoEpoca} from '../../tools/hitos-manzanas-lib.mjs'
import {integrarManzanasEpoca} from '../../tools/manzanas-1843-lib.mjs'
import {arbolesParaManzanas} from '../../tools/manzanas-arboles-lib.mjs'

const cuadro=(x,y,l=100)=>[[x,y],[x+l,y],[x+l,y+l],[x,y+l]]
const manzana=(id,x,y,extra={})=>({id,poligono:cuadro(x,y),limite:cuadro(x,y),huecos:[],areaM2:2500,casas:[{huella:cuadro(x,y,10)}],arboles:[{x:x+50,y:y+50,r:2}],reservas:[],...extra})

describe('la regla «ningún hito sobre una manzana» en el pipeline (specs/13, R13)',()=>{
 it('a medir solo viaja el contorno de cada manzana',()=>{
  // Arrange
  const m=manzana('A',0,0)
  // Act
  const [ligera]=paraMedir([m])
  // Assert
  expect(ligera).toEqual({id:'A',poligono:m.poligono,limite:m.limite,huecos:[]})
 })
 it('separa las manzanas que se retiran de las que quedan, sin tocar la entrada',()=>{
  const ms=[manzana('A',0,0),manzana('B',200,0),manzana('C',400,0)],antes=structuredClone(ms)
  const decisiones=[{id:'A',retirar:false,ocupacion:0,hitos:[]},
   {id:'B',retirar:true,ocupacion:.82,motivo:'ocupa la mayor parte',hitos:[{hito:'hospital-vargas',clase:'grande'}]},
   {id:'C',retirar:false,ocupacion:.2,hitos:[{hito:'catedral',clase:'chico'}]}]
  const {quedan,retiradas}=separarRetiradas(ms,decisiones,5)
  expect(ms).toEqual(antes)
  expect(quedan).toEqual([ms[0],ms[2]])
  expect(retiradas).toEqual([{id:'B',poligono:ms[1].poligono,limite:ms[1].limite,huecos:[],areaM2:2500,epoca:5,
   ocupacion:.82,motivo:'ocupa la mayor parte',hitos:['hospital-vargas'],manzana:(({casas,...m})=>m)(ms[1])}])
 })
 it('una decisión que no corresponde a la manzana es un error, no un descarte callado',()=>{
  expect(()=>separarRetiradas([manzana('A',0,0)],[{id:'Z',retirar:true,hitos:[]}],5)).toThrow(/A/)
  expect(()=>separarRetiradas([manzana('A',0,0)],[],5)).toThrow(/decisiones/)
 })
 it('una casa está en una zona retirada si la mayor parte de ella cae dentro, aunque comparta el borde',()=>{
  const zonas=[{limite:cuadro(0,0),huecos:[cuadro(40,40,20)]},{poligono:cuadro(500,500)}]
  expect(casaEnZonas(cuadro(0,0,30),zonas)).toBe(true) // esquina de la manzana: dos lados sobre el límite
  expect(casaEnZonas(cuadro(90,0,30),zonas)).toBe(false) // solo un tercio adentro
  expect(casaEnZonas(cuadro(42,42,10),zonas)).toBe(false) // en el hueco
  expect(casaEnZonas(cuadro(520,520,10),zonas)).toBe(true) // sin límite vale el cuadro del plan
  expect(casaEnZonas(cuadro(300,300,10),zonas)).toBe(false)
  expect(casaEnZonas(cuadro(0,0,30),[])).toBe(false)
 })
 it('las casas heredadas de una manzana retirada no pasan a la época; las demás sí',()=>{
  // Arrange: dos casas generadas en 1889 (época 3) que terminan en 1911; el hito nace en 1911 sobre la primera
  const d={vertices:[...cuadro(0,0,20).flat(),...cuadro(300,0,20).flat()],techos:[[0,4,1,0,1],[4,4,1,0,2]],vida:[[3,4],[3,4]],
   historia:[Array(6).fill(16),Array(6).fill(16)],paletas:[5,5],vuelos:[0,0],marcos:[],alas:[]}
  const antes=structuredClone(d)
  // Act
  const {ciudad,informe}=integrarManzanasEpoca(d,[],4,{retiradas:[{limite:cuadro(0,0),huecos:[]}]})
  // Assert
  expect(d).toEqual(antes)
  expect(ciudad.vida).toEqual([[3,4],[3,5]])
  expect(informe.casasHeredadas).toBe(1)
  expect(informe.casasRetiradasPorHito).toBe(1)
 })
 it('sin manzanas retiradas hereda como siempre',()=>{
  const d={vertices:cuadro(0,0,20).flat(),techos:[[0,4,1,0,1]],vida:[[3,4]],historia:[Array(6).fill(16)],paletas:[5],vuelos:[0],marcos:[],alas:[]}
  const {ciudad,informe}=integrarManzanasEpoca(d,[],4)
  expect(ciudad.vida).toEqual([[3,5]])
  expect(informe.casasRetiradasPorHito).toBe(0)
 })
 it('la zona de una manzana retirada queda sin árboles en esa época y los conserva en las demás',()=>{
  const viejo={x:50,y:50,r:2,nace:3,muere:0},afuera={x:900,y:900,r:2,nace:3,muere:0}
  const zonas=zonasSinArboles([{id:'B',limite:cuadro(0,0),huecos:[]}])
  const r=arbolesParaManzanas([viejo,afuera],[],zonas,{epoca:5})
  const vivosEn=e=>r.filter(a=>a.nace<=e&&(!a.muere||e<a.muere)).map(a=>[a.x,a.y])
  expect(zonas).toEqual([{id:'B',limite:cuadro(0,0),huecos:[],arboles:[]}])
  expect(vivosEn(5)).toEqual([[900,900]])
  expect(vivosEn(4)).toEqual([[50,50],[900,900]])
  expect(vivosEn(6).sort()).toEqual([[50,50],[900,900]])
 })
 it('el resumen dice qué manzanas se retiraron y por qué hito',()=>{
  const retiradas=[{id:'B',hitos:['hospital-vargas'],ocupacion:.82,areaM2:1169,motivo:'ocupa la mayor parte'},
   {id:'D',hitos:['silencio-bloque-6','silencio-bloque-7'],ocupacion:.77,areaM2:2164,motivo:'ocupa la mayor parte'}]
  expect(resumenDeRetiradas(retiradas)).toEqual({'hospital-vargas':['B'],'silencio-bloque-6':['D'],'silencio-bloque-7':['D']})
  expect(resumenDeRetiradas([])).toEqual({})
 })
 it('la tabla en Markdown lleva una fila por cruce, ordenada por época, hito y manzana',()=>{
  const fila=(extra)=>({epoca:5,año:1936,hito:'hospital-vargas',manzana:'M5-1088-A0',areaManzanaM2:15006.4,areaHuellaM2:9092,areaRecintoM2:27000,
   manzanaBajoHuella:.12,manzanaBajoRecinto:.354,huellaEnManzana:.2,recintoEnManzana:.2,manzanasDelHito:13,clase:'grande',ocupacionManzana:.354,decision:'retirar',...extra})
  const md=tablaMd([fila({}),fila({epoca:1,año:1772,hito:'catedral',manzana:'U1772-0094',clase:'chico',decision:'conservar'})])
  const lineas=md.split('\n')
  expect(lineas[0]).toMatch(/^\| Época \| Hito \| Manzana \|/)
  expect(lineas[2]).toMatch(/^\| 1772 \| catedral \| U1772-0094 \|/)
  expect(lineas[3]).toBe('| 1936 | hospital-vargas | M5-1088-A0 | 15.006 | 9.092 | 27.000 | 12 % | 35 % | 20 % | 20 % | 35 % | grande | **retirar** |')
 })
})

describe('el suelo de una manzana retirada no vuelve a edificarse mientras el hito siga en pie',()=>{
 it('para ampliar la ciudad cuentan como ocupadas las que quedan, las que se retiran ahora y las retiradas antes',()=>{
  // Arrange: el Nuevo Circo retiró su manzana en 1936; el plano de 1946 dibuja casas en toda la cuadra
  const heredadas={quedan:[manzana('A',0,0)],retiradas:[{id:'B',poligono:cuadro(200,0),limite:cuadro(200,0),huecos:[],areaM2:2500,epoca:6,ocupacion:.6,motivo:'ocupa la mayor parte',hitos:['nuevo-circo']}]}
  const previas=[{id:'C',poligono:cuadro(400,0),huecos:[],areaM2:2500,epoca:6,ocupacion:.9,motivo:'ocupa la mayor parte',hitos:['capitolio']}]
  // Act
  const ocupadas=ocupadasParaAmpliar(heredadas,previas)
  // Assert: solo contornos, en ese orden
  expect(ocupadas).toEqual([{id:'A',poligono:cuadro(0,0),limite:cuadro(0,0),huecos:[]},{id:'B',poligono:cuadro(200,0),limite:cuadro(200,0),huecos:[]},{id:'C',poligono:cuadro(400,0),huecos:[]}])
 })
})

describe('una época en que todo lo heredado se retira',()=>{
 const datos=()=>({vertices:cuadro(0,0,20).flat(),techos:[[0,4,1,0,1]],vida:[[3,4]],historia:[Array(6).fill(16)],paletas:[5],vuelos:[0],marcos:[],alas:[]})
 it('no es un error si la única casa heredada cae en una manzana retirada',()=>{
  const {ciudad,informe}=integrarManzanasEpoca(datos(),[],4,{retiradas:[{limite:cuadro(0,0),huecos:[]}]})
  expect(ciudad.vida).toEqual([[3,4]])
  expect([informe.casasHeredadas,informe.casasRetiradasPorHito]).toEqual([0,1])
 })
 it('sigue siendo un error si no hay nada generado en la época anterior',()=>{
  const d={...datos(),vida:[[0,0]],paletas:[0]}
  expect(()=>integrarManzanasEpoca(d,[],4,{retiradas:[{limite:cuadro(0,0),huecos:[]}]})).toThrow(/Faltan las manzanas/)
 })
})

describe('los umbrales de la regla, en un solo lugar',()=>{
 it('la tabla escribe el mismo «mayor que la manzana» que usa la medición (tools/geo/hitos_manzanas.py)',()=>{
  const leer=ruta=>readFileSync(new URL(`../../${ruta}`,import.meta.url),'utf8')
  const enPython=Number(leer('tools/geo/hitos_manzanas.py').match(/^MAYOR = ([\d.]+)$/m)[1])
  const enTabla=JSON.parse(leer('tools/hitos-manzanas-tabla.mjs').match(/"umbrales":(\{[^}]*\})/)[1])
  const enDatos=JSON.parse(leer('docs/manzanas-hitos.json')).umbrales
  expect(enPython).toBe(1.25)
  expect(enTabla.mayor).toBe(enPython)
  expect(enDatos).toEqual(enTabla)
 })
})

describe('el solar de un hito es de una sola manzana (specs/13, R13; #245)',()=>{
 const ajuste=(extra={})=>({manzanas:[],recortes:[],solares:[],ocupados:[],...extra})
 it('sin ajustes devuelve las mismas manzanas y ninguna zona',()=>{
  const ms=[manzana('A',0,0)]
  const r=aplicarAjustes(ms,ajuste())
  expect(r.manzanas).toEqual(ms)
  expect(r.zonas).toEqual([])
  expect(r.ocupados).toEqual([])
 })
 it('reemplaza el contorno de la manzana ajustada sin tocar sus casas ni su orden, y suma las partes sueltas detrás de ella',()=>{
  // Arrange: B pierde la franja bajo el recinto y queda partida en dos
  const ms=[manzana('A',0,0),manzana('B',200,0),manzana('C',400,0)],antes=structuredClone(ms)
  const b={...ms[1],limite:cuadro(240,0,60),huecos:[],areaM2:900,poligono:cuadro(240,0,60)}
  const parte={...b,id:'B-R1',recortadaDe:'B',limite:cuadro(200,0,20),poligono:cuadro(200,0,20),areaM2:100}
  const a=ajuste({manzanas:[b,parte],recortes:[{manzana:'B',hito:'convento',poligono:cuadro(220,0,20),areaM2:100}],
   solares:[{hito:'convento',manzana:'A',sumadoM2:0,recortadas:['B']}]})
  // Act
  const r=aplicarAjustes(ms,a)
  // Assert
  expect(ms).toEqual(antes)
  expect(r.manzanas.map(m=>m.id)).toEqual(['A','B','B-R1','C'])
  expect(r.manzanas[1]).toEqual({...ms[1],limite:cuadro(240,0,60),huecos:[],areaM2:900,poligono:cuadro(240,0,60)})
  expect(r.manzanas[1].casas).toEqual(ms[1].casas)
  expect(r.manzanas[2].casas).toEqual(ms[1].casas) // la parte hereda las casas: las que caen en ella se conservan, el recorte hace el resto
  expect(r.zonas).toEqual([{id:'B',hito:'convento',poligono:cuadro(220,0,20),huecos:[]}])
 })
 it('los árboles de la franja recortada no siguen en la manzana; los de la parte suelta pasan a ella',()=>{
  const m={...manzana('B',200,0),arboles:[{x:210,y:10,r:2},{x:235,y:25,r:2},{x:280,y:25,r:2}]}
  const b={...m,limite:cuadro(250,0,50),huecos:[],areaM2:625,poligono:cuadro(250,0,50)}
  const parte={...b,id:'B-R1',recortadaDe:'B',limite:cuadro(200,0,20),poligono:cuadro(200,0,20),areaM2:100}
  const r=aplicarAjustes([m],ajuste({manzanas:[b,parte],recortes:[{manzana:'B',hito:'x',poligono:cuadro(220,0,30),areaM2:375}]}))
  expect(r.manzanas.map(z=>z.arboles.map(a=>a.x))).toEqual([[280],[210]])
 })
 it('una manzana que el recorte se lleva entera sale de la lista y queda como zona',()=>{
  const ms=[manzana('A',0,0),manzana('B',200,0)]
  const a=ajuste({manzanas:[{...ms[1],limite:[],huecos:[],areaM2:0,retiradaPorRecorte:true}],recortes:[{manzana:'B',hito:'x',poligono:cuadro(200,0),areaM2:2500}]})
  const r=aplicarAjustes(ms,a)
  expect(r.manzanas.map(m=>m.id)).toEqual(['A'])
  expect(r.zonas).toEqual([{id:'B',hito:'x',poligono:cuadro(200,0),huecos:[]}])
 })
 it('los recintos sin dueña son suelo ocupado para ampliar la ciudad',()=>{
  const r=aplicarAjustes([manzana('A',0,0)],ajuste({solares:[{hito:'cuartel',manzana:null,sumadoM2:0,recortadas:[]}],ocupados:[cuadro(300,0)]}))
  expect(r.ocupados).toEqual([{id:'solar:cuartel',poligono:cuadro(300,0),huecos:[]}])
 })
 it('un ajuste de una manzana que no está es un error',()=>{
  expect(()=>aplicarAjustes([manzana('A',0,0)],ajuste({manzanas:[manzana('Z',0,0)]}))).toThrow(/Z/)
 })
 it('el resumen dice qué solar se sumó a qué manzana y qué franjas se recortaron',()=>{
  const solares=[{hito:'casa-natal',manzana:'V1',sumadoM2:120.4,recortadas:[]},{hito:'san-carlos',manzana:null,sumadoM2:0,recortadas:['U1843-0051-A0']},
   {hito:'hospital-vargas',manzana:null,sumadoM2:0,recortadas:[]}] // lejos de toda manzana: no actúa
  expect(solaresQueActuan(solares).map(s=>s.hito)).toEqual(['casa-natal','san-carlos'])
  expect(resumenDeSolares(solares)).toEqual({'casa-natal':{manzana:'V1',sumadoM2:120,recortadas:[]},'san-carlos':{manzana:null,sumadoM2:0,recortadas:['U1843-0051-A0']}})
 })
})

describe('revisión de #404: lo que rodea al ajuste del solar',()=>{
 const ajuste=(extra={})=>({manzanas:[],recortes:[],devueltos:[],solares:[],ocupados:[],...extra})
 it('los recintos sin dueña NO cuentan como suelo ocupado al ampliar la ciudad: las manzanas nuevas se miden enteras con R13',()=>{
  // Arrange: el Hospital Vargas no tiene dueña en 1936; si su recinto recortara lo que el plano levanta, R13 dejaría de retirar las manzanas de los pabellones
  const heredadas={quedan:[manzana('A',0,0)],retiradas:[]}
  const a=ajuste({solares:[{hito:'hospital-vargas',manzana:null,sumadoM2:0,recortadas:[]}],ocupados:[cuadro(300,0)]})
  // Act
  const ocupadas=sueloOcupadoParaAmpliar(heredadas,[],[],a)
  // Assert
  expect(ocupadas).toEqual(ocupadasParaAmpliar(heredadas))
  expect(ocupadas.some(z=>z.id.startsWith('solar:'))).toBe(false)
 })
 it('las zonas de arbolado de una época conservan el contorno de la referencia (no el límite retirado 1 m) y suman las franjas vacías, las partes nuevas y las manzanas que crecieron',()=>{
  // Arrange: la referencia tiene a B con su contorno entero; la heredada B tiene el límite retirado y sus árboles; C creció; D es una parte nueva
  const base=[{id:'B',poligono:cuadro(0,0),limite:cuadro(0,0),huecos:[]},{id:'C',poligono:cuadro(200,0),limite:cuadro(200,0),huecos:[]}]
  const completas=[{id:'B',limite:cuadro(2,2,96),huecos:[],arboles:[{x:50,y:50,r:2}]},{id:'C',limite:cuadro(200,0,120),huecos:[],arboles:[]},{id:'B-R1',recortadaDe:'B',limite:cuadro(400,0,20),huecos:[],arboles:[{x:410,y:10,r:1}]}]
  const zonas=[{id:'B',hito:'x',poligono:cuadro(80,0,20),huecos:[]}]
  const solares=[{hito:'y',manzana:'C',sumadoM2:1000,recortadas:[]}]
  // Act
  const z=zonasDeArboladoEpoca(base,completas,zonas,solares)
  // Assert: B con el contorno de la referencia y sus árboles; C de la referencia (vacía) y C crecida (vacía); la parte y la franja, también
  expect(z.map(q=>[q.id,q.limite??q.poligono,q.arboles.length])).toEqual([
   ['B',cuadro(0,0),1],['C',cuadro(200,0),0],['B-R1',cuadro(400,0,20),1],['B',cuadro(80,0,20),0],['C',cuadro(200,0,120),0]])
 })
 it('las franjas que vuelven quedan registradas como devueltas, y la manzana recupera el contorno que trae el ajuste',()=>{
  const ms=[manzana('B',200,0)]
  const b={...ms[0],limite:cuadro(190,0,110),huecos:[],areaM2:3025,poligono:cuadro(190,0,110)}
  const r=aplicarAjustes(ms,ajuste({manzanas:[b],devueltos:[{manzana:'B',hito:'circo',poligono:cuadro(190,0,10),areaM2:25,epoca:4}]}))
  expect(r.manzanas[0].limite).toEqual(cuadro(190,0,110))
  expect(r.devueltos).toEqual([{manzana:'B',hito:'circo',poligono:cuadro(190,0,10),areaM2:25,epoca:4}])
 })
})
