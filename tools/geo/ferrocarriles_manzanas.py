"""Mide las vías de los patios ferroviarios de #273 contra las manzanas de cada época (specs/13, R13).

Uso: .venv/bin/python tools/geo/ferrocarriles_manzanas.py [clave…]
Con claves (por ejemplo `la-guaira-fuera-1911`), recalcula solo esas filas de «medicion» y deja las demás como están.
Lee las lecturas de src/hitos/datos/ferrocarriles-vias.js, de src/hitos/datos/ferrocarriles-vias-1889.js y de
src/hitos/datos/ferrocarriles-vias-1911.js (las vías de 1889 y 1911 fuera de los patios, que se miden como
`<línea>-fuera-1889` y `<línea>-fuera-1911`) (el bloque `LECTURAS`, que es JSON), arma el lecho de cada
vía con el mismo ancho que el sitio (2,5 m, src/hitos/datos/ferrocarriles.js) y escribe en
docs/ferrocarriles-georreferencia.json la clave «medicion»: por patio y plano, el largo de vía, el área del lecho y lo
que pisa de las manzanas de cada época en que se dibuja (los informes de retiro, fuentes/derivados/retiro<año>/) y la
mediana de la distancia de las vías de 1889 y 1911 a las de 1936 (`aLaDe1936M`); y la clave «planos», con el recorte
y los residuos de cada calce. El resto del dossier queda como está.
"""
import json
import re
import sys
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parents[2]
VIAS_JS = RAIZ / 'src/hitos/datos/ferrocarriles-vias.js'
VIAS_1889_JS = RAIZ / 'src/hitos/datos/ferrocarriles-vias-1889.js'
VIAS_1911_JS = RAIZ / 'src/hitos/datos/ferrocarriles-vias-1911.js'
DOSSIER = RAIZ / 'docs/ferrocarriles-georreferencia.json'
METRO = 0.5
ANCHO_LECHO_M = 2.5
# en qué épocas se dibuja cada plano leído: el de 1936 sigue en 1946 (src/hitos/datos/ferrocarriles.js)
EPOCAS_DE_PLANO = {'1889': (1889,), '1911': (1911,), '1936': (1936, 1946)}
MINIMO_M2 = 1.0  # lo que pisa menos de un metro cuadrado de una manzana no se lista


def leer_lecturas(texto):
    """El bloque `const LECTURAS = {…} // fin de las lecturas` del módulo, como dict."""
    m = re.search(r'const LECTURAS = (\{.*?\}) // fin de las lecturas', texto, re.S)
    if not m:
        raise ValueError('no encuentro el bloque LECTURAS')
    return json.loads(m.group(1))


def todas_las_lecturas():
    """Las vías de los patios por plano y, como `<línea>-fuera`, las de 1889 y 1911 fuera de los patios, por plano."""
    lecturas = leer_lecturas(VIAS_JS.read_text())
    fuera = {}
    for plano, modulo in (('1889', VIAS_1889_JS), ('1911', VIAS_1911_JS)):
        for linea, vias in leer_lecturas(modulo.read_text()).items():
            fuera[f'{linea}-fuera'] = {**fuera.get(f'{linea}-fuera', {}), plano: vias}
    return {**lecturas, **fuera}


def largo_m(vias):
    return sum(LineString(v).length for v in vias) * METRO


def lecho(vias, ancho_m=ANCHO_LECHO_M):
    """La unión de los lechos (en píxeles del mosaico): cada vía, una tira de `ancho_m` con puntas rectas e ingletes."""
    medio = ancho_m / 2 / METRO
    return unary_union([LineString(v).buffer(medio, cap_style='flat', join_style='mitre', mitre_limit=2.0) for v in vias])


def pisadas(geom, manzanas):
    """Por manzana (id, polígono), el área común con la geometría en m² y la fracción de la manzana, de mayor a menor."""
    filas = []
    for ident, poligono in manzanas:
        comun = poligono.intersection(geom).area * METRO ** 2
        if comun >= MINIMO_M2:
            filas.append({'manzana': ident, 'm2': round(comun), 'deLaManzana': round(comun / (poligono.area * METRO ** 2), 3)})
    return sorted(filas, key=lambda f: -f['m2'])


def corrimiento_m(vias, referencia):
    """La mediana de la distancia (m) de cada vértice de `vias` a la vía más cercana de `referencia`."""
    from statistics import median
    ref = unary_union([LineString(v) for v in referencia])
    return round(median(ref.distance(Point(p)) for v in vias for p in v) * METRO, 1)


def manzanas_de(anio):
    informe = json.loads((RAIZ / f'fuentes/derivados/retiro{anio}/manzanas-{anio}-informe.json').read_text())
    return [(m['id'], Polygon(m.get('limite') or m['poligono']).buffer(0)) for m in informe['manzanas']]


def planos():
    salida = {}
    for anio in (1889, 1911, 1946):
        info = json.loads((RAIZ / f'fuentes/derivados/{anio}/calzado.json').read_text())
        residuos = info.get('residuos_m') or info.get('residuos')
        salida[str(anio)] = {'plano': info['plano'], 'recorte': info['recorte'],
                             'residuoRmsM': residuos['rms'], 'residuoP90M': residuos['p90']}
    salida['1936'] = {'plano': '1936-archiveorg-plano-de-caracas-dcn', 'recorte': [0, 0, 18600, 14800],
                      'residuoRmsM': 0, 'residuoP90M': 0}
    return salida


def main(claves=()):
    lecturas = todas_las_lecturas()
    dossier = json.loads(DOSSIER.read_text()) if DOSSIER.exists() else {}
    cache, medicion = {}, dict(dossier.get('medicion', {})) if claves else {}
    for patio, por_plano in lecturas.items():
        for plano, vias in por_plano.items():
            if claves and f'{patio}-{plano}' not in claves:
                continue
            geom = lecho(vias)
            fila = {'vias': len(vias), 'largoM': round(largo_m(vias)), 'lechoM2': round(geom.area * METRO ** 2), 'pisa': {}}
            for epoca in EPOCAS_DE_PLANO[plano]:
                if epoca not in cache:
                    cache[epoca] = manzanas_de(epoca)
                filas = pisadas(geom, cache[epoca])
                fila['pisa'][str(epoca)] = {'m2': sum(f['m2'] for f in filas), 'manzanas': filas}
            if plano != '1936' and '1936' in por_plano:
                fila['aLaDe1936M'] = corrimiento_m(vias, por_plano['1936'])
            medicion[f'{patio}-{plano}'] = fila
    dossier['planos'] = planos()
    dossier['medicion'] = medicion
    DOSSIER.write_text(json.dumps(dossier, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: {'largoM': v['largoM'], 'pisa': {e: p['m2'] for e, p in v['pisa'].items()}} for k, v in medicion.items()},
                     ensure_ascii=False))


if __name__ == '__main__':
    main(tuple(sys.argv[1:]))
