/**
 * Las fuentes que comparten las fichas y los hitos (#422, Fase A4). Viven aparte para que las fichas, que van en el
 * JS de entrada, no importen un módulo de src/hitos/datos/: ese módulo trae sus partes, y los datos de los hitos
 * solo viajan a los workers (tools/rendimiento/hitos-livianos-vite.mjs). Lo vigila
 * tests/unit/entrada-sin-hitos.test.js. Cada bloque dice de qué hito salió el texto, sin cambios.
 */

// dominicas (src/hitos/datos/dominicas.js)
export const LEAL = 'Ildefonso Leal, «La educación de la mujer en la época colonial venezolana», Boletín de la Academia Nacional de la Historia 79 (316), 1996: https://biblat.unam.mx/hevila/BoletindelaAcademiaNacionaldelaHistoriaCaracas/1996/vol79/no316/27.pdf'
export const L43_D = 'leyenda del plano de Jesurún de 1843 (D «Conv. de Domínicas»), entre las iglesias (specs/auditoria-1843/leyenda.json)'

// san-lazaro (src/hitos/datos/san-lazaro.js)
export const GRANIER = 'Marcel Granier-Doyeux, «La Casona de San Lázaro», Revista de la Sociedad Venezolana de Historia de la Medicina 1 (1), 1953: https://revista.svhm.org.ve/ediciones/1953/1/art-4'
export const CALVO = 'Leopoldo Moreno Brandt, «Alejandro Calvo Lairet, un hombre útil», SVHM 60 (1-2), 2011: https://revista.svhm.org.ve/ediciones/2011/1-2/art-5'
export const UCV_IME = 'UCV Noticias, «Instituto de Medicina Experimental de la UCV recibe visita de reliquia del Dr. José Gregorio Hernández» (2-8-2021): https://ucvnoticias.wordpress.com/2021/08/02/instituto-de-medicina-experimental-de-la-ucv-recibe-visita-de-reliquia-del-dr-jose-gregorio-hernandez/'
export const FII = 'Fundación Instituto de Ingeniería, «Educación técnica industrial en Venezuela»: https://fii.gob.ve/educacion-tecnica-industrial-en-venezuela/'

// santuario-expiatorio (src/hitos/datos/santuario-expiatorio.js)
export const IAM = 'IAM Venezuela, «Seis arquitectos y cuatro décadas para un Santuario» (22-7-2025): https://iamvenezuela.org/2025/07/seis-arquitectos-y-cuatro-decadas-para-un-santuario/'

// villa-santa-ines (src/hitos/datos/villa-santa-ines.js)
export const GUIA_SANTA_INES = 'Guía de Arquitectura y Paisaje de Caracas (Iván González Viso, Federico Vegas y María Isabel Peña), «Villa Santa Inés»: https://guiaccs.com/obras/villa-santa-ines/'
export const FAC_1943 = 'Fundación Arquitectura y Ciudad, «1943• Villa Santa Inés sede de Cartografía Nacional» (9-6-2014): https://fundaayc.com/2014/06/09/1943-villa-santa-ines-sede-de-cartografia-nacional/'
export const FAC_1907 = 'Fundación Arquitectura y Ciudad, «1907• Venta de la Villa Santa Inés» (31-1-2018): https://fundaayc.com/2018/01/31/1907-venta-de-la-villa-santa-ines/'

// anauco-arriba (src/hitos/datos/anauco-arriba.js)
export const GUIA_ANAUCO_ARRIBA = 'Guía de Arquitectura y Paisaje de Caracas (Iván González Viso, Federico Vegas y María Isabel Peña), «Casona Anauco Arriba»: https://guiaccs.com/obras/casona-anauco-arriba/'

// academia-militar (src/hitos/datos/academia-militar.js)
export const FAC_PLANICIE = 'Fundación Arquitectura y Ciudad, etiqueta «La Planicie»: https://fundaayc.com/tag/la-planicie/'
export const GUIA_MUSEO = 'Guía de Arquitectura y Paisaje de Caracas, «Museo Histórico Militar»: https://guiaccs.com/obras/museo-historico-militar/'

// seminario-sabana-blanco (src/hitos/datos/seminario-sabana-blanco.js)
export const UCSAR = 'Universidad Católica Santa Rosa, cronología: https://pontificiaucsar.edu.ve/4867-2/'

// bomberos-plaza-lopez (src/hitos/datos/bomberos-plaza-lopez.js)
export const FAC_BOMBEROS = 'Fundación Arquitectura y Ciudad, «1937• Inauguración del Cuartel Central de Bomberos»: https://fundaayc.com/2025/03/27/1937-inauguracion-del-cuartel-central-de-bomberos/'

// museo-pajaritos (src/hitos/datos/museo-pajaritos.js)
export const FAC_PAJARITOS = 'Fundación Arquitectura y Ciudad, «1936• Inauguración de la nueva sede del Museo Boliviano» (20-3-2018): https://fundaayc.com/2018/03/20/1936-inauguracion-de-la-nueva-sede-del-museo-boliviano/'
