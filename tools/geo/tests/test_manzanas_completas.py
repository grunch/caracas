import pytest
from shapely.geometry import Polygon, Point
from manzanas_completas import completar, recortar_y_arbolar


def test_incorpora_todas_las_huellas_aunque_no_haya_referencia():
    d={'vertices':[0,0,80,0,80,80,0,80, 200,0,260,0,260,60,200,60],
       'techos':[[0,4,1,0,1],[4,4,1,0,2]],'vida':[[1,2],[0,0]]}
    r=completar(d,{'manzanas':[]},[],.5)
    assert len(r['manzanas'])==2
    assert r['originales1772']==[0,1]
    assert {i for m in r['manzanas'] for i in m['indicesOriginales']}=={0,1}


def test_arboles_en_todas_variados_reproducibles_y_fuera_de_edificios():
    import copy
    ms=[{'id':f'M{i}','poligono':[[i*250,0],[i*250+200,0],[i*250+200,200],[i*250,200]],'casas':[]} for i in range(12)]
    obstaculos=[[[0,0],[70,0],[70,200],[0,200]]]
    a=recortar_y_arbolar(copy.deepcopy(ms),obstaculos,.5)
    b=recortar_y_arbolar(copy.deepcopy(ms),obstaculos,.5)
    assert a==b
    assert min(len(m['arboles']) for m in a)>0
    assert max(len(m['arboles']) for m in a)>3*min(len(m['arboles']) for m in a)
    for m in a:
        for t in m['arboles']:
            p=Point(t['x'],t['y']).buffer(t['r'])
            assert Polygon(m['poligono']).covers(p)
            assert not p.intersects(Polygon(obstaculos[0]))


def test_abre_un_corral_si_las_casas_no_dejan_espacio_para_un_arbol():
    casas=[{'huella':[[x,0],[x+20,0],[x+20,40],[x,40]],
            'marco':[x,0,1,0,20,40], 'alas':[[2,0,0,20,40]]} for x in [0,20]]
    m={'id':'estrecha','poligono':[[0,0],[40,0],[40,40],[0,40]],'casas':casas}
    r=recortar_y_arbolar([m],[],.5)[0]
    assert r['casas']
    assert r['arboles']
    for t in r['arboles']:
        copa=Point(t['x'],t['y']).buffer(t['r'])
        assert not any(copa.intersects(Polygon(c['huella'])) for c in r['casas'])


def test_los_arboles_respetan_el_techo_estirado_hasta_el_borde_del_lote():
    # Huella sesgada: src/alas.js estira hasta el lindero las alas que lo tocan, así que el techo
    # dibujado cubre también el triángulo más allá de x=20 (revisión de #211).
    from manzanas_completas import techos_de_casa
    c={'huella':[[0,0],[20,0],[30,40],[10,40]],'marco':[0,0,1,0,20,40,0,5],
       'alas':[[2,0,0,20,6],[5,16,6,20,25],[0,4,6,16,25],[1,0,25,20,40]]}
    techo=techos_de_casa(c,.5)
    assert techo.covers(Point(24,22))
    assert not techo.intersects(Point(10,15).buffer(1))  # el patio queda abierto
    assert not techo.intersects(Point(15,35).buffer(1))  # y el solar también


def test_los_arboles_respetan_el_ala_de_esquina_unida_a_inglete():
    # En una esquina, frenteYEsquinas (src/alas.js) da al ala de la otra calle el ancho de la crujía
    # (frente.v1), no el de su rectángulo; y alzado dibuja cada tejado aunque pise un patio (revisión de #211).
    from manzanas_completas import techos_de_casa
    c={'huella':[[0,0],[20,0],[20,40],[0,40]],'marco':[0,0,1,0,20,40,0,6],
       'alas':[[2,0,0,20,6],[6,0,6,4,25],[0,4,6,16,25],[1,0,25,20,40]]}
    techo=techos_de_casa(c,.5)
    assert techo.covers(Point(5,15))
    assert not techo.intersects(Point(11,15).buffer(1))  # el resto del patio queda abierto
    assert not techo.intersects(Point(10,35).buffer(1))  # y el solar también


def test_indice_de_hitos_conserva_arboles_y_casas_del_recorte():
    ms=[{'id':f'M{i}','poligono':[[i*250,0],[i*250+200,0],[i*250+200,200],[i*250,200]],'casas':[]} for i in range(6)]
    obstaculos=[[[0,0],[70,0],[70,200],[0,200]],[[10000,10000],[10100,10000],[10100,10100],[10000,10100]]]
    assert recortar_y_arbolar(ms,obstaculos,.5,indexar_hitos=True)==recortar_y_arbolar(ms,obstaculos,.5)


def test_manzana_sin_casas_cubierta_por_un_hito_queda_sin_arboles():
    # Un pabellón del Hospital Vargas tapa entera una manzana de 1936 que no tiene casas (M5-1048-A0):
    # no hay corral que abrir ni patio que arbolar, y el resto de las manzanas se sigue arbolando.
    cubierta={'id':'cubierta','poligono':[[0,0],[40,0],[40,40],[0,40]],'casas':[]}
    libre={'id':'libre','poligono':[[100,0],[140,0],[140,40],[100,40]],'casas':[]}
    hito=[[-5,-5],[45,-5],[45,45],[-5,45]]
    r=recortar_y_arbolar([cubierta,libre],[hito],.5)
    assert r[0]['arboles']==[] and r[0]['arbolesObjetivo']==0
    assert r[0]['cubiertaPorHito'] is True
    assert r[1]['arboles'] and 'cubiertaPorHito' not in r[1]


def test_manzana_sin_casas_y_sin_hito_que_la_cubra_sigue_siendo_un_error():
    import pytest
    diminuta={'id':'diminuta','poligono':[[0,0],[1,0],[1,1],[0,1]],'casas':[]}
    with pytest.raises(ValueError):
        recortar_y_arbolar([diminuta],[],.5)


def test_un_hito_que_solo_toca_el_borde_de_la_manzana_no_la_cubre():
    import pytest
    diminuta={'id':'diminuta','poligono':[[0,0],[1,0],[1,1],[0,1]],'casas':[]}
    vecino=[[1,0],[5,0],[5,1],[1,1]]  # comparte un lado, no ocupa nada de ella
    with pytest.raises(ValueError):
        recortar_y_arbolar([diminuta],[vecino],.5)


def test_manzana_sin_casas_con_una_franja_donde_no_cabe_un_arbol_queda_sin_arboles():
    # El hito deja libre una franja de 1 m (M5-1064-A0): hay patio, pero ningún árbol cabe en él.
    m={'id':'franja','poligono':[[0,0],[40,0],[40,40],[0,40]],'casas':[]}
    hito=[[2,-5],[45,-5],[45,45],[2,45]]
    r=recortar_y_arbolar([m],[hito],.5)[0]
    assert r['arboles']==[] and r['arbolesObjetivo']==0 and r['cubiertaPorHito'] is True


def _cuadra_con_solar(solar, casas=None):
    """Tres casas de una cuadra de 100 × 80 m (en px de 0,5 m) alrededor de un solar que da a la calle del sur: el
    hito suprimió la casa que había ahí, así que la ciudad ya no la trae."""
    casas = casas or [[[0,0],[80,0],[80,80],[0,80]], [[120,0],[200,0],[200,80],[120,80]], [[0,80],[200,80],[200,160],[0,160]]]
    datos = {'vertices': [v for c in casas for p in c for v in p],
             'techos': [[4*i,4,1,0,i] for i in range(len(casas))], 'vida': [[1,0] for _ in casas]}
    hito = {'id':'casa-natal','nace':1,'muere':0,'planta':[solar],'suprime':[solar]}
    return datos, hito


def test_el_solar_de_un_hito_chico_sigue_siendo_de_su_manzana():
    # La Casa Natal (#247): al regenerar con su reserva, la manzana del modelo salía con una muesca del tamaño del
    # solar y la casa quedaba en la calle (R13: el hito chico va DENTRO de la manzana, que se conserva entera).
    solar = [[80,0],[120,0],[120,80],[80,80]]
    datos, hito = _cuadra_con_solar(solar)

    r = completar(datos, {'manzanas':[]}, [hito], .5)

    assert len(r['manzanas']) == 1
    m = r['manzanas'][0]
    limite = Polygon(m['limite'], m['huecos'])
    assert limite.intersection(Polygon(solar)).area == pytest.approx(Polygon(solar).area)
    assert limite.area == pytest.approx(200*160)
    assert [h['id'] for h in m['reservas']] == ['casa-natal']
    assert Polygon(m['solaresDeHitos'][0]).equals(Polygon(solar))
    assert m['indicesOriginales'] == [0,1,2]  # el solar no es una casa: no cuenta entre las huellas originales


def test_el_solar_que_parte_la_cuadra_en_dos_la_vuelve_a_unir():
    solar = [[80,0],[120,0],[120,160],[80,160]]
    datos, hito = _cuadra_con_solar(solar, [[[0,0],[80,0],[80,160],[0,160]], [[120,0],[200,0],[200,160],[120,160]]])

    r = completar(datos, {'manzanas':[]}, [hito], .5)

    assert len(r['manzanas']) == 1
    assert Polygon(r['manzanas'][0]['limite']).area == pytest.approx(200*160)


def test_un_hito_que_ocupa_la_mitad_o_mas_no_se_suma_a_las_casas_vecinas():
    # R13: si el recinto es buena parte de la manzana, la manzana no se conserva; no se fabrica una alrededor del hito
    recinto = [[40,0],[240,0],[240,200],[40,200]]
    datos, hito = _cuadra_con_solar(recinto, [[[0,0],[40,0],[40,40],[0,40]]])

    r = completar(datos, {'manzanas':[]}, [hito], .5)

    assert len(r['manzanas']) == 1
    assert Polygon(r['manzanas'][0]['limite']).area == pytest.approx(40*40)
    assert 'solaresDeHitos' not in r['manzanas'][0]


def test_un_hito_suelto_o_la_plaza_no_levantan_manzana():
    suelto = [[400,0],[440,0],[440,80],[400,80]]
    datos, hito = _cuadra_con_solar(suelto)
    plaza = {'id':'plaza-bolivar','nace':1,'muere':0,'suprime':[[[80,0],[120,0],[120,80],[80,80]]]}

    r = completar(datos, {'manzanas':[]}, [hito, plaza], .5)

    assert len(r['manzanas']) == 1
    limite = Polygon(r['manzanas'][0]['limite'])
    assert not limite.intersects(Polygon(suelto))
    assert limite.area == pytest.approx(200*160-40*80)  # el claro de la plaza sigue abierto
    assert 'solaresDeHitos' not in r['manzanas'][0]


def test_el_hito_de_una_manzana_de_la_referencia_no_se_suma_a_la_cuadra_de_al_lado():
    # el solar cae casi entero en una manzana de la referencia de 1772 (U1772): es de esa, no de las casas que roza
    solar = [[80,-60],[120,-60],[120,2],[80,2]]
    datos, hito = _cuadra_con_solar(solar, [[[0,0],[200,0],[200,160],[0,160]]])
    referencia = {'id':'U1772-0001','poligono':[[0,-200],[200,-200],[200,0],[0,0]]}

    r = completar(datos, {'manzanas':[referencia]}, [hito], .5)

    vecina = next(m for m in r['manzanas'] if m['id'] != 'U1772-0001')
    assert 'solaresDeHitos' not in vecina


def test_del_recinto_en_dos_partes_solo_entra_la_que_toca_la_cuadra():
    # la parte suelta, al otro lado de la calle, no se vuelve una manzana aparte con las casas de la cuadra
    solar, suelta = [[80,0],[120,0],[120,80],[80,80]], [[80,-90],[120,-90],[120,-40],[80,-40]]
    datos, hito = _cuadra_con_solar(solar)
    hito = {**hito, 'planta':[solar, suelta], 'suprime':[solar, suelta]}

    r = completar(datos, {'manzanas':[]}, [hito], .5)

    assert len(r['manzanas']) == 1
    limite = Polygon(r['manzanas'][0]['limite'])
    assert limite.area == pytest.approx(200*160)
    assert not limite.intersects(Polygon(suelta))
    assert len(r['manzanas'][0]['solaresDeHitos']) == 1


def test_las_plazuelas_del_registro_abren_las_manzanas_al_nacer():
    # Arrange: una unidad del censo con una plazuela encima, y dos huellas contiguas cuya envolvente
    # tocaría otra plazuela (las plazuelas van en px del plano base, como las manzanas; specs/13, R7)
    d={'vertices':[200,0,260,0,260,60,200,60, 261,0,321,0,321,60,261,60],
       'techos':[[0,4,1,0,1],[4,4,1,0,2]],'vida':[[1,0],[1,0]]}
    u={'id':'U1','poligono':[[0,0],[80,0],[80,80],[0,80]]}
    plazuelas=[{'id':'P1772-901','poligono':[[-20,0],[20,0],[20,40],[-20,40]]},
               {'id':'P1772-902','poligono':[[300,20],[340,20],[340,60],[300,60]]}]
    # Act
    r=completar(d,{'manzanas':[u]},[],.5,plazuelas=plazuelas)
    # Assert: la U pierde lo que la plazuela le pisa; la envolvente nace sin pisar la suya
    porId={m['id']:m for m in r['manzanas']}
    u1=porId['U1']
    q=Polygon(u1['limite'],u1.get('huecos',[]))
    assert not q.intersects(Polygon(plazuelas[0]['poligono']).buffer(-1e-6))
    assert abs(u1['areaM2']-(80*80-20*40)*.25)<1e-6
    [v]=[m for m in r['manzanas'] if m['id']!='U1']
    assert not Polygon(v['limite']).intersects(Polygon(plazuelas[1]['poligono']).buffer(-1e-6))
    assert any(a['manzana']=='U1' and a['plaza']=='P1772-901' for a in r['plazuelasAbiertas'])


def test_sin_plazuelas_nada_cambia():
    d={'vertices':[0,0,80,0,80,80,0,80],'techos':[[0,4,1,0,1]],'vida':[[1,0]]}
    r=completar(d,{'manzanas':[]},[],.5)
    assert 'plazuelasAbiertas' in r and r['plazuelasAbiertas']==[]


def test_un_retazo_menor_que_la_franja_minima_junto_a_una_plazuela_no_queda_como_manzana():
    # Arrange: la plazuela parte la envolvente y deja un retazo de 8×10 px (20 m²), ruido de calce
    d={'vertices':[200,0,308,0,308,10,200,10],'techos':[[0,4,1,0,1]],'vida':[[1,0]]}
    plazuelas=[{'id':'P1772-903','poligono':[[290,-10],[300,-10],[300,20],[290,20]]}]
    # Act
    r=completar(d,{'manzanas':[]},[],.5,plazuelas=plazuelas)
    # Assert: queda solo la parte grande; el retazo de 20 m² se va con la apertura
    assert len(r['manzanas'])==1
    assert abs(r['manzanas'][0]['areaM2']-90*10*.25)<1e-6
    assert abs(sum(a['areaM2'] for a in r['plazuelasAbiertas'])-(10+8)*10*.25)<1e-6


def test_la_plazuela_no_abre_el_recinto_de_un_hito_en_pie_ni_abre_nada_si_ya_tiene_modelo():
    # Arrange: una unidad con una iglesia en la esquina; la plazuela (por el calce) cubre la esquina y la iglesia.
    # Otra plazuela cae sobre un hito de suelo abierto (transitable): ya tiene modelo
    u={'id':'U1','poligono':[[0,0],[200,0],[200,200],[0,200]]}
    v={'id':'U2','poligono':[[400,0],[600,0],[600,200],[400,200]]}
    iglesia=[[40,30],[100,30],[100,90],[40,90]]
    hitos=[{'id':'iglesia','nace':1,'muere':0,'planta':[iglesia],'suprime':[]},
           {'id':'parque','nace':1,'muere':0,'transitable':True,'planta':[[[390,-10],[500,-10],[500,100],[390,100]]],'suprime':[]}]
    plazuelas=[{'id':'P1','poligono':[[-20,-20],[120,-20],[120,100],[-20,100]]},
               {'id':'P2','poligono':[[380,-20],[510,-20],[510,110],[380,110]]}]
    d={'vertices':[],'techos':[],'vida':[]}
    # Act
    r=completar(d,{'manzanas':[u,v]},hitos,.5,plazuelas=plazuelas)
    # Assert
    porId={m['id']:m for m in r['manzanas']}
    assert Polygon(porId['U1']['limite']).buffer(1e-6).covers(Polygon(iglesia))
    assert 'limite' not in porId['U2']
    assert {a['plaza'] for a in r['plazuelasAbiertas']}=={'P1'}


def test_las_casas_de_1772_no_entran_en_el_nucleo_de_las_calles_que_dibuja_el_sitio():
    # #799: en las esquinas del oeste y el sur, la envolvente de una cuadra llegaba hasta el eje de una calle de 1772
    # (tools/geo/referencias/1772-calles-1936.json) y la casa del borde quedaba con la punta dentro de la calzada.
    from manzanas_completas import calzada_de_ejes
    casa={'huella':[[100,20],[190,20],[190,60],[100,60]],'marco':[100,20,1,0,90,40,0,12],'alas':[[2,0,0,90,12]]}
    m={'id':'borde','poligono':[[0,0],[200,0],[200,200],[0,200]],'casas':[casa]}
    calzada=calzada_de_ejes([[[180,-50],[180,250]]],4,.5)   # eje en x = 180: el núcleo va de x = 176 a 184
    r=recortar_y_arbolar([m],[],.5,calzada=calzada)[0]
    (queda,)=r['casas']
    assert Polygon(queda['huella']).intersection(calzada).area < 1e-6
    assert Polygon(queda['huella']).bounds[2] == pytest.approx(176)          # recortada hasta el borde del núcleo
    assert r['recorteCalzadaM2'] == pytest.approx(8 * 40 * .25)            # 8 × 40 px a 0,5 m
    assert all(not Point(t['x'], t['y']).buffer(t['r']).intersects(calzada) for t in r['arboles'])
    # sin calzada, la casa queda como estaba y la manzana no lleva la cuenta
    s=recortar_y_arbolar([m],[],.5)[0]
    assert Polygon(s['casas'][0]['huella']).bounds[2] == pytest.approx(190)
    assert 'recorteCalzadaM2' not in s


def test_la_calzada_de_ejes_es_el_nucleo_de_cada_tramo():
    from manzanas_completas import calzada_de_ejes
    nucleo=calzada_de_ejes([[[0,0],[100,0]],[[0,0],[0,100]]],4,.5)          # 4 m a 0,5 m por px: 4 px a cada lado
    assert nucleo.contains(Point(50,3)) and not nucleo.contains(Point(50,5))
    assert nucleo.contains(Point(3,50)) and not nucleo.contains(Point(5,50))
    assert calzada_de_ejes([],4,.5).is_empty


def test_reserva_del_ramal_no_reordena_otros_solares_y_respeta_la_manzana():
    from manzanas_completas import recortar_con_reservas
    casa = {'huella': [[100,20],[190,20],[190,60],[100,60]], 'marco': [100,20,1,0,90,40,0,12],
            'alas': [[2,0,0,90,12]]}
    m = {'id': 'borde', 'poligono': [[0,0],[200,0],[200,200],[0,200]], 'casas': [casa]}
    otra = {'id': 'otra', 'poligono': [[300,0],[500,0],[500,200],[300,200]], 'casas': []}
    antes = recortar_y_arbolar([m, otra], [], .5)
    via = [[176,0],[184,0],[184,200],[176,200]]
    real = recortar_con_reservas([m, otra], [], .5, [via])
    assert real[1] == antes[1]
    assert real[0]['poligono'] == m['poligono']
    assert Polygon(real[0]['casas'][0]['huella']).bounds[2] == pytest.approx(176)
    assert all(not Polygon(via).contains(Point(a['x'], a['y'])) for a in real[0]['arboles'])
    assert recortar_con_reservas([m, otra], [], .5, []) == antes
