# Caracas, 1772 to 1946

**English** · [Español](README.es.md)

A 3D model of historical Caracas that runs in the browser. Pick a year and watch the city grow, from the colonial
grid of 1772 to the valley of 1946.

### [Open the site → grunch.github.io/caracas](https://grunch.github.io/caracas/)

Open **Gráficos** to choose Automático (automatic), Bajo (low), Medio (medium) or Alto (high). Bajo restores the base view and keeps your camera in place. Automático respects data saver. The panel shows when your device limits detail. See the [graphics guide in Spanish](docs/realismo/activacion.md).

[![Downtown Caracas in 1936, in color, with the timeline and the names of its landmarks](docs/capturas/readme/portada.webp)](https://grunch.github.io/caracas/)

The base is the 1936 map by Venezuela's Dirección de Cartografía Nacional, laid like a sheet of paper over the
relief of the valley and raised in 3D block by block. The maps of 1772, 1843, 1889 and 1911 are aligned to it, so
each earlier year keeps only what that year's map already showed. A later map, made from aerial photos taken in
1946, adds what was built next.

## The same valley, four moments

| 1772 | 1889 |
|---|---|
| ![Caracas in 1772: the colonial grid surrounded by fields](docs/capturas/readme/1772.webp) | ![Caracas in 1889: the city fills the grid and reaches the ravines](docs/capturas/readme/1889.webp) |
| **1911** | **1946** |
| ![Caracas in 1911: new blocks to the north and west](docs/capturas/readme/1911.webp) | ![Caracas in 1946: neighborhoods cover the hills and El Silencio stands in the center](docs/capturas/readme/1946.webp) |

## What you can do

| Walk through Plaza Bolívar in 1911 | Drive a Ford V8 in 1936 |
|---|---|
| ![Plaza Bolívar at street level in 1911, with the equestrian statue and the Cathedral](docs/capturas/readme/a-pie.webp) | ![A green Ford V8 on a street next to Plaza Bolívar in 1936](docs/capturas/readme/manejar.webp) |

- **Travel through time**: 1772, 1843, 1889, 1911, 1936 and 1946.
- **Get around** on foot, by plane or in a vehicle of the period, from an ox cart to a Ford V8.
- **Search the Caracas way**, from corner to corner: try *de La Torre a Veroes*.
- **Open a landmark** to read its history in each period and see old photos.
- **Overlay today's city**, with data from OpenStreetMap.
- **Switch between color and ink**, the look of an old engraving:

![The same view of downtown in 1936, drawn in ink like an engraving](docs/capturas/readme/tinta.webp)

The site's interface is in Spanish.

## What is data and what is reconstruction

The blocks, the built areas, the courtyards and the trees in plazas and courtyards come from the maps. Heights,
facades and roofs do not appear on any map: they are a reconstruction based on the customs and images of each
period. How each block is divided into houses is also an estimate. The site's «Acerca» panel (the **?** button)
explains this in detail and lists every source with its license.

## Run it locally

You need Node 24 and GNU tar available as `tar`. Linux already has it; on macOS, install `gnu-tar` with Homebrew
and add its `gnubin` folder to your `PATH`.

```sh
git clone https://github.com/grunch/caracas.git
cd caracas
npm install
npm run datos:bajar   # the site's data (~120 MB), from the newest datos-* release
npm run dev
```

The generated data (`public/datos`, `public/plano`, `public/fotos`) is **not in git**. Without
`npm run datos:bajar` the site starts but cannot find the map. The script inspects the package before extracting it
and checks every file against the sha256 in `public/datos/manifiesto.json`.

To run the end-to-end tests, install Playwright's Chromium once:

```sh
npx playwright install --with-deps chromium
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server (Vite) |
| `npm run build` | Static site in `dist/` |
| `npm test` | Unit tests (Vitest) |
| `npm run coverage` | Unit tests with coverage |
| `npm run e2e` | End-to-end tests (Playwright) |
| `npm run datos:bajar` | Downloads the site's data from the newest release |
| `npm run datos` | Regenerates the data from the original scans (see below) |
| `npm run datos:publicar` | Uploads the regenerated data as a new release (needs `gh`) |
| `npm run catalogo` | Rebuilds the map catalog (`fuentes/catalogo.json`, `fuentes/CATALOGO.md`) |
| `npm run agentes -- estado` | Shows who is working on what when several agents run at once (see `AGENTS.md`) |

## How it is built

The code, comments and documentation are in Spanish.

- **`src/`**: the app, in Vite and plain three.js, with no framework. A single material does most of the work in the
  shader: the wave that raises the city, the relief, ink and color, facades and roofs.
- **`tools/`**: the offline pipeline in Node. It packs the city (`.pak`) and builds the map tiles, the photos and
  the credits.
- **`tools/geo/`**: the Python pipeline. It joins the two sheets of the 1936 map, detects what was built,
  vectorizes the houses, aligns the older maps and georeferences everything (UTM 19N / WGS84). See
  [`tools/geo/README.md`](tools/geo/README.md).
- **`fuentes/`**: the sources, one folder per map or image, each with a `ficha.json` (author, institution, link and
  license). The original scans are not in git.
- **`specs/`**: what is being built and how. The task list and its status are in
  [`specs/07-plan-de-implementacion.md`](specs/07-plan-de-implementacion.md).

To regenerate the data from scratch you need the original scans in `fuentes/` (each `ficha.json` says where to get
them) and Python 3.12 with `tools/geo/requirements.txt` installed in `.venv`. The first steps take minutes.

## Contributing

Bug reports, old maps, photos and stories about a place are all welcome, always with their source.
[Open an issue](https://github.com/grunch/caracas/issues) to start, and read [CONTRIBUTING.md](CONTRIBUTING.md)
before sending a pull request.

If you work with AI agents, they must follow [AGENTS.md](AGENTS.md), which includes a
[protocol for several agents working at once](AGENTS.md#varios-agentes-a-la-vez).

## Credits

Made by [@negrunch](https://x.com/negrunch) using different AI models.

Inspired by [baires.mormon.garden](https://baires.mormon.garden), by @mormonnegro, which did the same for the Buenos
Aires of 1867. This site does not copy its code: the [`specs/`](specs/README.md) describe the technique as seen from
the outside, and it was reimplemented here for Caracas.

## License

The code is free software under the [GNU Affero General Public License, version 3 or later](LICENSE)
(`AGPL-3.0-or-later`). If you publish a modified version of the site, you must offer its source code to the people
who use it.

That license covers the code, not the sources. Maps, photos and data keep the license of their origin, recorded in
their `ficha.json` under `fuentes/mapas/`, `fuentes/imagenes/` and `fuentes/datos/`:

- the maps up to 1911 and the photos are in the public domain, have no known copyright or carry a free license;
- the 1936 and 1946 maps come from sources that declare no license, so their rights are marked as pending
  verification;
- today's streets are © OpenStreetMap contributors (ODbL);
- the relief comes from the Copernicus DEM (© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018,
  provided under COPERNICUS by the European Union and ESA; all rights reserved).
