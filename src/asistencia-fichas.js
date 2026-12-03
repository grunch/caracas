/**
 * Fichas de las casas de asistencia (#348, #349, #353, #355). Van aparte de las marcas (src/asistencia-datos.js)
 * para que su texto viaje en el bloque de las fichas y no en el JS de apertura (#429); los hitos están en
 * src/hitos/datos/asistencia.js y el dossier, en docs/asistencia-integracion.md.
 */
export const FICHAS_ASISTENCIA = Object.freeze({
  'casa-beneficencia': {
    textos: [
      [3, 'Cuando Guzmán Blanco destinó el oratorio de San Felipe Neri al templo de Santa Teresa, para los pobres «se eligió el inmueble situado en la calle Oeste 5, entre las esquinas de Mercedes y Salas» (Escalona). La Casa Nacional de Beneficencia recogía inválidos y pobres: en 1876 tenía «64 mujeres y 10 hombres todos inválidos; su local era propio» (SVHM, 1953). El plano de Mestre de 1889 la dibuja con el n.º 19 en la esquina noreste de Salas: es el cuadro que ves.'],
      [4, 'El plano de Razetti de 1911 la pone entre los hospitales con la g «Beneficencia», en la misma esquina, pintada en dos cuerpos que llegan más al este que el cuadro de 1889. El mapa sigue mostrando la huella de Mestre.'],
      [5, 'El plano de 1936 dibuja en la esquina un conjunto con patios, sin rótulo; la vista de Ramón Sosa, de esos años, rotula «Beneficencia» el edificio de la esquina de Salas.'],
    ],
    hoy: 'en el solar funcionó después el Puesto de Socorro de Salas, y hoy se levanta el Ministerio de Educación (Escalona).',
    dudas: 'La huella es el cuadro de Mestre en las tres épocas; las crujías alrededor del patio, la altura y los tejados son interpretativos. Las manchas de 1911 y 1936 son mayores y no se sabe qué parte era la casa. La fundación tiene tres fechas en las fuentes (decreto del 14-12-1865, 20-2-1870 y 1874). No se sabe hasta cuándo funcionó ahí: no va en 1946.',
  },
  'asilo-huerfanos-1889': {
    textos: [
      [3, '«El 24 de julio de 1878 el doctor Agustín Aveledo fundó el Primer Orfelinato en Venezuela», primero en la casa n.º 58, de Portillo a Terrero (Sigillo). El plano de Mestre de 1889 pone el n.º 22 bis «Asilo de Huérfanos» al norte de la calle que va de Portillo a Dos Pilitas, como una mancha chica. No se dibuja volumen.'],
    ],
    hoy: 'el Asilo de Huérfanos sigue en la misma cuadra, en su casa propia, unos 38 m al oeste.',
    dudas: 'La mancha de Mestre (unos 23 × 15 m) no se parece al núcleo de 28 × 28 m de la casa propia, y El Cojo Ilustrado del 15-3-1892, citado por Sigillo, habla de la compra de una casa para el Asilo: puede ser otra casa de la misma cuadra.',
  },
  'asilo-huerfanos': {
    textos: [
      [4, 'El orfanato de Agustín Aveledo «llegó con el tiempo a tener casa propia», entre las esquinas de Dos Pilitas y Portillo (Sigillo). El plano de Razetti de 1911 la pinta con la m «Asilo de Huérfanos» al norte de la calle. Lo que ves es el núcleo original del edificio, «de planta cuadrada de aproximadamente 28 m por 28 m» con un patio de «unos 11 m por 7 m», de un piso.'],
      [5, 'En 1953 el asilo seguía «entre las esquinas de Portillo y Dos Pilitas, donde actualmente se haya aún» (SVHM). Los planos de 1936 y 1946 no lo rotulan: va por continuidad.'],
    ],
    hoy: 'sigue en pie, con una segunda planta en U agregada hacia 1993 (Sigillo).',
    dudas: 'La planta es la que Sigillo describe para el núcleo de hoy, no una lectura de época; la orientación del patio no la dice. Altura y tejados son interpretativos, y el pórtico de tres arcos con la escultura de San Vicente de Paúl no se modela. El año de la mudanza a la casa propia no está verificado.',
  },
  'asilo-mendigos-cotiza': {
    textos: [
      [5, '«En 1934 comienza la construcción del Asilo de Mendigos de Caracas en Cotiza», con proyecto de Luis Eduardo Chataing (IAM Venezuela). El plano de 1936 raya ya el edificio entero, pero en marzo estaba en obras y no se sabe qué parte estaba hecha: lo que ves son los volúmenes genéricos que el mapa saca de ese rayado, no un modelo del edificio.'],
      [6, 'El asilo «estuvo listo para 1938. Nunca se abrió»: fue la Escuela Nacional de Enfermeras «desde 1940 hasta 1954» (IAM Venezuela), y así lo rotula el plano de 1946. Una «construcción neocolonial» de «dos pisos y un patio central»; lo que ves es la envolvente del contorno del plano.'],
    ],
    hoy: 'desde 1956, el Instituto de Oncología Luis Razetti (IAM Venezuela; Fundación Arquitectura y Ciudad).',
    dudas: 'La envolvente es de techo plano, sin los patios ni los tejados; los 9 m son dos pisos estimados. Una tesis de 2024 lista un «Asilo de Mendigos» funcionando en 1936–1956: es probablemente el «Viejo Asilo de Mendigos» que el plano de 1936 rotula unos 430 m al sur-sureste, que no se modela.',
  },
  'hospital-psiquiatrico': {
    textos: [
      [4, 'En 1892, los enfermos mentales de Los Teques «fueron alojados en el edificio del antiguo Hospital Militar u Hospital de Sangre en Catia, fundándose así el “Asilo de Enajenados” de Caracas» (SVHM, 1953). El plano de Razetti de 1911 lo marca con la k «Manicomio»: una mancha esquemática al borde de la hoja. No se dibuja volumen.'],
      [5, 'Se dispuso «construir dicho manicomio en el sitio del antiguo asilo» (SVHM, 1953): el hospital nuevo de Carlos Raúl Villanueva y Herman Blasser, proyectado entre 1931 y 1933. El plano de 1936 rotula «MANICOMIO» un conjunto rayado, pero la obra terminó en 1938 y no se sabe qué parte estaba hecha ni cuál era el asilo viejo: lo que ves son los volúmenes genéricos que el mapa saca de ese rayado, no un modelo.'],
      [6, '«Luego de seis años de trabajos se concluye la construcción» (Fundación Arquitectura y Ciudad). El plano de 1946 lo rotula «HOSPITAL PSIQUIATRICO»: lo que ves es la envolvente de sus contornos, con el asilo viejo y el hospital nuevo juntos.'],
    ],
    hoy: 'el Hospital Psiquiátrico de Caracas, en Lídice.',
    dudas: 'Envolvente de techo plano, sin patios ni la capilla curva con campanario; los 8 m no tienen fuente. Las fuentes no coinciden en cuándo salieron los militares del edificio (Escalona dice 1910; el asilo estaba ahí desde 1892). La k de Razetti cae unos 90 m al sureste del rótulo de 1936.',
  },
})
