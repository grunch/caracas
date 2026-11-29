const marco={x:7100,y:12500,eje:[1,0]}
const pixel=([x,z])=>[marco.x+2*x,marco.y+2*z]

// El recinto dibujado en DCN1936, digitalización aproximada; no es deslinde catastral. Los vértices van en el marco
// local del hito (media unidad por píxel del mosaico); `pixel` los lleva a píxeles. El de 1946 se arma con estos
// mismos vértices, así que la lista vive una sola vez: corregir uno corrige los dos.
const SUR_1936=[[-381,-116],[-339,-155],[-282,-185],[-211,-205],[-119,-211],[0,-202],[94,-191],[160,-178],[238,-160],[310,-135],[360,-103],[387,-62],[389,-12],[374,40],[386,90],[409,131],[365,168],[306,198],[243,216],[165,214],[113,194],[48,171],[-20,155],[-89,148],[-159,140],[-229,130],[-296,118],[-355,101],[-404,78],[-433,63],[-424,11],[-410,-37],[-398,-79]]
export const CONTORNO_SUR_1936=SUR_1936.map(pixel)

// El recinto de 1946: el de 1936 más los campos con cruces que el plano DCN de fotografías de 1946 dibuja al
// norte y al noreste. La franja ocupa px 6678–7820 en x y 11640–12294 en y del mosaico: la punta norte está en
// y ≈ 11640 y el pie de la franja del noreste baja hasta y ≈ 12294, donde vuelve a entrar en el recinto de 1936.
// Leído a ojo sobre el plano calzado (calce RMS 2,07 m; recortes con rejilla de 50 px), envolvente a ±10 m en los
// bordes dibujados; no es deslinde catastral. En el extremo oeste el contorno sale del vértice de 1936 (px 6678) y
// el campo con cruces empieza en px 6830, así que la franja toma una cuña de 692 m² (1,06 % de ella) de hasta 15 m
// de ancho sobre esa ladera: queda anotado en `verificar` y medido en docs/cementerio-sur-integracion.md.
// Los caminos a trazos de esos campos no se dibujan: el plano no dice si estaban hechos.
const NORTE_1946=[[-135,-225],[-100,-245],[-75,-255],[-30,-255],[75,-307.5],[175,-317.5],[187.5,-360],[210,-390],[237.5,-425],[252.5,-430],[275,-390],[350,-270],[355,-220],[356,-150]]
// Del vértice 3 de 1936 (el borde noroeste) sale el contorno nuevo y vuelve a entrar en el 10 (el noreste).
const NO_1936=3,NE_1936=10
export const CONTORNO_SUR_1946=[...SUR_1936.slice(0,NO_1936+1),...NORTE_1946,...SUR_1936.slice(NE_1936)].map(pixel)
// Solo los campos nuevos (la franja entre el borde norte de 1936 y el de 1946): es lo único que se dibuja de más en 1946.
export const CAMPOS_NORTE_1946=[...NORTE_1946,...SUR_1936.slice(NO_1936,NE_1936+1).reverse()].map(pixel)

// Núcleo esquemático para 1889/1911: cuatro cuarteles y dos avenidas de 4 m.
// El texto no fija sus ejes; se cruzan para sugerir cuatro cuarteles, sin atribuir el calce a esos planos.
export const CONTORNO_SUR_INICIAL=[[-108,-74],[-82,-89],[-30,-92],[26,-88],[80,-79],[107,-61],[109,-20],[106,24],[96,61],[65,82],[13,91],[-40,87],[-83,79],[-106,52],[-110,12]].map(pixel)

export const AVENIDAS_SUR_INICIALES=[[[-108,0],[109,0]],[[0,-92],[0,91]]].map(tramo=>tramo.map(pixel))

export const CALLES_SUR_1936=[
 [[194,550],[812,482]],
 ...[[322,367,338,614],[422,352,430,635],[523,360,538,650],[625,372,649,675],[728,397,751,665]].map(([x0,y0,x1,y1])=>[[x0,y0],[x1,y1]]),
 ...[[423,290,788],[474,235,817],[525,206,815],[582,193,817],[628,271,800]].map(([y,x0,x1])=>[[x0,y],[x1,y-8]]),
].map(tramo=>tramo.map(([x,y])=>pixel([1.25*x-650,1.25*y-650])))

// Las tres fases con su vida [nace, muere): el esquema de 1889, el recinto del plano de 1936 y el de 1946 con los
// campos del norte. La reserva, el suelo propio y las colisiones salen todas de esta tabla.
const fases=Object.freeze([[3,5,CONTORNO_SUR_INICIAL],[5,6,CONTORNO_SUR_1936],[6,0,CONTORNO_SUR_1946]])
export const cementerioSur=Object.freeze({
 id:'cementerio-sur',nombre:'Cementerio General del Sur',...marco,nace:3,muere:0,
 planta:[],suprime:[],sinArboles:[],
 plantaPorEpoca:fases.map(([nace,muere,poligono])=>({nace,muere,poligonos:[poligono]})),
 suprimePorEpoca:fases.map(([nace,muere,poligono])=>({nace,muere,poligono})),
 sinArbolesPorEpoca:fases.map(([nace,muere,poligono])=>({nace,muere,poligono})),
 sueloPropioPorEpoca:fases.map(([nace,muere,poligono])=>({nace,muere,poligono})),
 solarCompleto:true,
 poligonoConcavo:true,
 fuente:'DCN 1936 (https://archive.org/details/WCWdb_18053); plano DCN de fotografías de 1946, campos del norte (https://archive.org/details/WCWdb_18051); Rodríguez 2011: https://servicio.bc.uc.edu.ve/postgrado/manongo36/art07.pdf',
 verificar:[
  'Los caminos a trazos de los campos de 1946: si estaban hechos o proyectados',
  'El contorno de 1946 es una envolvente leída a ojo, a ±10 m de los bordes dibujados',
  'El extremo oeste de la franja de 1946: toma una cuña de 692 m² de hasta 15 m sobre la ladera, entre el vértice de 1936 y el inicio del campo con cruces',
 ],
 // el recinto de 1936 sigue en pie en 1946; la tercera parte dibuja solo los campos del norte
 partes:[{tipo:'cementerio-sur',fase:'inicial',nace:3,muere:5},{tipo:'cementerio-sur',fase:'ampliado',nace:5,muere:0},{tipo:'cementerio-sur',fase:'norte-1946',nace:6,muere:0}],
})
