"""Palo Grande en 1891 (#273): ¿qué edificio de cada plano calzado puede ser una de las instalaciones del informe?

El informe del Gran Ferrocarril al Ministerio de Obras Públicas del 15 de mayo de 1891 (L. Schiricke y L. A. Müller,
reproducido en *Estadística del Estado Miranda*, pp. 268–272) da, en la p. 270, cuatro instalaciones de Palo Grande
en condiciones de funcionar con su largo y su ancho, y ninguna posición. Este paso mide los edificios que dibujan los
planos de 1911 (Razetti), 1936 y 1946 (DCN) en el patio de Palo Grande y los compara con esas cuatro medidas.

- Un edificio es la mancha de color de relleno de su plano (el rojo de Razetti, el ocre del DCN de 1936, el amarillo
  del de 1946) dentro del recorte del patio, medida con su rectángulo mínimo y sumándole el contorno negro que la
  rodea (medio a cada lado: el borde del edificio es la mitad de la línea). El contorno se midió en un perfil de
  cada plano: unos 3 m en 1911 y 1 m en 1936 y en 1946.
- Solo se comparan las manchas rectangulares (relleno de su rectángulo ≥ 0,75): una L o un grupo de cuerpos
  pegados no es un galpón de largo por ancho.
- El desvío es el mayor de los dos lados, relativo a la medida de 1891. Hasta el 15 % es «candidato»; hasta el
  25 %, «parecido»; más, no se lista. El 15 % cubre el contorno de 3 m de Razetti en un ancho de 16 a 20 m.
- Un candidato no prueba que sea ese edificio: el informe no da posición, y entre 1891 y cada plano el patio pudo
  cambiar. Tampoco da alturas: nada de esto levanta un volumen.

Uso: .venv/bin/python tools/geo/ferrocarriles_palo_grande.py [--datos <raíz con fuentes/>] [--png <carpeta>]
Escribe «paloGrande1891» en docs/ferrocarriles-georreferencia.json.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
METRO = 0.5  # metros por píxel del mosaico de 1936

INSTALACIONES_1891 = (
    dict(id='taller', nombre='Taller de reparaciones, equipado para 14 locomotoras', largo_m=34, ancho_m=20),
    dict(id='almacen', nombre='Almacén principal de materiales', largo_m=30, ancho_m=10),
    dict(id='cobertizo-locomotoras', nombre='Cobertizo de locomotoras', largo_m=30, ancho_m=16),
    dict(id='almacen-mercancias', nombre='Gran almacén de mercancías', largo_m=100, ancho_m=18),
)

# el patio de Palo Grande, con los edificios que lo rodean (píxeles del mosaico): x1, y1, x2, y2
RECORTE = (4250, 8380, 5150, 8900)
CONTORNO_M = {1911: 3.0, 1936: 1.0, 1946: 1.0}
RELLENO_MINIMO = 0.75
CANDIDATO, PARECIDO = 0.15, 0.25
MINIMO_M2 = 75


def desvio(medida, documentada):
    """El mayor desvío relativo de los dos lados, con largo y ancho ordenados en las dos."""
    a, b = sorted(medida, reverse=True), sorted(documentada, reverse=True)
    return max(abs(a[0] - b[0]) / b[0], abs(a[1] - b[1]) / b[1])


def veredicto(d):
    if d <= CANDIDATO:
        return 'candidato'
    if d <= PARECIDO:
        return 'parecido'
    return None


def manchas(mascara, origen, contorno_m, minimo_m2=MINIMO_M2):
    """Cada componente de la máscara (píxeles del recorte que empieza en `origen`, del mosaico) con su rectángulo
    mínimo en metros, el contorno sumado."""
    import cv2
    from skimage.measure import label, regionprops
    salida = []
    for reg in regionprops(label(mascara)):
        if reg.area * METRO * METRO < minimo_m2:
            continue
        ys, xs = np.nonzero(reg.image)
        pts = np.stack([xs + reg.bbox[1], ys + reg.bbox[0]], 1).astype(np.float32)
        (cx, cy), (w, h), angulo = cv2.minAreaRect(pts)
        # minAreaRect mide de centro a centro de píxel: se suma uno para llegar a los bordes
        w, h = w + 1, h + 1
        if w < h:  # el largo va primero: el ángulo gira con él, para que la caja se pueda redibujar igual
            w, h, angulo = h, w, angulo + 90
        salida.append(dict(
            centro=[int(np.floor(cx + origen[0] + 0.5)), int(np.floor(cy + origen[1] + 0.5))],
            largo_m=round(w * METRO + contorno_m, 1),
            ancho_m=round(h * METRO + contorno_m, 1),
            area_m2=round(reg.area * METRO * METRO),
            relleno=round(reg.area / (w * h), 2),
            angulo=round(float(angulo), 1),
        ))
    return sorted(salida, key=lambda m: (m['centro'][1], m['centro'][0]))


def emparejar(lista, instalaciones):
    """Por instalación, las manchas rectangulares candidatas o parecidas, de menor a mayor desvío."""
    salida = {}
    for inst in instalaciones:
        filas = []
        for m in lista:
            if m['relleno'] < RELLENO_MINIMO:
                continue
            d = desvio((m['largo_m'], m['ancho_m']), (inst['largo_m'], inst['ancho_m']))
            v = veredicto(d)
            if v:
                filas.append(dict(centro=m['centro'], largo_m=m['largo_m'], ancho_m=m['ancho_m'],
                                  desvio=round(d, 3), veredicto=v))
        salida[inst['id']] = sorted(filas, key=lambda f: f['desvio'])
    return salida


def mascara_de(rgb, anio):
    """El color de relleno de los edificios de cada plano (umbrales leídos en el patio de Palo Grande)."""
    from skimage.morphology import closing, disk, opening, remove_small_holes
    r, g, b = (rgb[..., k].astype(int) for k in range(3))
    if anio == 1911:
        m = (r > 120) & (g < 90) & (b < 100) & (r - g > 60)  # el rojo de los edificios de Razetti
    elif anio == 1936:
        m = (r > 235) & (g > 205) & (g < 248) & (b > 150) & (b < 220) & (r - b > 30)  # el ocre del DCN
    else:
        m = (r > 225) & (g > 210) & (b < 205) & (r - b > 40)  # el amarillo del DCN de 1946
    m = remove_small_holes(closing(m, disk(3)), max_size=400)  # las letras y los puntos de la trama
    return opening(m, disk(1))


def leer(anio, datos, recorte=RECORTE):
    """El recorte de cada plano calzado, en píxeles del mosaico."""
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = None
    x1, y1, x2, y2 = recorte
    if anio == 1936:
        im = Image.open(datos / 'fuentes/derivados/1936/mosaico.tif')
        return np.asarray(im.crop(recorte).convert('RGB'))
    if anio == 1911:
        info = json.loads((datos / 'fuentes/derivados/1911/calzado.json').read_text())
        x0, y0 = info['recorte'][:2]
        im = Image.open(datos / 'fuentes/derivados/1911/calzado.tif')
        return np.asarray(im.crop((x1 - x0, y1 - y0, x2 - x0, y2 - y0)).convert('RGB'))
    import mapa_1946  # noqa: PLC0415 (trae cv2: solo para 1946)
    calce = mapa_1946.calibrar()
    xx, yy = np.meshgrid(np.arange(x1, x2, dtype=float), np.arange(y1, y2, dtype=float))
    px, py = (np.asarray(v).reshape(xx.shape) for v in calce.al_viejo(xx.ravel(), yy.ravel()))
    caja = (int(px.min()) - 2, int(py.min()) - 2, int(px.max()) + 3, int(py.max()) + 3)
    original = np.asarray(Image.open(datos / f'fuentes/mapas/{mapa_1946.FUENTE}/original.tif')
                          .convert('RGB').crop(caja))
    i = np.clip(np.round(px - caja[0]).astype(int), 0, original.shape[1] - 1)
    j = np.clip(np.round(py - caja[1]).astype(int), 0, original.shape[0] - 1)
    return original[j, i]


def dibujar(rgb, lista, ruta):
    """El recorte con el rectángulo de cada mancha medida, para revisar la lectura a ojo."""
    import cv2
    im = np.ascontiguousarray(rgb[..., ::-1])
    for m in lista:
        cx, cy = m['centro'][0] - RECORTE[0], m['centro'][1] - RECORTE[1]
        caja = cv2.boxPoints(((cx, cy), (m['largo_m'] / METRO, m['ancho_m'] / METRO), m['angulo']))
        color = (0, 160, 0) if m['relleno'] >= RELLENO_MINIMO else (0, 0, 220)
        cv2.polylines(im, [np.round(caja).astype(np.int32)], True, color, 1)
    cv2.imwrite(str(ruta), im)


def principal(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--datos', type=Path, default=RAIZ, help='raíz con fuentes/derivados y fuentes/mapas')
    ap.add_argument('--png', type=Path, help='carpeta para los recortes con las manchas medidas')
    a = ap.parse_args(argv)
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    planos = {}
    for anio in (1911, 1936, 1946):
        rgb = leer(anio, a.datos)
        lista = manchas(mascara_de(rgb, anio), RECORTE[:2], CONTORNO_M[anio])
        if a.png:
            a.png.mkdir(parents=True, exist_ok=True)
            dibujar(rgb, lista, a.png / f'palo-grande-{anio}.png')
        planos[str(anio)] = dict(contorno_m=CONTORNO_M[anio], manchas=lista,
                                 candidatos=emparejar(lista, INSTALACIONES_1891))
    ruta = RAIZ / 'docs/ferrocarriles-georreferencia.json'
    doc = json.loads(ruta.read_text(encoding='utf-8'))
    doc['paloGrande1891'] = dict(
        que='Las cuatro instalaciones de Palo Grande con medidas del informe del Gran Ferrocarril de 1891 '
            '(L. Schiricke y L. A. Müller, Estadística del Estado Miranda, p. 270, según el comentario del '
            '4-12-2026 en #273: no se cotejó en el original) contra los edificios que dibuja cada plano calzado '
            'en el patio de Palo Grande. Lo escribe tools/geo/ferrocarriles_palo_grande.py.',
        metodo=f'Manchas del color de relleno de cada plano en el recorte {list(RECORTE)} (píxeles del mosaico), '
               'medidas con su rectángulo mínimo más el contorno (medio a cada lado). Solo las rectangulares '
               f'(relleno ≥ {RELLENO_MINIMO}). Desvío: el mayor de los dos lados, relativo a 1891; candidato hasta '
               f'{CANDIDATO:.0%}, parecido hasta {PARECIDO:.0%}. Un candidato no prueba la identidad: el informe '
               'no da posiciones ni alturas.',
        instalaciones=list(INSTALACIONES_1891),
        planos=planos,
    )
    ruta.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for anio, p in planos.items():
        for inst, filas in p['candidatos'].items():
            print(anio, inst, [(f['centro'], f['largo_m'], f['ancho_m'], f['veredicto']) for f in filas])


if __name__ == '__main__':
    principal()
