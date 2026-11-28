"""Guardia del pipeline (`npm run datos` no corre en el CI): los tejados de los hitos de hoy, los mismos
triángulos que `techosDeHitos` (tools/manzanas-completas.mjs) le pasa a `recortar`, se pueden unir en cada
época. Un hito nuevo cambia cómo GEOS reparte la unión en cascada, y eso basta para que caiga con una
TopologyException en un hito que nadie tocó (pasó con Las Mercedes al entrar el Cuartel San Carlos).

Necesita Node y las dependencias del sitio (three); sin ellas se salta, salvo en el CI, donde falla."""
import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest
from shapely.geometry import Polygon

from manzanas_completas import recortar_y_arbolar

RAIZ = Path(__file__).resolve().parents[3]
EPOCAS = [1, 2, 3, 4, 5, 6]
# El plano base (fuentes/derivados/1936/mosaico.json, que no viaja en git): mismas medidas que tests/unit.
PLANO = {'ancho': 18600, 'alto': 14800, 'metro': 0.5, 'plaza': [8968.2, 6839]}
GUION = """
import {techosDeHitos} from './tools/manzanas-completas.mjs'
const plano = JSON.parse(process.argv[1]), epocas = JSON.parse(process.argv[2])
process.stdout.write(JSON.stringify(Object.fromEntries(epocas.map((e) => [e, techosDeHitos(plano, e)]))))
"""


@pytest.fixture(scope='module')
def techos():
    falta = None
    if shutil.which('node') is None:
        falta = 'no hay node'
    elif not (RAIZ / 'node_modules' / 'three').exists():
        falta = 'faltan las dependencias del sitio (npm ci)'
    if falta:
        if os.environ.get('CI'):
            pytest.fail(f'La guardia de los tejados de los hitos no puede correr: {falta}')
        pytest.skip(falta)
    r = subprocess.run(['node', '--input-type=module', '-e', GUION, json.dumps(PLANO), json.dumps(EPOCAS)],
                       cwd=RAIZ, capture_output=True, text=True, timeout=300)
    assert r.returncode == 0, r.stderr
    return {int(e): poligonos for e, poligonos in json.loads(r.stdout).items()}


@pytest.mark.parametrize('epoca', EPOCAS)
def test_los_tejados_de_los_hitos_de_cada_epoca_se_pueden_unir(techos, epoca):
    assert len(techos[epoca]) > 1000
    # Sin manzanas, `recortar` solo une los tejados: es la línea que cayó en manzanas-1889.
    assert recortar_y_arbolar([], techos[epoca], PLANO['metro']) == []


def test_los_tejados_de_las_epocas_modernas_juntas_se_pueden_unir(techos):
    # tools/retiro-moderno.mjs protege de una vez los tejados de 1911, 1936 y 1946.
    from union_robusta import unir
    union = unir([Polygon(p) for e in (4, 5, 6) for p in techos[e]])
    assert union.is_valid and union.area > 0
