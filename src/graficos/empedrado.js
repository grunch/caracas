/**
 * El empedrado visto de cerca: guijarro de río sin labrar, de unos 15 cm, asentado en barro (Bache, 1827: «paved with
 * pebbles»; docs/suelo-1772.md). Todo se calcula en metros del mundo, sin texturas. Cada escala se apaga cuando ya no
 * le caben píxeles: primero la piedra, después la cuneta y al final las manchas, y queda el EMPEDRADO de src/hitos/lienzo.js.
 * La cuneta del centro sale por analogía de la foto de La Pastora atribuida a 1892: es una interpretación.
 */
export const GLSL_EMPEDRADO = /* glsl */ `
  const float TAMANO=6.4; // piedras por metro
  vec2 azarPiedra(vec2 c){vec3 p=fract(c.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.xx+p.yz)*p.zy);}
  float ruidoPiso(vec2 p){
    vec2 c=floor(p),f=p-c;f=f*f*(3.-2.*f);
    return mix(mix(azarPiedra(c).x,azarPiedra(c+vec2(1,0)).x,f.x),mix(azarPiedra(c+vec2(0,1)).x,azarPiedra(c+1.).x,f.x),f.y);
  }
  vec3 guijarros(vec3 base,vec2 p,float px,float eje){
    // manchas de barro y de paso: el centro, pulido; la orilla, con más tierra y alguna mata
    float grande=ruidoPiso(p*.23), media=ruidoPiso(p*.9+7.);
    float orilla=smoothstep(3.,6.2,eje+media*1.2-.6);
    float barro=smoothstep(.5,.86,grande*.55+media*.38+.24*orilla);
    float lejos=1.-smoothstep(.35,1.5,px);
    float corro=ruidoPiso(p*vec2(1.7,1.9)+31.)*.6+ruidoPiso(p*3.7)*.4; // corros de piedra más clara: textura a media distancia
    vec3 medio=mix(base*(.92+.16*grande),vec3(.49,.415,.305),.5*barro)*(1.+.06*(1.-orilla));
    medio*=1.+.42*(corro-.5)*(1.-smoothstep(.12,.7,px));
    float cuneta=1.-smoothstep(.12,.42+px,abs(eje-.05));
    medio*=1.-.2*cuneta*(1.-smoothstep(.12,.5,px));
    vec3 tono=mix(base,medio,lejos);
    float detalle=1.-smoothstep(.035,.13,px);
    if(detalle<=0.)return tono;
    vec2 q=p*TAMANO+.35*vec2(media,grande),celda=floor(q),fr=q-celda,hacia=vec2(0.),azarSuya=vec2(0.);
    float cerca1=9.,cerca2=9.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 v=vec2(i,j),h=azarPiedra(celda+v),r=v+.2+.6*h-fr;
      float d=dot(r,r);
      if(d<cerca1){cerca2=cerca1;cerca1=d;hacia=r;azarSuya=azarPiedra(celda+v+19.);}else cerca2=min(cerca2,d);
    }
    float canto=sqrt(cerca2)-sqrt(cerca1); // 0 en la junta, crece hacia la piedra
    float fino=px*TAMANO;
    float hundida=.075+.13*barro+.05*orilla;
    // canto rodado: la punta de la celda no llega a ser piedra, se la come el barro
    float lomo=min(canto,.92*(.72+.12*azarSuya.y-sqrt(cerca1)));
    float piedra=smoothstep(hundida-.03-fino*.5,hundida+.08+fino*.5,lomo);
    // gris azulado, ocre y rosado, como el canto que baja del Ávila; el promedio es el tono medio
    vec3 color=azarSuya.x<.46?vec3(.95,.99,1.05):azarSuya.x<.8?vec3(1.07,1.01,.9):vec3(1.07,.96,.93);
    color*=medio*(.87+.42*azarSuya.y);
    // el lomo de cada piedra recibe el sol por un lado
    vec2 sol=normalize(uSol.xz);
    color*=1.+.34*clamp(dot(-hacia,sol),-.6,.6)*smoothstep(0.,.3,lomo);
    color*=.8+.26*smoothstep(hundida,hundida+.3,lomo); // más oscura donde se hunde
    color*=.94+.12*ruidoPiso(p*38.);
    vec3 junta=vec3(.3,.255,.185)*(.8+.4*ruidoPiso(p*21.));
    float mata=smoothstep(.6,.78,ruidoPiso(p*2.6+3.))*(.25+.75*orilla)*(1.-cuneta);
    junta=mix(junta,vec3(.3,.355,.165),.8*mata);
    return mix(tono,mix(junta,color,piedra),detalle);
  }`
