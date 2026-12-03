# Campos de suelo en el nivel liviano: antes y después del #477

Las dos imágenes son el mismo recorte (480×360 px, el centro de la vista a 1:1) de la misma captura de
**1772, en color y en nivel liviano**, en `main` `1bc80d40` y en la rama del arreglo del
[#477](https://github.com/grunch/caracas/issues/477).

En `main`, el nivel liviano baja `plano/suelo-manzanas-2k.webp` (396 442 bytes); en la rama baja
`plano/suelo-manzanas.webp` (371 392), que es **más chico y de más resolución**, porque el `-2k` de ese campo
engordaba un 6,7 % al remuestrearlo.

## Cómo se sacaron

```sh
npm run build && npx vite preview --port <libre> --strictPort
node tests/e2e/capturas-campos.mjs http://localhost:<libre>/ <carpeta>
```

En cada lado con sus propios datos: los del release `datos-2026-12-01-1bc80d4` para `main`
(`npm run datos:bajar`) y los que genera `node tools/campos-webp.mjs` para la rama. Equipo: RTX 2060,
Chromium 1280×800.

## Qué cambia, medido subpíxel a subpíxel

Las seis épocas, comparando las capturas enteras de 1280×800:

| Época | Subpíxeles distintos | Diferencia máxima |
|---|---:|---:|
| 1772 | 93 254 de 3 072 000 (3,04 %) | 54/255 |
| 1843 | 120 240 (3,91 %) | 56/255 |
| 1889 | 133 131 (4,33 %) | 60/255 |
| 1911 | 0 | 0 |
| 1936 | 0 | 0 |
| 1946 | 0 | 0 |

Las tres primeras usan `suelo-manzanas` (el campo que cambia de variante) y las tres últimas,
`suelo-manzanas-modernas`, cuyo `-2k` sí ahorra y se conserva: por eso salen **idénticas byte a byte**.

**A ojo, en este recorte, las dos imágenes se ven iguales**: la diferencia es el borde del verde de patios y
solares, calculado desde un campo de distancia de 2244×1569 en vez de uno de 2048×1432. No se presenta como
una mejora visible; se presenta como lo que es, 25 050 bytes menos y algo más de precisión.
