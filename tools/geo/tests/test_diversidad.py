from copy import deepcopy
from shapely.geometry import box
from tools.geo.diversidad import aplicar, historia_final, zona, tope
from tools.geo.estilos import Casa


def test_herencia_y_obra_nueva_sin_mover_ni_resembrar():
    d = dict(techos=[[0,4,2,0,22], [4,4,1,0,61], [8,4,3,9,3]],
             vertices=[0,0, 10,0, 10,8, 0,8]*3, marcos=[], vida=[[1,0],[6,0],[3,0]],
             historia=[[32]*6,[16]*6,[57]*6], vuelos=[0]*3, paletas=[1,2,0])
    copia = deepcopy(d)
    salida = aplicar(d, dict(metro=1, plaza=[0,0]), [])
    assert d == copia
    assert salida['historia'][0][1] == 32
    assert salida['historia'][2] == [57]*6
    assert salida['historia1946'][2] == 57
    for campo in ['vida','vertices','marcos','paletas']:
        assert salida[campo] == d[campo]
    for a,b in zip(salida['techos'], d['techos']):
        assert a[:2] == b[:2] and a[4] == b[4]


def test_zonas_y_fechas():
    def lugar(x,z,e):
        return zona(Casa(1,x,z,100,47), e)
    assert lugar(-40,200,5) == 'comercio'
    assert lugar(-900,-250,2) != 'estacion'
    assert lugar(-900,-250,3) == 'estacion'
    assert lugar(1568,245,4) == 'industria'
    assert lugar(1568,245,3) != 'industria'
    assert lugar(4000,300,6) == 'periferia'
    assert lugar(700,400,3) == 'parroquia'
    assert lugar(1200,400,4) == 'residencia'


def test_reformas_y_alturas_en_seis_epocas():
    series = [historia_final(Casa(1,-40,200,180,s,True,18,10),16) for s in range(500)]
    assert all(h[1] == 16 and max(h[1:4]) < 48 for h in series)
    assert all(all(a//16 <= b//16 for a,b in zip(h,h[1:])) for h in series)
    assert any(h[5] != h[6] for h in series)
    assert {b%16 for h in series for b in h} >= {0,1,2,3,4}
    for c,estilo in [(Casa(4,3000,0,260,33,False,18,15),5),
                     (Casa(5,3000,0,32,23,False,8,4),6),
                     (Casa(4,-940,-300,260,5,False,31,8),8)]:
        assert historia_final(c,16)[6]%16 == estilo
    assert any(historia_final(Casa(2,1300,0,120,s),16)[2]%16 == 7 for s in range(30))


def test_alero_no_invade_el_solar_vecino_ni_la_calzada():
    p = box(0,0,10,8)
    assert tope(p, [], [], 1) == 0
    assert tope(p, [box(10,1,18,7)], [box(0,-5,10,-2)], 1) == 0
    assert 0 < tope(p, [box(12,0,18,7)], [box(0,-5,10,-.32)], 1) < 32
    assert tope(p, [], [box(0,-5,10,.1)], 1) == 0


def test_reemplazo_recortado_conserva_los_pisos_heredados_al_nacer():
    for nace in (4, 6):
        heredada = [16] * 6
        heredada[min(nace, 5)] = 32
        d = dict(techos=[[0,4,2,0,61]], vertices=[0,0, 10,0, 10,8, 0,8],
                 marcos=[], vida=[[nace,0]], historia=[heredada], vuelos=[0], paletas=[1])
        salida = aplicar(d, dict(metro=1, plaza=[3000,0]), [])
        serie = [*salida['historia'][0], salida['historia1946'][0]]
        assert all(b // 16 >= 2 for b in serie[nace:])
