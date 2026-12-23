import sys
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon, box
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from mapa_1946 import mascara_edificado, casas_de_contorno, conservar_y_ampliar

def test_color_no_confunde_parques_agua_y_curvas_con_manzanas():
    # RGB: amarillo manzana, parque verde, agua azul, curva rojiza, papel.
    rgb=np.array([[[245,230,180],[220,240,120],[175,220,240],[210,140,130],[250,248,240]]],dtype=np.uint8)
    assert mascara_edificado(rgb).tolist()==[[255,0,0,0,0]]

def test_casas_deterministas_dentro_de_contorno_y_sin_pisar_vecinas():
    p=box(0,0,100,80)
    a=casas_de_contorno(p)
    assert a and [q.wkt for q in a]==[q.wkt for q in casas_de_contorno(p)]
    assert all(p.covers(q) for q in a)
    assert all(q.intersection(r).area<.01 for i,q in enumerate(a) for r in a[i+1:])
    assert sum(q.area for q in a)<p.area*.65

def test_preserva_huellas_antiguas_y_no_edifica_reservas():
    bloques=[box(0,0,100,80),box(120,0,220,80),box(240,0,340,80)]
    vieja=box(0,0,15,10)
    nuevas,info=conservar_y_ampliar(bloques,[vieja],[bloques[2]])
    assert info['conservadas']==1
    assert nuevas and all(bloques[1].covers(q) for q in nuevas)
    assert vieja.equals(box(0,0,15,10))

def test_no_construye_en_reserva_aunque_ocupe_menos_de_diez_por_ciento():
    p=box(0,0,100,80);reserva=box(0,0,8,80)
    casas,_=conservar_y_ampliar([p],[],[reserva])
    assert all(c.intersection(reserva).area<.01 for c in casas)

def test_ninguna_planta_de_la_ciudad_universitaria_queda_fuera_de_las_reservas():
    # Lo que el plano dibuja con relleno de edificación en el recinto en obras (zona médica, Escuela Técnica
    # Industrial, pista) no es una manzana: si queda fuera de las reservas, mapa_1946 le pone casas (#264).
    import json
    raiz=Path(__file__).resolve().parents[3]/'tools/geo/referencias'
    reservas=[Polygon(r['poligono_original']) for r in json.loads((raiz/'1946-reservas.json').read_text(encoding='utf-8'))['reservas']]
    lectura=json.loads((raiz/'1946-ciudad-universitaria.json').read_text(encoding='utf-8'))
    plantas=[(e['id'],Polygon(p)) for e in lectura['elementos'] for p in e.get('plantas_original',[])]
    assert len(plantas)>=15
    fuera=[i for i,p in plantas if not any(p.buffer(0).intersection(r).area>0 for r in reservas)]
    assert fuera==[]

def test_reservas_de_hitos_en_1946_incluyen_fases_vivas_y_conservan_la_escala():
    from mapa_1946 import reservas_de_hitos
    def cuadro(x):
        return [[x, 0], [x+20, 0], [x+20, 20], [x, 20]]
    hitos = [
        {'nace': 1, 'suprime': [], 'suprimePorEpoca': [
            {'nace': 1, 'muere': 6, 'poligono': cuadro(0)},
            {'nace': 6, 'muere': 0, 'poligono': cuadro(20)}]},
        {'nace': 3, 'planta': [cuadro(40)]},
        # Reserva fija de un uso anterior, sin constancia de demolición.
        {'nace': 1, 'muere': 6, 'suprime': [cuadro(60)]},
        {'nace': 1, 'suprime': [cuadro(80)], 'suprimePorEpoca': [{'poligono': cuadro(100)}]},
        {'nace': 7, 'suprime': [cuadro(120)]},
    ]
    reservas = reservas_de_hitos(hitos)
    assert sorted(p.bounds for p in reservas) == [(x, 0, x+10, 10) for x in [10, 20, 30, 40, 50]]
