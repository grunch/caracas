"""Contrasta cruces al sur del Guaire sin escribir el calce ni mover vías (#270 y #274).

Desde la raíz: .venv/bin/python -m tools.geo.calce_valle
"""
import json
from pathlib import Path

import numpy as np

from tools.geo.calce import Calce

# Pares candidatos sobre los TIFF calzados y el mosaico, en px. No son GCP aprobados.
CRUCES = {
    1889: [(9558, 10170, 9638, 10124)],
    1911: [(9601, 9929, 9638, 10124), (9676, 10060, 9700, 10210), (9394, 9820, 9372, 9970)],
}


def ensayar(gcps, cruces, puntos, suavizado):
    """Reconstruye en el original los centros leídos y recalcula el error dejando uno fuera."""
    base = Calce.ajustar(gcps, .5, suavizado)
    nuevos = list(gcps)
    for x, y, x36, y36 in cruces:
        px, py = base.al_viejo(np.array([x]), np.array([y]))
        nuevos.append(dict(px=float(px[0]), py=float(py[0]), x36=x36, y36=y36, manual=True))
    prueba = Calce.ajustar(nuevos, .5, suavizado)
    origen = base.al_viejo(*np.asarray(puntos).T)
    resultado = np.column_stack(prueba.a_1936(*origen))
    return {
        'antes': base.residuos_m(), 'despues': prueba.residuos_m(),
        'residuos_m': prueba.errores_loo_m()[len(gcps):].round(2).tolist(),
        'estimaciones': resultado.round(1).tolist(),
    }


def main():
    raiz = Path(__file__).resolve().parents[2]
    atlas = json.loads((raiz / 'docs/evidencias/caminos-avenidas.json').read_text())
    etapas = next(t['etapas'] for t in atlas['tramos'] if t['id'] == 'camino:el-valle')
    for año, cruces in CRUCES.items():
        ruta, = (raiz / 'tools/geo/gcp').glob(f'calce-{año}-*.json')
        config = json.loads(ruta.read_text())
        eje = next(e['puntos'] for e in etapas if e['anio'] == año)
        informe = ensayar(config['gcps'], cruces, eje, config['suavizado'])
        print(año, json.dumps(informe, ensure_ascii=False))


if __name__ == '__main__':
    main()
