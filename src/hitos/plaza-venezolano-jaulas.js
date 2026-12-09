/** Jaula abierta interpretativa, cotas nominales en metros. Modelo original del
 * estudio Plaza El Venezolano (grunch/miraflores), AGPL-3.0-or-later.
 * Las fotografías documentan jaulas apiladas; barrotes y medidas no son un levantamiento.
 * Cada pieza: centro [x,y,z], tamaño [ancho,alto,fondo]. Sin texturas ni transparencias.
 */
export function piezasJaula({pisos=1,detalle='ciudad'}={}) {
  if(!Number.isInteger(pisos)||pisos<1||pisos>3)throw new RangeError('Pisos de jaula: 1 a 3');
  if(!['ciudad','estudio'].includes(detalle))throw new RangeError('Detalle inválido');
  const piezas=[];
  const caja=(x,y,z,w,h,d)=>piezas.push({centro:[x,y,z],tamano:[w,h,d]});
  let base=0;
  for(let i=0;i<pisos;i++){
    const k=1-.12*i,w=.5*k,d=.36*k,h=.36*k,t=.016*k;
    for(const y of [base+t/2,base+h-t/2])caja(0,y,0,w,t,d);
    // Cuatro esquinas y barrotes intermedios dejan el interior realmente abierto.
    const n=detalle==='estudio'?6:1;
    for(let j=0;j<=n;j++)for(const z of [-d/2+t/2,d/2-t/2])caja(-w/2+t/2+(w-t)*j/n,base+h/2,z,t,h-2*t,t);
    for(let j=1;j<n;j++)for(const x of [-w/2+t/2,w/2-t/2])caja(x,base+h/2,-d/2+(d*j/n),t,h-2*t,t);
    // Percha: objeto funcional legible; no se inventan especies ni cantidad de aves.
    if(detalle==='estudio')caja(0,base+h*.4,0,w-t,t,t);
    base+=h;
  }
  return piezas;
}
