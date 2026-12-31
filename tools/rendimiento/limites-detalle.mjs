// Para un cuadro estable. Los lotes de personas son mallas instanciadas.
// Las hojas forman como máximo una llamada adicional para toda la plaza.
export function validarZona(estado,descargas=[]){
  const n=estado.nivel
  if(![0,1,2].includes(n))throw Error('nivel inválido')
  if(n===0 && descargas.some(url=>/\/(?:instancias|espera)(?:-[\w-]+)?\.js(?:\?.*)?$/.test(url))){
    throw Error('descarga de personas en Bajo')
  }
  const limites={bytes:[0,2,6][n]*2**20,lotes:n?4:0,figuras:6*n,hojas:[0,400,1760][n],fallidos:0,preparando:0}
  for(const [campo,tope] of Object.entries(limites)){
    const valor=estado[campo]
    if(!Number.isSafeInteger(valor)||valor<0||valor>tope)
      throw Error(campo+' fuera del intervalo 0–'+tope+' ('+valor+')')
  }
}
