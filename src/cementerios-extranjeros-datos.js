/**
 * La marca del Cementerio Alemán de Quinta Crespo (#568), sobre su hito (src/hitos/datos/cementerios-extranjeros.js).
 * La del Británico ya estaba, desde el atlas de 1843 de #267: vive en src/equipamientos-1843-datos.js y #568 la
 * lleva hasta 1911 y la ancla a su hito. Mismo formato que src/marcas-datos.js.
 */
const P89 = 'plano de Mestre de 1889 (b «Alemán»)'
const P11 = 'plano de Razetti de 1911 (leyenda «Cementerios»: r «Alemanes — O 18», sobre el recinto del sur; ver las dudas)'
const P36 = 'plano DCN de 1936 (el solar libre con árboles al norte de la Oeste 18, rotulado «Quinta Crespo»)'
const FAC = 'Fundación Arquitectura y Ciudad, «1941• Se demuele el Cementerio de los Alemanes, ubicado en Quinta Crespo»: https://fundaayc.com/2026/05/14/1941-se-demuele-el-cementerio-de-los-alemanes-ubicado-en-quinta-crespo/'

export const MARCAS_CEMENTERIOS_EXTRANJEROS = Object.freeze([
  { id: 'cementerio-aleman', hito: 'cementerio-aleman', clase: 'espacio', nace: 3, muere: 6, nivel: 3,
    nombres: [
      [3, 'Cementerio Alemán', 'El b de Mestre: el camposanto de los comerciantes alemanes, frente al británico, ya cerrado.'],
      [5, 'Cementerio Alemán', 'El plano no lo rotula: queda el solar libre con árboles. Lo demolieron en 1941.'],
    ],
    fuente: `${P89}; ${P11}; ${P36}; ${FAC}; docs/cementerios-extranjeros-georreferencia.json`,
    dudas: 'Razetti pone su r «Alemanes» en el recinto del sur de la Oeste 18 y el q «Ingleses» en el del norte, al revés que Mestre. Se sigue a Mestre: las razones están en el dossier.' },
])
