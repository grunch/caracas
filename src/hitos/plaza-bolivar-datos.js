/** Años visibles de grunch/caracas; no se reconstruye el retirado 1578. */
export const ANIOS_PLAZA = Object.freeze([1772, 1843, 1889, 1911, 1936]);
export const FUENTES_PLAZA = Object.freeze([
  {titulo:'Guía de arquitectura y paisaje · Plaza Bolívar',url:'https://guiaccs.com/obras/plaza-bolivar-2/'},
  {titulo:'Tres visiones de Caracas · testimonios pictóricos (2008)',url:'https://ve.scielo.org/scielo.php?pid=S0254-16372008000100004&script=sci_arttext'},
  {titulo:'Hierro fundido en plazas y cementerios del siglo XIX (2005)',url:'https://revistas.javeriana.edu.co/index.php/revApuntesArq/article/download/9058/7364/34294'},
  {titulo:'Bain · Estatua de Bolívar, ca. 1915–1920 · Library of Congress',url:'https://commons.wikimedia.org/wiki/File:Caracas_--_Statue_of_Bolivar_LOC_14539793463.jpg'},
  {titulo:'Galería histórica · fotografías con fechas editoriales',url:'https://www.monedasdevenezuela.net/articulos/galeria-de-fotografias-historicas-venezolanas-plaza-bolivar-de-caracas/'}
]);
export function etapaPlaza(anio) {
  if (!ANIOS_PLAZA.includes(anio)) throw new RangeError('Año no soportado: '+anio);
  const mercado=anio<1865;
  return {anio,mercado,nombre:anio===1772?'Plaza Mayor':'Plaza Bolívar',
    subtitulo:mercado?'El mercado entre arcadas':'El jardín de la ciudad',
    historia:mercado?'Portales, tenderetes y una explanada de tierra. En 1843 el nuevo nombre convive con el antiguo uso comercial; todavía no existe la estatua.':'Ocho caminos convergen en el monumento ecuestre inaugurado en 1874. Verjas, bancos y faroles acompañan el paseo arbolado.',
    certeza:mercado?'Arcadas documentadas desde 1754–1755. La distribución de puestos y la restitución a 1772 son interpretativas; la referencia del mercado es posterior a 1843.':'Monumento y trazado documentados. Copas, ubicación del mobiliario y cotas aproximadas. El damero de 1911–1936 se apoya en fotografías cercanas, sin fijar su fecha inicial.',
    damero:anio>=1911, copa:anio===1889?3.1:anio===1911?4.3:4.9};
}
