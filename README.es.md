# Caracas, de 1772 a 1946

[English](README.md) · **Español**

Un modelo en 3D de la Caracas histórica que corre en el navegador. Elige un año y mira crecer la ciudad, desde la
cuadrícula colonial de 1772 hasta el valle de 1946.

### [Abre el sitio → grunch.github.io/caracas](https://grunch.github.io/caracas/)

Abre **Gráficos** para elegir Automático, Bajo, Medio o Alto. Bajo recupera el aspecto base sin mover la cámara. Automático respeta el ahorro de datos. El panel indica si tu equipo limita el detalle. Consulta la [guía de calidad gráfica](docs/realismo/activacion.md).

[![El centro de Caracas en 1936, en color, con la línea de tiempo y los nombres de sus lugares](docs/capturas/readme/portada.webp)](https://grunch.github.io/caracas/)

La base es el plano de 1936 de la Dirección de Cartografía Nacional, tendido como una hoja de papel sobre el relieve
del valle y levantado en 3D manzana por manzana. Los planos de 1772, 1843, 1889 y 1911 están calzados sobre él: en
cada año anterior queda en pie solo lo que el plano de ese año ya dibujaba. Un plano posterior, hecho con fotos
aéreas tomadas en 1946, agrega lo que se construyó después.

## El mismo valle, cuatro momentos

| 1772 | 1889 |
|---|---|
| ![Caracas en 1772: la cuadrícula colonial rodeada de campo](docs/capturas/readme/1772.webp) | ![Caracas en 1889: la ciudad llena la cuadrícula y llega a las quebradas](docs/capturas/readme/1889.webp) |
| **1911** | **1946** |
| ![Caracas en 1911: manzanas nuevas al norte y al oeste](docs/capturas/readme/1911.webp) | ![Caracas en 1946: los barrios cubren los cerros y El Silencio está en pie en el centro](docs/capturas/readme/1946.webp) |

## Qué puedes hacer

| Camina por la Plaza Bolívar en 1911 | Maneja un Ford V8 en 1936 |
|---|---|
| ![La Plaza Bolívar a pie en 1911, con la estatua ecuestre y la Catedral](docs/capturas/readme/a-pie.webp) | ![Un Ford V8 verde en una calle junto a la Plaza Bolívar en 1936](docs/capturas/readme/manejar.webp) |

- **Viaja en el tiempo**: 1772, 1843, 1889, 1911, 1936 y 1946.
- **Recorre la ciudad** a pie, en avión o en un vehículo de la época, de la carreta de bueyes al Ford V8.
- **Busca a la caraqueña**, de esquina a esquina: prueba *de La Torre a Veroes*.
- **Abre la ficha de un lugar** para leer su historia en cada época y ver fotos viejas.
- **Superpón la ciudad de hoy**, con datos de OpenStreetMap.
- **Pasa del color a la tinta**, como en un grabado antiguo:

![La misma vista del centro en 1936, dibujada a tinta como un grabado](docs/capturas/readme/tinta.webp)

## Lo que es dato y lo que es reconstrucción

Las manzanas, lo edificado, los patios y los árboles de plazas y patios salen de los planos. Las alturas, las
fachadas y los techos no salen de ningún plano: son una reconstrucción hecha con las costumbres y las imágenes de
cada época. El reparto de cada manzana en casas también es una estimación. El «Acerca» del sitio (el botón **?**) lo
explica en detalle y lista cada fuente con su licencia.

## Cómo levantarlo en tu máquina

Necesitas Node 24 y GNU tar como `tar`. En Linux ya viene; en macOS, instala `gnu-tar` con Homebrew y pon su carpeta
`gnubin` en el `PATH`.

```sh
git clone https://github.com/grunch/caracas.git
cd caracas
npm install
npm run datos:bajar   # los datos del sitio (~120 MB), del release datos-* más nuevo
npm run dev
```

Los datos generados (`public/datos`, `public/plano`, `public/fotos`) **no van a git**. Sin `npm run datos:bajar`, el
sitio arranca pero no encuentra el plano. El script revisa el paquete antes de extraerlo y comprueba cada archivo
contra el sha256 de `public/datos/manifiesto.json`.

Para los tests de punta a punta, instala una vez el Chromium de Playwright:

```sh
npx playwright install --with-deps chromium
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Sitio estático en `dist/` |
| `npm test` | Tests unitarios (Vitest) |
| `npm run coverage` | Tests unitarios con cobertura |
| `npm run e2e` | Tests de punta a punta (Playwright) |
| `npm run datos:bajar` | Baja los datos del sitio del release más nuevo |
| `npm run datos` | Regenera los datos desde los escaneos originales (ver abajo) |
| `npm run datos:publicar` | Sube los datos regenerados como release nuevo (necesita `gh`) |
| `npm run catalogo` | Rehace el catálogo de mapas (`fuentes/catalogo.json`, `fuentes/CATALOGO.md`) |
| `npm run agentes -- estado` | Quién trabaja en qué, cuando hay varios agentes a la vez (ver `AGENTS.md`) |

## Cómo está hecho

- **`src/`**: la app, en Vite y three.js puro, sin frameworks. Un solo material hace casi todo en el shader: la ola
  que levanta la ciudad, el relieve, la tinta y el color, las fachadas y los techos.
- **`tools/`**: el pipeline offline en Node. Empaqueta la ciudad (`.pak`) y arma las teselas del plano, las fotos y
  los créditos.
- **`tools/geo/`**: el pipeline en Python. Une las dos hojas de 1936, detecta lo edificado, vectoriza las casas,
  calza los planos viejos y georreferencia todo (UTM 19N / WGS84). Detalles en
  [`tools/geo/README.md`](tools/geo/README.md).
- **`fuentes/`**: las fuentes, una carpeta por mapa o imagen, con su `ficha.json` (autor, institución, enlace y
  licencia). Los escaneos originales no van a git.
- **`specs/`**: qué se construye y cómo. El plan de tareas, con su estado, está en
  [`specs/07-plan-de-implementacion.md`](specs/07-plan-de-implementacion.md).

Para regenerar los datos desde cero necesitas los escaneos originales en `fuentes/` (cada `ficha.json` dice de dónde
bajarlos) y Python 3.12 con `tools/geo/requirements.txt` instalado en `.venv`. Los primeros pasos tardan minutos.

## Contribuir

Sirven los reportes de errores, los planos y fotos viejos y las historias de un lugar, siempre con su fuente. Para
empezar, [abre un issue](https://github.com/grunch/caracas/issues), y lee [CONTRIBUTING.md](CONTRIBUTING.md) antes de
mandar un pull request.

Si trabajas con agentes de IA, tienen que seguir [AGENTS.md](AGENTS.md), que incluye un
[protocolo para varios agentes a la vez](AGENTS.md#varios-agentes-a-la-vez).

## Créditos

Hecho por [@negrunch](https://x.com/negrunch) usando diferentes modelos de IA.

Está inspirado en [baires.mormon.garden](https://baires.mormon.garden), de @mormonnegro, que hizo lo mismo con el
Buenos Aires de 1867. Este sitio no copia su código: los [`specs/`](specs/README.md) describen la técnica vista desde
afuera y aquí se reimplementó para Caracas.

## Licencia

El código es software libre bajo la [GNU Affero General Public License, versión 3 o posterior](LICENSE)
(`AGPL-3.0-or-later`). Si publicas una versión modificada del sitio, tienes que ofrecer su código fuente a quienes la
usen.

Esa licencia cubre el código, no las fuentes. Los mapas, las fotos y los datos conservan la licencia de su origen,
anotada en su `ficha.json` dentro de `fuentes/mapas/`, `fuentes/imagenes/` y `fuentes/datos/`:

- los planos hasta 1911 y las fotos son de dominio público, sin derechos conocidos o de licencia libre;
- los planos de 1936 y 1946 vienen de fuentes que no declaran licencia: sus derechos están marcados como por
  verificar;
- las calles de hoy son © colaboradores de OpenStreetMap (ODbL);
- el relieve sale del Copernicus DEM (© DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, provisto bajo
  COPERNICUS por la Unión Europea y la ESA; todos los derechos reservados).
