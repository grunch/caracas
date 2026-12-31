# tools/estatua · el monumento a Bolívar

Arma el modelo del monumento de la Plaza Bolívar ([specs/19-estatua-bolivar.md](../../specs/19-estatua-bolivar.md)) y lo
reduce a lo que baja el sitio. Trabaja en `.cache/estatua/`, fuera de git.

| Archivo | Qué hace |
|---|---|
| `medidas.py` | las medidas del pedestal, tomadas de fotos calibradas |
| `pedestal.py`, `placa.py`, `escudo.py` | en Blender: gradas, dado y cornisas; inscripciones y placa del frente; escudo de atrás |
| `aligerar.py` | en Blender: tres versiones de cada pieza, el relieve fino horneado y cuánto cielo ve cada vértice |
| `empacar.py` | `src/estatua/{cerca,media}.pak`, `normales.webp` y `src/hitos/estatua-bolivar-malla.js` |

```sh
blender -b --python-exit-code 3 --python "$PWD/tools/estatua/aligerar.py" -- "$PWD/.cache/estatua" m5.npz   # minuto y medio
python tools/estatua/empacar.py .cache/estatua/web                                                          # numpy y OpenCV
```

Con el Blender de Flatpak, las rutas van completas. `aligerar.py` admite al final `cerca`, `media` o `lejos` para rehacer
solo una versión.

**Lo que no está en el repo:** la escultura densa (`m5.npz`, un millón de vértices), los relieves del yelmo y las
guirnaldas (`*-relieve.npz`) y la letra (`RobotoSlab-Bold.ttf`, Apache 2.0). La escultura se ajustó en una serie de pruebas
sobre fotos, varias de ellas privadas del responsable, y no se regenera con un comando. Por eso los archivos que baja el
sitio sí van en git, como los de las guacamayas: son parte del código que los dibuja, `npm run datos` no los toca y no
viajan en el release.

Después de rehacerlos: `npx vitest run tests/unit/estatua` y `.venv/bin/python -m pytest tools/geo/tests/test_estatua.py -q`.
