// Serializable por Playwright: no depende de variables del proceso Node.
export function escenaListaParaHeap() {
 const l=window.lab
 return Boolean(l?.ready&&l.casasListas&&l.lineaDeTiempo&&l.arboles&&l.hitosSilencioLejos&&
  l.ciudad.U.uEpocaA.value===6&&l.ciudad.U.uOlaEpoca.value>=9000)
}
