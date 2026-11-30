# Gran Templo Masónico: evidencias, huella e instalación (#336)

El edificio del [issue #336](https://github.com/grunch/caracas/issues/336), con el patrón de los templos de
[#259](templos-259-integracion.md): la huella es el contorno del plano DCN de 1936 y lo que no tiene fuente no
se dibuja, sino que queda escrito en `verificar`.

## Qué había antes en el mapa

Nada. El solar de Jesuitas a Maturín llevaba las casas genéricas del plano de 1936 en las cuatro épocas en que
el templo ya estaba en pie, sin marca, sin ficha y sin hito.

## Ficha de evidencias por etapa

Certeza: **alta** = el plano lo dibuja y se leyó acá, o la fuente lo dice y se cotejó; **media** = fuente
secundaria sin documento a la vista; **baja** = interpretación.

| Hecho (fecha) | Qué dice la fuente | Fuente | Certeza | En el mapa |
|---|---|---|---|---|
| 11-9-1864: empieza la obra | «La construcción del templo se inició el 11 de septiembre de 1864, según diseño del arquitecto Juan Hurtado Manrique» | [Wikipedia, «Templo Masónico de Caracas»](https://es.wikipedia.org/wiki/Templo_Mas%C3%B3nico_de_Caracas) | media | antes de la primera época con edificio |
| mediados de 1873: se para la obra | «a mediados de 1873 se paralizan los trabajos»; el Estado la asume desde el 1-12-1873 | Wikipedia, ídem | media | — |
| 27-4-1876: inauguración | «El 27 de abril de 1876 […] es inaugurado» | Wikipedia, ídem | media | — |
| 1888: conclusión definitiva | «no será hasta 1888 cuando este queda definitivamente concluido» | [Gran Logia de Venezuela](https://granlogiadevenezuela.com/master/masonic/grantemplo) | media | el templo **nace en la época de 1889** |
| 1889: el plano lo dibuja | Edificio n.º 36 «Templo masónico», relleno en rosado, en el frente norte de la calle de Jesuitas a Maturín | Plano de Mestre de 1889, calzado (leído acá; calce de 7,64 m RMS) | alta para la presencia y la manzana | la época en que nace |
| Medidas publicadas | «de frente 32 metros; de alto: 13.5 metros y de largo 68 metros»; puerta de 6 m; «cuatro grandes columnas salomónicas, que se elevan a 12 metros»; cúpula del Oriente de 16 m; jardín delantero con baranda de hierro en todo el frente | Gran Logia, ídem | media (texto sin fecha ni autor) | el frente de 32 m, el alto de 13,5 m, las columnas de 12 m y la cúpula a 16 m |
| Composición | «tres naves separadas por dos patios de luz»; «columnas salomónicas»; «cúpula a 18 metros»; planos «de Muñoz Tébar y Hurtado Manrique» | [Guía CCS, ficha «Templo Masónico»](https://guiaccs.com/obras/templo-masonico/) | media | las tres naves |
| 1936: el contorno | Contorno de 31,9 × 54 m con dos franjas largas en U (los patios de luz) y una franja libre de 9,5 m entre el muro sur y la calle | Plano DCN de 1936 (leído acá) | alta | **la huella y la reserva** |
| Fines del siglo XX: incendio | «The presently restored temple suffered a devastating fire in the late twentieth century» | Guía CCS (versión en inglés) | media | **posterior al último mapa: no se dibuja** |

## La huella

Sale del [contorno del plano de 1936](templo-masonico-georreferencia.json). El templo ocupa el extremo este del
frente norte de la calle que va de Jesuitas a Maturín, contra la esquina de Maturín.

- **Frente, 31,9 m**, que es el dato que mejor cierra con la fuente escrita («de frente 32 metros»).
- **Fondo, 54 m** de muro a muro. La Gran Logia da «68 metros»: ni sumando el jardín delantero (9,5 m) se
  llega. **La contradicción queda abierta** y en el mapa manda el plano.
- El contorno no es exactamente rectangular (el muro oeste se abre unos 2 m en sus 55 m y la esquina noreste
  trae un escalón de 2 m): va el rectángulo medio de 31,5 × 54 m.
- La **reserva** del hito es el edificio más el jardín delantero: 32,5 × 63,5 m. Es lo que apaga casas y árboles
  genéricos, y no llega a la calzada.

El plano de Mestre de 1889 lo dibuja 14 m más corto por el norte. Con 7,6 m de RMS en ese calce y un dibujo
esquemático, eso no prueba que el edificio creciera después de 1889: se usa **una sola huella** en las cuatro
épocas y se dice así en `verificar`.

## Lo que se dibuja y lo que no

| Se dibuja | De dónde sale |
|---|---|
| Tres naves, la central más alta, de 31,5 × 54 m | contorno de 1936 y «tres naves separadas por dos patios de luz» (guía CCS) |
| Cuerpo de 13,5 m | «de alto: 13.5 metros» (Gran Logia) |
| Pórtico de cuatro columnas de 12 m sobre el frente sur | «cuatro grandes columnas salomónicas, que se elevan a 12 metros» (Gran Logia) |
| Cúpula al fondo de la nave central, a 16 m, sin cruz | «la cúpula del Oriente de 16 m» (Gran Logia); el Oriente es el extremo opuesto a la entrada |

| No se dibuja | Por qué |
|---|---|
| El fuste salomónico de las columnas | la pieza del mapa hace columnas lisas; no hay vista de época con licencia para copiar el fuste |
| La puerta de 6 m | el pórtico del mapa trae su propia puerta; la medida publicada no se reproduce |
| La baranda de hierro del jardín delantero | no hay vista que diga cómo era |
| Los dos patios de luz | no se ven desde afuera |
| El material de la cubierta | ninguna fuente leída lo dice; va platabanda, y así se declara |
| El incendio y la restauración | posteriores al último mapa (1946) |

## Dudas que quedan abiertas

- **El largo.** 68 m publicados contra 54 m dibujados. Sin explicar.
- **La cúpula.** 16 m (Gran Logia) o 18 m (guía CCS). Se usa 16, por coherencia con los 13,5 m de la misma fuente.
- **La autoría.** Hurtado Manrique solo (Wikipedia) o con el ingeniero Jesús Muñoz Tébar (guía CCS).
- **La fachada al sur.** Se deduce del jardín delantero que el plano deja de ese lado y de que los patios de luz
  abren hacia allí. Ninguna fuente leída lo dice con palabras.
- **1889 contra 1936.** Si el edificio cambió entre esas fechas, el mapa no lo muestra.
- **Imágenes.** No se incorporó ninguna foto: no se estableció la licencia de ninguna vista anterior a 1946.

## Regla R13 (specs/13)

La reserva mide unos 2.064 m². La tabla hito × época × manzana, antes y después, va en la descripción del PR.
