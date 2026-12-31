import { BufferAttribute, BufferGeometry } from 'three'

// Metros. Origen entre las suelas, mirada hacia +Z. Coordenadas de reposo
// compartidas para que dos prendas puedan usar el mismo ciclo y el mismo reloj.
export const HUESOS = ['pelvis','pecho','cabeza','musloI','canillaI','pieI','brazoI','antebrazoI',
  'musloD','canillaD','pieD','brazoD','antebrazoD']
export const ZONA = Object.freeze({ piel:0, pelo:1, saco:2, pantalon:3, zapato:4, camisa:5,
  cinta:6, sombrero:7, boca:8, ojo:9, boton:10, suela:11 })
const {piel,pelo,saco,pantalon,zapato,camisa,cinta,sombrero,boca,ojo,boton,suela}=ZONA

export function silueta(falda, alto, {tocado='ala',corta=false}={}) {
  const vertices=[], hueso=[], peso=[], zona=[], indice=[]
  // Secciones horizontales soldadas incluso al cerrar la vuelta. Cada anillo
  // guarda altura, semiejes, desplazamiento en Z y X, y mezcla del segundo hueso.
  function forma(material, a, b, filas, lados=alto?14:8, pliegue=0) {
    const inicio=vertices.length/3
    function punto(x,y,z,w) {
      vertices.push(x,y,z)
      // El bajo sigue ambas pantorrillas, también al doblar la rodilla.
      // El cinturón pertenece a la pelvis y se oculta debajo del saco.
      if(a===3 && b===8 && y<=.45) hueso.push(4,9)
      else if(a===3 && b===8 && y>=.76) hueso.push(0,0)
      else hueso.push(a,b)
      peso.push(1-w,w)
      zona.push(material)
    }
    for(const [y,rx,rz,z=0,x=0,w=0] of filas) {
      for(let j=0;j<lados;j++) {
        const t=2*Math.PI*j/lados
        const r=1+pliegue*Math.sin(5*t+2*y)
        punto(x+rx*r*Math.sin(t),y,z+rz*r*Math.cos(t),w)
      }
    }
    for(let k=0;k<filas.length-1;k++) for(let j=0;j<lados;j++) {
      const p=inicio+k*lados+j, q=inicio+k*lados+(j+1)%lados
      indice.push(p,q,p+lados,q,q+lados,p+lados)
    }
    for(const arriba of [false,true]) {
      const [y,,,z=0,x=0,w=0]=filas[ arriba ? filas.length-1 : 0 ]
      const centro=vertices.length/3, base=arriba?centro-lados-1:inicio
      punto(x,y,z,w)
      for(let j=0;j<lados;j++){
        const p=base+j,q=base+(j+1)%lados
        indice.push(centro,arriba?p:q,arriba?q:p)
      }
    }
  }
  function ovalo(m,h,x,y,z,rx,ry,rz) {
    forma(m,h,h,[[-1,.23],[-.58,.85],[0,1],[.58,.85],[1,.23]]
      .map(([dy,r])=>[y+ry*dy,rx*r,rz*r,z,x]),alto?8:5)
  }
  for(const s of [-1,1]) {
    const muslo=s===-1?3:8, brazo=muslo+3, x=s*.09, u=s*.204
    forma(suela,muslo+2,muslo+2,[[0,.057,.127,.052,x],[.023,.063,.135,.055,x]])
    forma(zapato,muslo+2,muslo+2,[[.021,.062,.134,.055,x],[.062,.061,.129,.053,x],
      [.082,.054,.102,.033,x],[.115,.047,.057,.001,x],[.153,.046,.049,0,x]])
    // Las medias solo necesitan entrar unos centímetros en el ruedo. Las
    // perneras enteras saldrían por la tela al separar las rodillas.
    if(falda) forma(pantalon,muslo+1,muslo+1,[
      [.104,.057,.063,0,x],[.132,.058,.064,.002,x],[corta?.35:.193,.05,.052,0,x]
    ],alto?12:8)
    else forma(pantalon,muslo+1,muslo,[[.104,.06,.068,0,x],[.125,.068,.071,.002,x],
      [.16,.064,.066,-.004,x],[.287,.062,.07,-.01,x],[.398,.061,.068,0,x,.08],
      [.448,.064,.07,.013,x,.5],[.49,.072,.074,.01,x,.9],[.65,.082,.089,0,x,1],
      [.79,.084,.098,0,x,1],[.845,.078,.089,0,x,1]],alto?12:8,.018)
    forma(saco,brazo+1,brazo,[[.85,.045,.045,.056,u*1.21],[.88,.047,.049,.047,u*1.21],
      [.99,.053,.052,.018,u*1.19],[1.077,.052,.053,-.005,u*1.17,.44],
      [1.12,.052,.055,-.005,u*1.14,.94],[1.29,.059,.064,0,u*1.07,1],
      [1.375,.068,.081,0,u,1],[1.415,.045,.061,0,u*.97,1]],alto?12:8,.022)
    const mano=brazo+1
    if(alto) {
      // El extremo del puño queda dentro de la manga incluso al rotar la muñeca.
      forma(camisa,mano,mano,[[.835,.039,.041,.058,u*1.21],[.856,.038,.039,.056,u*1.21]],12)
      forma(piel,mano,mano,[[.738,.014,.033,.065,u*1.22],[.752,.021,.042,.067,u*1.224],
        [.778,.024,.043,.066,u*1.22],[.805,.026,.036,.06,u*1.206],[.845,.027,.031,.058,u*1.21]],12)
      // Pulgar en oposición. Las puntas se recogen hacia la palma y los
      // nudillos usan el hueso del antebrazo, sin matrices por dedo.
      forma(piel,mano,mano,[[.738,.006,.008,.111,u*1.066],[.744,.01,.01,.111,u*1.082],
        [.763,.012,.012,.107,u*1.124],[.789,.013,.016,.091,u*1.156],[.805,.009,.011,.079,u*1.18]],8)
      for(const [z,y,r] of [[.038,.703,.008],[.056,.687,.009],[.076,.682,.01],[.096,.689,.009]]) {
        const largo=.759-y
        forma(piel,mano,mano,[
          [y,.005,.005,z,u*1.117],[y+.005,r,r*.92,z,u*1.14],
          [y+.46*largo,r*1.1,r,z,u*1.196],[y+.8*largo,r*1.16,r*1.08,z,u*1.215],
          [.759,r*1.22,r*1.1,z,u*1.215],
        ],7)
      }
    } else {
      forma(camisa,mano,mano,[[.835,.041,.043,.058,u*1.21],[.86,.044,.046,.053,u*1.21]])
      forma(piel,mano,mano,[[.687,.016,.028,.068,u*1.18],[.712,.021,.038,.07,u*1.21],
        [.78,.031,.044,.068,u*1.22],[.844,.03,.032,.058,u*1.21]],6)
      ovalo(piel,mano,u*1.15,.776,.102,.017,.042,.017)
    }
  }
  if(falda) {
    // La falda cede a las dos piernas. En el borde superior apenas se separa de la cintura.
    forma(pantalon,3,8,[[corta?.295:.145,.294,.315,.018,0,.5],[corta?.32:.17,.29,.309,.018,0,.5],
      [.41,.258,.231,.025,0,.5],[.45,.255,.216,.023,0,.5],
      [.51,.249,.164,.02,0,.5],[.69,.215,.152,.009,0,.5],
      [.77,.176,.127,0,0,.5],[.91,.153,.112,0,0,.5]],alto?30:15,.046)
  }
  const radio=falda?.17:.19
  forma(saco,0,1,[[.785,radio+.025,.151],[.813,radio+.021,.149],[.91,radio,.141],
    [1.035,radio-.018,.113,0,0,.32],[1.144,radio-.011,.132,.008,0,.62],
    [1.278,radio+.012,.146,.008,0,.95],[1.365,.221,.117,0,0,1],
    [1.416,.18,.098,0,0,1],[1.454,.074,.073,0,0,1]],alto?20:10,.012)
  forma(camisa,1,1,[[1.225,.016,.013,.151],[1.335,.07,.019,.128],
    [1.405,.093,.028,.089],[1.465,.068,.041,.041]])
  if(tocado!=='ancho')forma(cinta,1,1,[[1.24,.015,.01,.16],[1.38,.016,.013,.127],[1.41,.026,.018,.106]])
  if(alto && tocado!=='ancho') for(const y of [.94,1.045,1.15]) ovalo(boton,1,0,y,.146-Math.sin((y-.9)*12)*.023,.009,.009,.005)
  forma(piel,1,2,[[1.395,.067,.064],[1.46,.062,.062,0,0,.5],[1.557,.069,.069,0,0,1]])
  forma(piel,2,2,[[1.481,.036,.05,.052],[1.498,.062,.072,.035],[1.534,.083,.096,.016],
    [1.583,.096,.106,.01],[1.625,.096,.103,.006],[1.679,.089,.101],[1.718,.061,.072]],alto?20:10)
  forma(pelo,2,2,[[1.526,.074,.052,-.057],[1.59,.101,.08,-.039],[1.647,.102,.108,-.005],
    [1.681,.101,.117],[1.725,.088,.092],[1.744,.044,.061]])
  if(falda) ovalo(pelo,2,0,1.568,-.102,.072,.061,.06)
  forma(piel,2,2,[[1.548,.016,.013,.114],[1.561,.018,.018,.123],[1.61,.009,.012,.108]],alto?8:5)
  ovalo(boca,2,0,1.529,.113,.027,.005,.006)
  for(const s of [-1,1]) {
    ovalo(piel,2,s*.094,1.562,.002,.015,.032,.021)
    ovalo(ojo,2,s*.038,1.588,.108,.012,.005,.004)
    if(alto) ovalo(pelo,2,s*.039,1.607,.105,.024,.004,.004)
  }
  if(tocado!=='descubierto') {
    const ala=tocado==='ancho'?.255:falda?.223:.188
    const fondo=tocado==='ancho'?.242:.19
    const altura=tocado==='copa'?1.861:1.773
    forma(sombrero,2,2,[[1.657,ala,fondo],[1.67,ala,fondo],[1.676,.131,.14],
      [altura-.018,.118,.132],[altura,.101,.116]],alto?24:14)
    forma(cinta,2,2,[[1.676,.132,.142],[1.705,.129,.141]],alto?24:14)
  }
  const geo=new BufferGeometry()
  geo.setIndex(indice)
  for(const [k,lista,n,Tipo] of [['position',vertices,3,Float32Array],['hueso',hueso,2,Uint8Array],
    ['peso',peso,2,Float32Array],['zona',zona,1,Uint8Array]]) {
    geo.setAttribute(k,new BufferAttribute(new Tipo(lista),n))
  }
  geo.computeVertexNormals()
  return geo
}
