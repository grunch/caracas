# tools/estatua · el monumento a Bolívar

Arma el modelo del monumento de la Plaza Bolívar ([specs/19-estatua-bolivar.md](../../specs/19-estatua-bolivar.md)) y lo
reduce a lo que baja el sitio. Trabaja en `.cache/estatua/`, fuera de git.

| Archivo | Qué hace |
|---|---|
| `medidas.py` | las medidas del pedestal, tomadas de fotos calibradas |
| `escudo-1836.json` | qué escudo lleva el pedestal por detrás en cada época, con qué certeza y según qué fuentes; de aquí salen los textos y las espigas, y los tests comprueban que cada figura quede del lado que dice |
| `blason.py`, `cinta.py` | la chapa con sus cuarteles y las cintas de ese escudo; no necesitan Blender, y por eso se prueban solos |
| `pedestal.py`, `placa.py`, `escudo.py` | en Blender: gradas, dado y cornisas; inscripciones y placa del frente; el escudo armado, con sus ramos y cornucopias |
| `aligerar.py` | en Blender: tres versiones de cada pieza, el relieve fino horneado y cuánto cielo ve cada vértice |
| `empacar.py` | `src/estatua/{cerca,media}.pak`, `normales.webp` y `src/hitos/estatua-bolivar-malla.js` |

```sh
# 1. Las mallas. Una de las dos: todo (minuto y medio)…
blender -b --python-exit-code 3 --python "$PWD/tools/estatua/aligerar.py" -- "$PWD/.cache/estatua" m5.npz
# …o solo el pedestal, sin tocar la escultura (15 s)
blender -b --python-exit-code 3 --python "$PWD/tools/estatua/aligerar.py" -- "$PWD/.cache/estatua" pedestal
# 2. Los archivos del sitio (numpy y OpenCV)
python tools/estatua/empacar.py .cache/estatua/web
```

Con el Blender de Flatpak, las rutas van completas. `aligerar.py` admite al final `cerca`, `media` o `lejos` para rehacer
solo una versión. Con `pedestal` en vez del `.npz`, la escultura reducida que ya está en `.cache/estatua/web/` no cambia: solo le da
sombra al pedestal. Ni sus normales ni la silueta lejana se tocan, y `empacar.py` las deja iguales byte por byte. Los `.pak`
no se repiten byte a byte: en los relieves del frente cambian unas decenas de triángulos de una corrida a otra. El escudo de
atrás sale siempre igual. Para usar `pedestal` tienen que estar en `.cache/estatua/web/` los cuatro archivos que deja la corrida
con la escultura: `cerca-estatua.npz`, `media-estatua.npz`, `lejos-estatua.npz` y `normales.png`. Si falta alguno de los que usa,
cada guion avisa antes de escribir nada.

**Lo que no está en el repo:** la escultura densa (`m5.npz`, un millón de vértices), los relieves del yelmo y las
guirnaldas (`*-relieve.npz`) y la letra (`RobotoSlab-Bold.ttf`, Apache 2.0). La escultura se ajustó en una serie de pruebas
sobre fotos, varias de ellas privadas del responsable, y no se regenera con un comando. Por eso los archivos que baja el
sitio sí van en git, como los de las guacamayas: son parte del código que los dibuja, `npm run datos` no los toca y no
viajan en el release.

Después de rehacerlos: `npx vitest run tests/unit/estatua tests/unit/escudo-1836` y
`.venv/bin/python -m pytest tools/geo/tests/test_estatua.py tools/geo/tests/test_blason.py tools/geo/tests/test_cinta.py -q`.
La prueba de Vitest cuenta las espigas y las letras en la malla que baja el sitio.
