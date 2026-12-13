# Club Paraíso en Los Samanes

[T82.CLUB · #634](https://github.com/grunch/caracas/issues/634)

La casa-club de la avenida Santander aparece en 1936 y 1946. En 1911 el club
funcionaba junto a la quinta Monte Elena, frente a la actual plaza Madariaga.
La ficha de la Plaza 19 de Abril recoge ese antecedente. Situar allí una
marca sobre una casa concreta requeriría identificar primero su parcela.

## Qué aportan los documentos

- La [Cámara de Caracas](https://camaradecaracas.com/la-camara-caracas-y-sus-historias/ocurrio-aqui/biografia-del-club-paraiso/)
  describe la primera casa con terraza y fecha el traslado a Los Samanes en 1924.
  La [Fundación Arquitectura y Ciudad](https://fundaayc.com/2023/06/25/sabia-usted-102/)
  sitúa la quinta en el plano de 1906 (fig. 3) y reproduce el proyecto de
  Razetti de 1923 (fig. 5). Entre la quinta y Los Laureles había varias casas
  posibles. No se usó el proyecto como planta de la ampliación.
- La FAC identifica en su fig. 4 el conjunto en el [recorte de Ramón Sosa](https://fundaayc.com/wp-content/uploads/2023/06/captura-de-pantalla-2023-06-24-142319.png?w=538).
  Se usó para reconocer el lugar al este de Santander, al suroeste de la pista.
  La fecha de 1936 procede del pie de la FAC, sin cotejo independiente de la edición.
  La perspectiva de Sosa no da medidas.
- Las figuras 1 y 7 de la FAC y la [reseña de las bodas de plata](https://mariafsigillo.blogspot.com/2013/02/bodas-de-plata-del-club-paraiso-1908.html)
  orientan la silueta de la ampliación de 1933 de Alfredo Jahn López. La vista
  oeste y la descripción del acceso justifican las dos torres de tres pisos,
  el frente central de dos plantas, los arcos y la cubierta a dos aguas para
  los vehículos. Falta cotejar las páginas originales de *Élite*.
- La [Gaceta Oficial 39.272, ítem 272](https://virtual.urbe.edu/gacetas/39272.pdf#page=7)
  y la FAC relacionan la sede con el Hogar Canario Venezolano. Ese nombre se
  reserva para la referencia actual.

## Calce y confianza

Coordenadas en píxeles del mosaico de 1936, a 0,5 m por píxel, con el sur hacia
abajo. Los puntos son lecturas gráficas aproximadas. El punto moderno de #634
(10,489447, −66,933980) pasa a (4741,4 · 10506,1) con
`crearGeo` y `tools/geo/gcp/1936-wgs84.json`. Cae en el sector norte del
predio, a unos 57 m del centro del ala oeste. Se usa para encontrar el conjunto.

| Corte | Control y lectura | Confianza |
|---|---|---|
| [1911, Razetti](https://maps.princeton.edu/catalog/princeton-05741v14j) | La punta sur de la plaza está hacia (6865 · 10390). Al otro lado hay varias construcciones pequeñas sin identificación inequívoca. Véase [el calce de la plaza](plaza-19-de-abril-integracion.md). | Media para el sector, baja para la parcela. |
| [1936, DCN](https://archive.org/details/WCWdb_18053) | Esquinas norte del cuerpo hacia (4743 · 10599) y (4793 · 10579), patio en (4778 · 10612) y extremo del ala sudeste en (4864 · 10630). La calle queda al oeste y la pista, centrada en (5534 · 9985), al noreste. | Alta para el conjunto, media para el perímetro, baja para las alturas. |
| [1946, DCN](https://archive.org/details/WCWdb_18051) | En la lámina grande, centro del patio hacia (2099 · 4667), aproximadamente (4766 · 10598) en el mosaico. Persisten el patio, el quiebre del ala posterior y el espacio deportivo al este. La hoja se cataloga hacia 1950 pero se levantó con fotos de 1946. | Media para la continuidad, baja para modificaciones menores. |

El ancla (4756 · 10620) está en el ala oeste. El eje local sigue la fachada
hacia el sur-sureste. Las cuatro crujías rodean un patio abierto de 16 × 14 m
y ocupan un rectángulo de 32 × 30 m. El ala baja en L simplifica el tramo
oblicuo posterior. El pórtico se proyecta 6 m hacia la avenida. Solo sus
cuatro soportes detienen el paso. El modelo estima las alturas, los colores,
las pendientes, las barandas y el ritmo de ventanas. La cifra de 28.000 m²
de la FAC corresponde al terreno completo. Se dejan fuera la piscina, las
canchas y los pabellones menores porque requieren su propio calce y estudio.

## Recortes reproducibles

Los originales de la FAC y las fotos se enlazan para consulta. Princeton
indica *No Known Copyright* para 1911. Las fichas DCN del repositorio no
identifican una licencia para redistribuir los escaneos. Para conservar el
encuadre sin distribuir copias, estos comandos reproducen los recortes de
trabajo con ImageMagick y los datos completos de `datos-2026-12-09-5a40727`.

```sh
convert public/plano/1911/grande.webp -crop 490x306+2528+4350 +repage /tmp/monte-elena.png
convert public/plano/f/1-3.webp -crop 380x330+1480+1200 +repage /tmp/club-1936.png
convert public/plano/1946/grande.webp -crop 170x146+2005+4588 +repage /tmp/club-1946.png
```

La tesela de 1936 comienza en (3072 · 9216). El primer píxel del recorte
corresponde a (4552 · 10416). En 1946 se multiplica el píxel de la lámina por
18600/8192 en horizontal y 14800/6518 en vertical.

## Comprobación en el visor

Ejecutar `node tests/e2e/capturas-club-paraiso.mjs http://localhost:5199/ /tmp/club rama`
con los datos completos. Para la referencia, usar el mismo guion contra
`main` con el último argumento `base`. El guion guarda PNG. Las capturas
adjuntas se convirtieron a WebP. La muestra de CI solo contiene casas y
árboles del centro y no reproduce el entorno del club.

| Fachada antes, 1936 | Fachada reconstruida, 1936 |
|---|---|
| ![Antes](capturas/club-634/base-1936-fachada.webp) | ![Después](capturas/club-634/rama-1936-fachada.webp) |

| Vista | 1936 | 1946 |
|---|---|---|
| Patio | ![Patio en 1936](capturas/club-634/rama-1936-patio.webp) | ![Patio en 1946](capturas/club-634/rama-1946-patio.webp) |
| Tinta | ![Tinta en 1936](capturas/club-634/rama-1936-tinta.webp) | ![Tinta en 1946](capturas/club-634/rama-1946-tinta.webp) |

[Los Samanes en 1911](capturas/club-634/rama-1911-fachada.webp) · [Fachada en 1946](capturas/club-634/rama-1946-fachada.webp)
