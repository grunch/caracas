# Guacamayas

Bandadas de guacamayas que cruzan la vista, parejas que despegan y otras que se posan en las cumbreras, en el filo de los
tejados, sobre los pretiles y en las copas de los árboles. Casi todas son azul y amarilla; de vez en cuando pasa una roja y
verde, una bandera o una maracaná. Pedido del responsable (28-12-2026).

El código está en `src/guacamayas/`; el ave la genera `tools/guacamayas/` (ver su [README](../tools/guacamayas/README.md)).

![Las cuatro especies, posadas en una cumbrera y en vuelo, como las dibuja el sitio](../docs/capturas/guacamayas/especies.webp)

*De izquierda a derecha: azul y amarilla, roja y verde, bandera y maracaná (esta, ampliada: mide poco más de la mitad).*

## Qué dicen las fuentes

| Dato | Fuente |
|---|---|
| En Caracas hay cuatro especies: azul y amarilla (*Ara ararauna*), bandera (*A. macao*), roja y verde (*A. chloropterus*) y maracaná (*A. severus*). La maracaná es «la única de esta región central» | [National Geographic, 19-9-2022](https://www.nationalgeographicla.com/animales/2022/09/conoce-a-los-amados-guacamayos-de-la-capital-de-venezuela) |
| «Históricamente, los guacamayos no eran nativos de la capital». En 2016 se contaron de 300 a 400 azul y amarilla | la misma |
| Se introdujeron en Caracas «hace 40 años», traídas como mascotas; son unas 400 | [Voz de América, 23-4-2021](https://www.vozdeamerica.com/a/venezuela_reinas-del-cielo-caraqueno-como-llegaron-las-guacamayas-la-capital-venezuela/6073331.html) |
| Llegaron, lo más probable, en los años setenta | [NPR, 22-4-2026](https://www.npr.org/2026/04/22/nx-s1-5766533-e1/caracas-iconic-macaws-threatened-by-vanishing-palm-trees) (solo se leyó el extracto del buscador) |
| «Se presume que solo una es nativa y el resto han sido introducidas» | [El Diario, 19-2-2020](https://eldiario.com/2020/02/19/guacamayas-en-caracas-como-preservar-la-especie-que-habita-en-la-ciudad/) |
| Se paran en azoteas y balcones; vuelan a menudo en parejas | [National Geographic, 13-9-2022](https://www.nationalgeographic.com/animals/article/venezuela-beloved-macaws-city-animals) |
| La azul y amarilla mide de 81 a 91,5 cm, con 104 a 114 cm de envergadura; las parejas vuelan casi tocándose las alas | [Animal Diversity Web](https://animaldiversity.org/accounts/Ara_ararauna/) |
| La bandera mide unos 84 cm; la roja y verde, de 90 a 95; la maracaná, de 45 a 50 | Wikipedia: [*Ara macao*](https://en.wikipedia.org/wiki/Scarlet_macaw), [*A. chloropterus*](https://en.wikipedia.org/wiki/Red-and-green_macaw), [*A. severus*](https://en.wikipedia.org/wiki/Chestnut-fronted_macaw) |
| En el Pantanal, 189 bandadas de azul y amarilla promediaron 4,5 ± 3,7 aves | *Wilson Journal of Ornithology* 131(4): 725 (solo se leyó el extracto del buscador) |

### Una licencia, y se dice

No encontramos ninguna fuente que ponga guacamayas volando sobre Caracas en 1772, 1843, 1889, 1911, 1936 o 1946. Lo que hay
apunta a lo contrario: salvo la maracaná, son de los años setenta para acá. Se muestran en todas las épocas porque hoy son
parte del cielo de la ciudad: es una decisión del sitio, y el «Acerca» la cuenta en «Las guacamayas» (`src/acerca.js`). No
son un dato histórico de ninguna época.

### Estimado, sin fuente

- La velocidad de crucero, de 12 a 14 m/s.
- El aleteo: 4,6 Hz con la fórmula de Pennycuick para el peso y la envergadura de la azul y amarilla, y 6,5 Hz la maracaná.
- La proporción de especies: 78 % azul y amarilla, 9 % roja y verde, 8 % bandera, 5 % maracaná. Las fuentes solo dicen
  cuál es la más común.
- Cuántas perchas hay y cuántas aves tiene cada una.

## El ave

Es propia: la arma un programa, sin modelos ni texturas de terceros. Blender solo se usó para mirarla mientras se hacía.

- **La anatomía** (`anatomia.py`) sale de las medidas de arriba: cabeza, cuello, tronco, pico de dos piezas, ojo con su
  párpado y patas con dos dedos adelante y dos atrás.
- **Las plumas** (`plumas.py`, `vuelo.py`) son una por una: 10 primarias, 10 secundarias y las terciarias en cada ala, 12
  timoneras y las coberteras. Cada pluma de vuelo tiene su hueso; son 69 en total. Posada (`posada.py`) es otra malla, con
  las alas plegadas.
- **El plumaje** (`pintura.py`, `plumaje.py`) se estampa pluma por pluma sobre el cuerpo, de la cola a la cabeza, como las
  tejas de un tejado. En la cara lleva las hileras de plumitas de la especie.
- **Las cuatro especies** comparten la malla y el dibujo de las plumas; cambian el color y el tamaño (`especies.py`).

| Archivo | Peso | Qué trae |
|---|---|---|
| `guacamaya.pak` | 70 kB | cuatro mallas: en vuelo, 6.128 y 808 triángulos; posada, 3.704 y 660 |
| `detalle.webp` | 150 kB | el relieve de las plumas en gris, 1.024 × 1.024 |
| `colores.webp` | 34 kB | el color de las cuatro especies, 768 × 768 |
| `esqueleto-datos.js` | 4 kB | los huesos y las especies |

Fotos que se miraron para las formas y los colores. No se copió ninguna ni viaja en el sitio; todas, en Wikimedia Commons:

- *Ara ararauna*: [retrato](https://commons.wikimedia.org/wiki/File:Arara_canind%C3%A9_retrato.jpg) (CC BY-SA 4.0),
  [en vuelo, Bonito](https://commons.wikimedia.org/wiki/File:Ara_ararauna_-Bonito,_Mato_Grosso_do_Sul,_Brazil_-flying-8.jpg) (CC BY-SA 2.0),
  [en el aire](https://commons.wikimedia.org/wiki/File:Ara_ararauna_-in_the_air-8.jpg) (CC BY 2.0),
  [en vuelo](https://commons.wikimedia.org/wiki/File:Flight_of_the_Blue-and-Yellow_Macaw.jpg) (CC BY 4.0),
  [al despegar](https://commons.wikimedia.org/wiki/File:Take_Off_(60056882).jpeg) (CC BY 3.0),
  [volando](https://commons.wikimedia.org/wiki/File:Arara_Canind%C3%A9_voando.jpg) (CC BY-SA 4.0),
  [en Canaima](https://commons.wikimedia.org/wiki/File:Ara_ararauna-Canaima,_Venezuela-6.jpg) (CC BY 3.0),
  [en el Parque del Este](https://commons.wikimedia.org/wiki/File:Ara_ararauna_-Parque_del_Este,_Caracas,_Venezuela_-eating-8.jpg) (CC BY-SA 2.0) y
  [una pluma](https://commons.wikimedia.org/wiki/File:Feather_of_a_Ara_ararauna_1.jpg) (CC0).
- *Ara chloropterus*: [pareja en vuelo, Chapada dos Guimarães](https://commons.wikimedia.org/wiki/File:189_Red-and-green_macaw_couple_flying_in_Chapada_dos_Guimar%C3%A3es_National_Park_Photo_by_Giles_Laurent.jpg)
  y [en el Pantanal](https://commons.wikimedia.org/wiki/File:Red-and-green_macaws_(Ara_chloropterus)_in_flight_Pantanal.jpg) (CC BY-SA 4.0).
- *Ara macao*: [en vuelo](https://commons.wikimedia.org/wiki/File:Scarlet_Macaw_(Ara_macao)_in_flight-2.jpg) (CC BY-SA 2.0),
  [en Yasuní](https://commons.wikimedia.org/wiki/File:Scarlet_macaw_(Ara_macao_macao)_in_flight_Yasuni.jpg) (CC BY-SA 4.0) y
  [en Caracas](https://commons.wikimedia.org/wiki/File:Guacamayas_rojas_en_Caracas.jpg) (CC BY 2.0).
- *Ara severus*: [posada](https://commons.wikimedia.org/wiki/File:Ara_severus_-perching-8a.jpg) (CC BY 2.0) y
  [en vuelo](https://commons.wikimedia.org/wiki/File:Chestnut-fronted_macaws_(Ara_severus)_in_flight_Antioquia.jpg) (CC BY-SA 4.0).

## Dónde se posan

| Percha | Cuáles | De dónde sale |
|---|---|---|
| La cumbrera de un techo de teja | una de cada seis casas | del triángulo más alto del techo, en el worker que levanta la casa (`perchas-casas.js`) |
| El frente que da a la calle | una de cada ocho casas | de lo alto de la pared: el filo del tejado (o de su alero) o, si la fachada de esa época lleva pretil, encima de él |
| La copa de un árbol con porte | una de cada diecisiete | de la capa de árboles, ya en la página |

Poco más de la mitad tiene aves, casi siempre una pareja. Todo sale de la semilla de la casa o del árbol: son siempre las
mismas. Existen solo mientras su casa está en pie en la época que se mira; si la casa se hunde al cambiar de época, echan a
volar. La altura es la que dibuja el sombreador (`src/shader/vertice.js`): la base de la casa en la cuesta y los pisos que
tiene en esa época. Si al cambiar de época la casa crece o baja, suben y bajan con el tejado; las que venían a posarse ahí
siguen de largo. En la cumbrera el cuerpo se tiende para que la cola siga al otro faldón. En el filo del tejado miran a la casa
y la cola cuelga sobre la calle: desde la acera, el tejado tapa la cumbrera y es ahí donde se ven.

Están hechas a la gente y se dejan mirar de cerca. Se espantan a 4 m, o antes si algo viene rápido, como la avioneta.

## Cómo vuelan

- **Las rutas** (`trazado.js`) se trazan cuando sale la bandada, según lo que se ve: entran por un borde de la vista y salen
  por otro, con aire sobre los techos y una vuelta amplia por el medio. Algo menos de la mitad pasa junto a la cámara, sin
  rozarla.
- **La bandada** (`bandada.js`): de dos a seis, de a parejas. Cada una bate a su ritmo, se inclina en las curvas y de tanto
  en tanto planea un respiro.
- **El aleteo** (`aleteo.js`, `postura.js`) mueve húmero, antebrazo, mano y cada pluma: al subir, el ala se recoge y las
  primarias se separan. La mano gira sobre su eje y las primarias lo toman de a poco, de adentro hacia afuera, para que el
  borde del ala no se quiebre en la muñeca.
- **Al despegar y al posarse** abren la cola, sacan las patas y frenan; la posición y la velocidad empalman con la ruta.
- **El tamaño.** De cerca, el real. Desde 160 m se dibujan 1,6 veces más grandes y, con la cámara muy por encima de la
  ciudad, hasta 3,2: a su escala serían una mota. Las distancias de la ruta crecen a la par.

## Cuánto cuestan

El sitio dibuja solo cuando algo cambia ([10-rendimiento](10-rendimiento.md)), y unas aves que vuelan sin parar lo tendrían
dibujando siempre. Por eso:

- salen mientras se use el mapa. Tras 60 s de vista quieta (30 en liviano) no sale ninguna más, y a los 16 s las posadas
  dejan de mover la cabeza;
- si el equipo no alcanza a dibujar con todos los píxeles lo que se mueve (`src/resolucion.js`), esos plazos bajan a 8 y 4 s,
  para que la vista quieta vuelva a verse nítida;
- hay como mucho 12 en el aire y 56 posadas a la vista (6 y 20 en liviano), en cuatro llamadas de dibujo. Solo las ocho más
  cercanas usan la malla con cada pluma. Del tope del aire se salen las que se dibujaban sobre casas que se hunden a la vez:
  vuelan todas, y mientras tanto las posadas usan los lugares que quedan, las más cercanas primero;
- no arrojan sombra: el mapa de sombras se rehace cuando cambia la ciudad, no a cada aletazo. Sí la reciben;
- la capa se pide cuando ya están todas las casas, con su propio `import()`: no entra en el JS de entrada ni atrasa la
  ciudad (pedida con las primeras casas, la última llegaba unos 150 ms después);
- en la calidad mínima no se piden. Con «reducir movimiento», `?quieto`, `?capture` o dibujo por software se quedan posadas y
  quietas.

La tabla con lo medido está en el PR que las trajo.

## Cómo se prueba

- `tests/unit/guacamayas/`: el aleteo, las rutas, las perchas, la bandada y la capa, con reloj y azar fijos.
- `tools/geo/tests/test_guacamayas.py`: las medidas del ave contra las fuentes, las mallas, el reparto de la textura y que
  los archivos del sitio sean los que salen del generador.
- `tests/e2e/guacamayas.spec.js`: posadas sobre lo que se dibuja, quietas, y cada especie con sus colores en pantalla.
- `tests/e2e/capturas-guacamayas.mjs`: bandadas y parejas en su sitio, con la misma cámara en la rama y en `main`.

En la consola, `lab.guacamayas.apurar()` hace salir una bandada y `lab.guacamayas.estado()` dice qué se está dibujando.

## Fuera de alcance

No hay sonido, ni nidos en los chaguaramos, ni bandadas grandes al atardecer (el sitio no tiene hora). Tampoco se posan en
los edificios con nombre: sus techos son modelos aparte y no pasan por el worker de las casas.
