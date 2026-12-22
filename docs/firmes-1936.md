# Material de las calles por esquina en 1936 y 1946

La [recopilación de obras públicas de 1919](https://benemeritojuanvicentegomez.blogspot.com/2015/03/obras-publicas-del-gral-juan-vicente.html) distingue el concreto del empedrado. Es una fuente secundaria favorable al gobierno de la época, pendiente de cotejo con las memorias originales. Se toman los nombres de sus extremos y se cruzan con el [callejero](../tools/geo/esquinas/1936-esquinas.json) del [plano DCN de 1936](https://archive.org/details/WCWdb_18053).

El material anterior se prolonga por hipótesis. Los planos no documentan la duración del pavimento. Cada entrada de `OBRAS_1919` en [pavimentos.js](../src/graficos/pavimentos.js) identifica la fuente, las dos esquinas y la porción de eje utilizada. Las bandas ocupan el centro libre de cuatro metros, sin atribuir ese ancho histórico a la calle entera. Las juntas y el tamaño de la piedra son estimaciones gráficas.

| Esquinas | Ejes del paquete de diciembre | Material inferido | Cortes |
|---|---|---|---|
| El Coliseo a Corazón de Jesús | 1431 y parte del 1513 | Concreto | 1936 y 1946 |
| Corazón de Jesús a Perico | 1513, 1539 y 1597 | Concreto | 1936 y 1946 |
| Perico a San Lázaro | 1609 y 1602 | Concreto | 1936 y 1946 |
| San Roque a El Rosario | 1489 | Concreto | 1936 y 1946 |
| Maderero a Puente Nuevo | Parte del 886 | Concreto | 1936 y 1946 |
| Aserradero a El Silencio | 913 | Empedrado | 1936 |

Por la [reurbanización de El Silencio](../src/hitos/datos/el-silencio.js) el fragmento de Aserradero se limita a 1936. En los tramos cortos se termina en el último núcleo reconocible. Se omite un pequeño retroceso en el cruce del 1513. Quedan sin trasladar las menciones de El Sordo y Quebrada Gorda, sin identificación suficiente, y las conexiones con San Martín, cuya esquina falta verificar. Tampoco se deduce asfalto por el aspecto liso de las fotos.
