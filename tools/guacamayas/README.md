# tools/guacamayas · el ave

Genera el modelo de las guacamayas del sitio ([specs/18-guacamayas.md](../../specs/18-guacamayas.md)): la malla en vuelo y
posada, el esqueleto y las dos texturas. Desde la raíz del repo, con el entorno de Python de `tools/geo/requirements.txt`:

```sh
.venv/bin/python tools/guacamayas/generar.py     # unos 7 s
```

Escribe `guacamaya.pak`, `esqueleto-datos.js`, `detalle.webp` y `colores.webp` en `src/guacamayas/`. El azar lleva semilla:
con el mismo código sale siempre lo mismo. Los bytes, en cambio, pueden variar con otra versión de Python o de OpenCV (la
cabecera de gzip trae el sistema, y las texturas se comprimen): por eso el test compara el contenido y no los archivos.

Estos archivos sí van en git (250 kB). No son datos de la ciudad: no salen de ningún plano, `npm run datos` no los toca y no
viajan en el release. Son parte del código que los dibuja, y un test comprueba que coincidan con lo que da el generador.

## Los pasos

| Archivo | Qué hace |
|---|---|
| `anatomia.py` | las medidas y el esqueleto: de aquí sale todo lo demás |
| `curvas.py`, `malla.py` | curvas, superficies y la malla que se arma por piezas |
| `plumas.py` | una pluma: contorno, curvatura y su tira de triángulos |
| `vuelo.py`, `posada.py` | las dos posturas, cada una con dos niveles de detalle |
| `atlas.py` | qué rectángulo de la textura le toca a cada parte |
| `pintura.py`, `plumaje.py` | el plumaje, pluma por pluma |
| `especies.py` | los colores y el tamaño de las cuatro especies |
| `texturas.py`, `exportar.py` | lo que se lleva el sitio |

## Cambiar algo

- **Un color:** `especies.py`. Cada zona del ave tiene el suyo.
- **Una medida:** `anatomia.py`. Los tests la comparan con las fuentes de la especificación.
- **Otra especie:** una entrada más en `especies.py`. La textura de color es de 2 × 2: con cinco hay que agrandarla en
  `texturas.py` y en `src/guacamayas/material.js`, y darle su parte en `REPARTO` (`src/guacamayas/perchas.js`).

Después, volver a generar y correr `.venv/bin/python -m pytest tools/geo/tests/test_guacamayas.py -q`.

## Verla en Blender

Para compararla con las fotos de referencia (el sitio no usa nada de esto):

```sh
.venv/bin/python tools/guacamayas/generar.py --blender /tmp/ave
blender -b --factory-startup --python tools/guacamayas/vistas.py -- \
  /tmp/ave/posada.npz /tmp/ave/azul.png posada,posada_cabeza /tmp/ave/color-ararauna.png /tmp/ave/detalle.png
```
