import { puestos } from '../../hitos/datos/plaza-bolivar.js'

// Mantener la calle para carga y animales. Los huecos del estudio son reales
// dentro del modelo, incluso cuando se omite una mesa en las dos filas centrales.
export function ocuparPuestos(lista){
  for(const puesto of puestos){
    if(Math.abs(puesto.col)!==1)continue
    const {x,z}=puesto
    for(const lado of [-1,1]){
      lista.push({puesto,ocupacion:lado<0?'atender':'comprar',k:lista.length,
        tipo:'persona',estacion:false,largo:0,x:x+lado*.16,z:z+lado*1.26,
        giro:lado<0?.115:Math.PI+.115})
    }
  }
}
