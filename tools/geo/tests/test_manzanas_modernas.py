from shapely.geometry import Polygon, box
from manzanas_modernas import referencias, preparar


def datos(hs):
    return {'vertices':[v for p in hs for xy in list(p.exterior.coords)[:-1] for v in xy],
            'techos':[[i*4,4,1,0,0] for i in range(len(hs))], 'vida':[[4,0] for _ in hs]}


def test_no_une_manzanas_a_traves_de_calles_ni_ocupa_cara_vacia():
    ds=datos([box(5,5,45,45),box(55,5,95,45)])
    refs=referencias(ds,4,[box(0,0,50,50),box(50,0,100,50),box(110,0,160,50)],1)
    assert len(refs)==2
    assert all(not Polygon(r['poligono']).intersects(box(47,0,53,50)) for r in refs)


def test_no_reurbaniza_el_nucleo_heredado_y_retrae_solo_la_expansion():
    heredada={'id':'vieja','poligono':[[5,5],[45,5],[45,45],[5,45]]}
    ds=datos([box(5,5,45,45),box(65,5,105,45)])
    r=preparar(ds,[heredada],[],[box(0,0,50,50),box(60,0,110,50)],4,1)
    assert len(r['manzanas'])==1
    m=r['manzanas'][0]
    assert m['retiroAplicadoM']==1
    assert Polygon(m['limite']).bounds==(66,6,104,44)


def test_indice_de_ocupacion_conserva_el_resultado_del_selector():
    from ampliacion_manzanas import seleccionar_ampliacion
    refs = [{'id':str(i), 'poligono':list(box(i*12,0,i*12+18,20).exterior.coords)[:-1],
             'estado':'extraida','ocupacion':'edificada'} for i in range(150)]
    heredadas=[{'id':'vieja','poligono':list(box(-30,0,-10,20).exterior.coords)[:-1]}]
    normal=seleccionar_ampliacion(refs,heredadas,[],1,5,'extraida')
    rapido=seleccionar_ampliacion(refs,heredadas,[],1,5,'extraida',indexar_ocupacion=True)
    assert rapido['cobertura']==normal['cobertura']
    assert len(rapido['manzanas'])==len(normal['manzanas'])
    for a,b in zip(rapido['manzanas'],normal['manzanas']):
        assert a['id']==b['id']
        assert Polygon(a['limite']).equals(Polygon(b['limite']))
        assert abs(a['areaM2']-b['areaM2'])<1e-8


def test_retiro_no_convierte_una_franca_delgada_en_manzana_residencial():
    # Una franja de 3 m deja solo 1 m tras retirar ambos lados: no caben casa y árbol.
    ds=datos([box(10,10,110,13)])
    r=preparar(ds,[],[],[],5,1)
    assert r['manzanas']==[]
    assert r['cobertura'][0]['estado']=='sin_area_nueva_util'
    assert r['descartadasTrasRetiro'][0]['motivo']=='sin espacio útil después del retiro'


def test_en_1911_tampoco_queda_una_franja_sin_espacio_tras_el_retiro():
    # M4-0374-A0 (retiro-1911, datos de main 3d1a9b2b): una tira de 20 m por 3,5 m a 0,5 m/px quedaba, tras el retiro
    # de 1 m, en 25 m² con 1,5 m de ancho; le tocaba una casa más grande que ella, el corral se la quitaba y
    # manzanas_completas fallaba («no deja espacio para árboles»). La red de quitar_franjas_sin_espacio vale en
    # todas las épocas modernas, no solo desde 1936.
    ds=datos([box(100,100,140,107)])
    r=preparar(ds,[],[],[],4,.5)
    assert r['manzanas']==[]
    assert r['cobertura'][0]['estado']=='sin_area_nueva_util'
    assert r['descartadasTrasRetiro'][0]['motivo']=='sin espacio útil después del retiro'


def test_cara_con_isla_vacia_conserva_su_hueco():
    isla=box(40,40,60,60)
    cara=Polygon(box(0,0,100,100).exterior,[isla.exterior])
    ds=datos([box(10,10,30,30),box(70,10,90,30),box(70,70,90,90),box(10,70,30,90)])
    refs=referencias(ds,4,[cara,isla],1)
    assert len(refs)==1
    r=refs[0]
    assert not Polygon(r['poligono'],r.get('huecos',[])).intersects(box(45,45,55,55))


def datos_con_estilos(hs):
    # (polígono, estilo): 9 es «edificio público», la clase donde la segmentación de 1936 mete la tinta oscura
    ds=datos([p for p,_ in hs])
    ds['techos']=[[i*4,4,1,e,0] for i,(_,e) in enumerate(hs)]
    return ds


def test_la_tinta_publica_de_una_zona_sin_manzana_no_es_referencia():
    # El haz de vías de un patio y la «a» de un rótulo salen como «edificio público» (estilo 9): dentro de una zona
    # sin manzana no arman manzana. Una casa común en la misma zona sí cuenta, y la tinta pública fuera de la zona también.
    zona=box(0,0,50,50)
    ds=datos_con_estilos([(box(5,5,45,12),9),(box(5,30,45,45),1),(box(60,5,95,45),9)])
    refs=referencias(ds,5,[box(0,0,50,50),box(55,0,100,50)],1,sin_manzana=[zona])
    assert len(refs)==2
    assert not any(Polygon(r['poligono']).intersects(box(5,5,45,12)) for r in refs)


def test_la_tinta_publica_que_apenas_toca_la_zona_sigue_siendo_referencia():
    ds=datos_con_estilos([(box(40,5,90,45),9)])
    refs=referencias(ds,5,[box(0,0,100,50)],1,sin_manzana=[box(0,0,50,50)])
    assert len(refs)==1


def test_las_zonas_sin_manzana_de_1936_cubren_los_casos_medidos():
    # tools/geo/referencias/1936-sin-manzana.json: cada caso medido (#273, #265) queda dentro de su zona
    import json
    from pathlib import Path
    from shapely.geometry import Point
    from manzanas_modernas import ZONAS_SIN_MANZANA, zonas_sin_manzana
    datos_zonas=json.loads(Path(ZONAS_SIN_MANZANA).read_text())
    zonas=dict(zip([z['id'] for z in datos_zonas['zonas']],zonas_sin_manzana(datos_zonas)))
    assert all(z.get('motivo') and z.get('evidencia') for z in datos_zonas['zonas'])
    casos={'cano-amarillo':(7059,6114),'palo-grande':(4556,8808),'central':(13528,7721),'caobos-a':(13672,8444)}
    for zid,(x,y) in casos.items():
        assert zonas[zid].covers(Point(x,y)),zid
    # y no se comen la Plaza Bolívar ni el centro
    assert not any(z.intersects(box(8800,6700,9200,7000)) for z in zonas.values())


def test_quitar_la_tinta_de_una_zona_no_renumera_las_demas_manzanas():
    # El id de cada manzana siembra sus casas: si quitar una referencia corriera los ids, todas las manzanas que siguen
    # cambiarían de casas sin motivo. Las que no tocan la zona conservan su id y su forma. El id es el ancla de la
    # envolvente (su esquina suroeste en píxeles, ids_manzanas.py, #269).
    caras=[box(i*60,0,i*60+50,50) for i in range(4)]
    hs=[(box(5,5,45,45),9),(box(65,5,105,45),1),(box(125,5,165,45),1),(box(185,5,225,45),1)]
    ds=datos_con_estilos(hs)
    antes=referencias(ds,5,caras,1)
    despues=referencias(ds,5,caras,1,sin_manzana=[box(0,0,50,50)])
    assert [r['id'] for r in antes]==['M5-00005-00005','M5-00065-00005','M5-00125-00005','M5-00185-00005']
    assert [r['id'] for r in despues]==['M5-00065-00005','M5-00125-00005','M5-00185-00005']
    assert [r['poligono'] for r in despues]==[r['poligono'] for r in antes[1:]]


def test_la_manzana_que_pierde_tinta_conserva_el_id_de_la_que_era():
    caras=[box(0,0,100,50),box(110,0,160,50)]
    hs=[(box(5,5,40,45),1),(box(60,5,95,45),9),(box(115,5,155,45),1)]
    ds=datos_con_estilos(hs)
    antes=referencias(ds,5,caras,1)
    despues=referencias(ds,5,caras,1,sin_manzana=[box(55,0,100,50)])
    assert [r['id'] for r in despues]==[r['id'] for r in antes]
    assert Polygon(despues[0]['poligono']).bounds[2]<=41


def test_la_junta_que_parte_la_tinta_deja_dos_piezas_con_el_id_de_la_vieja():
    # Fuera de la red se juntan huellas contiguas: si la del medio es tinta de la zona, la junta se parte en dos y las
    # dos piezas llevan el id de la que eran (la segunda con una letra); la manzana suelta de más allá no se toca.
    hs=[(box(0,0,10,10),1),(box(10,0,20,10),9),(box(20,0,30,10),1),(box(100,0,110,10),1)]
    ds=datos_con_estilos(hs)
    antes=referencias(ds,5,[],1)
    despues=referencias(ds,5,[],1,sin_manzana=[box(9,-5,21,15)])
    assert [r['id'] for r in antes]==['M5-00000-00000','M5-00100-00000']
    assert [r['id'] for r in despues]==['M5-00000-00000','M5-00000-00000b','M5-00100-00000']
    assert despues[2]['poligono']==antes[1]['poligono']


def test_la_tinta_que_solo_agranda_la_envolvente_dentro_del_retiro_tambien_se_quita():
    # La envolvente de una cara se recorta 3 m hacia adentro: una tinta de la zona que cae entera en ese retiro agranda
    # la envolvente sin tocar el contorno recortado. Igual hay que rehacer esa manzana sin ella (hilo de Codex en #535).
    caras=[box(0,0,100,100)]
    ds=datos_con_estilos([(box(20,20,40,40),1),(box(0,60,2,80),9)])
    antes=referencias(ds,5,caras,1)
    despues=referencias(ds,5,caras,1,sin_manzana=[box(-5,55,5,85)])
    assert Polygon(antes[0]['poligono']).bounds[3]>70
    assert antes[0]['id']=='M5-00003-00020'
    assert [r['id'] for r in despues]==[antes[0]['id']]
    assert Polygon(despues[0]['poligono']).equals(box(20,20,40,40))


def test_una_huella_en_la_calle_no_estira_la_envolvente_de_la_cara():
    # Candilito, 1911 (#269): una casa del plano sobre la calle del oeste quedó del lado este del eje de 1936 centrado
    # y la envolvente de la cuadra se estiró hasta ella, sobre la calle y la plaza. La huella que cruza el eje y tiene
    # menos de la mitad dentro de su cara (menos el retiro de 3 m) está en la calle: no cuenta para ninguna envolvente.
    caras=[box(0,0,50,100),box(50,0,100,100)]
    cuadra=[box(60,10,95,40),box(60,60,95,90)]
    en_la_calle=box(45,45,56,55)            # su punto representativo cae en la cara del este; dentro de ella, 3 de 11
    refs=referencias(datos(cuadra+[en_la_calle]),4,caras,1)
    assert len(refs)==1
    assert Polygon(refs[0]['poligono']).bounds==(60,10,95,90)


def test_la_huella_que_cruza_el_eje_con_la_mayor_parte_en_su_cara_sigue_contando():
    caras=[box(0,0,50,100),box(50,0,100,100)]
    cuadra=[box(60,10,95,40),box(60,60,95,90)]
    refs=referencias(datos(cuadra+[box(48,20,70,30)]),4,caras,1)   # 17 de 22 dentro de la cara menos el retiro
    assert len(refs)==1
    assert Polygon(refs[0]['poligono']).bounds==(53,10,95,90)


def test_la_huella_dentro_de_su_cara_cuenta_aunque_caiga_en_el_retiro():
    caras=[box(0,0,50,100),box(50,0,100,100)]
    cuadra=[box(60,10,95,40),box(60,60,95,90)]
    refs=referencias(datos(cuadra+[box(51,45,55,55)]),4,caras,1)   # no cruza el eje: es de la cuadra
    assert len(refs)==1
    assert Polygon(refs[0]['poligono']).bounds==(53,10,95,90)


def datos_con_vida(hs):
    # hs: [(huella, época en que nace)]
    return {'vertices':[v for p,_ in hs for xy in list(p.exterior.coords)[:-1] for v in xy],
            'techos':[[i*4,4,1,0,0] for i in range(len(hs))], 'vida':[[n,0] for _,n in hs]}


def fraccion_sobre(verde):
    return lambda p: p.intersection(verde).area/p.area


def test_una_casa_posterior_a_1936_sobre_el_verde_de_ese_plano_no_estira_la_envolvente():
    # Plaza San Martín, 1946 (#269, #549): la máscara de edificado de 1946 leyó como casas la trama verde de la
    # plaza, y la envolvente de la cuadra (M6-5938-A0) la cruzó con esas casas. El plano de 1936 la dibuja verde:
    # una huella que nace después de ese plano y cae al menos la mitad sobre su verde no cuenta.
    caras=[box(0,0,100,100)]
    plaza=box(0,50,40,100)
    cuadra=[(box(60,10,95,40),5),(box(60,55,95,90),6)]
    sobre_la_plaza=(box(10,60,30,80),6)
    refs=referencias(datos_con_vida(cuadra+[sobre_la_plaza]),6,caras,1,verde=fraccion_sobre(plaza))
    assert len(refs)==1
    assert not Polygon(refs[0]['poligono']).intersects(plaza)


def test_una_casa_que_ya_estaba_en_1936_sobre_el_verde_sigue_contando():
    # el plano de 1936 es la referencia del verde: lo que ya estaba en pie antes no se juzga con él
    caras=[box(0,0,100,100)]
    plaza=box(0,50,40,100)
    cuadra=[(box(60,10,95,40),5),(box(60,55,95,90),6),(box(10,60,30,80),5)]
    refs=referencias(datos_con_vida(cuadra),6,caras,1,verde=fraccion_sobre(plaza))
    assert len(refs)==1
    assert Polygon(refs[0]['poligono']).bounds[0]==10


def test_una_casa_nueva_que_apenas_roza_el_verde_sigue_contando():
    caras=[box(0,0,100,100)]
    plaza=box(0,50,40,100)
    cuadra=[(box(60,10,95,40),5),(box(60,55,95,90),6),(box(30,60,50,80),6)]   # 10 de 20 de ancho sobre el verde
    refs=referencias(datos_con_vida(cuadra),6,caras,1,verde=fraccion_sobre(box(0,50,39,100)))
    assert Polygon(refs[0]['poligono']).bounds[0]==30


def test_el_verde_de_1936_es_la_parte_de_la_caja_de_la_huella_en_verde_o_cultivo():
    import numpy as np
    from manzanas_modernas import verde_de_1936
    clases=np.ones((20,20),np.uint8)
    clases[:,:5]=5
    clases[:,5:10]=6
    fraccion=verde_de_1936(clases)
    assert fraccion(box(0,0,9,9))==1
    assert fraccion(box(5,0,15,10))==.5           # 10 columnas por su centro, 5 verdes
    assert fraccion(box(30,30,40,40))==0


def test_quitar_huellas_no_corre_los_ids_de_las_demas_envolventes():
    # Codex en #549: el id siembra las casas (tools/manzanas-modernas.mjs), así que una huella que no cuenta (en la
    # calle o sobre el verde de 1936) y deja vacía su cara no puede correr los ids de las envolventes que siguen.
    caras=[box(0,0,50,100),box(50,0,100,100),box(0,110,100,200)]
    en_la_calle=(box(45,45,56,55),4)              # sola: su cara del este queda vacía
    sobre_el_verde=(box(10,10,30,30),6)           # sola en la cara del oeste
    al_sur=(box(10,120,90,190),4)
    ds=datos_con_vida([sobre_el_verde,en_la_calle,al_sur])
    sin_verde=referencias(ds,6,caras,1)       # sin el verde solo se va la de la calle, sin cambiar la del sur
    assert [r['id'] for r in sin_verde]==['M6-00010-00010','M6-00010-00120']
    refs=referencias(ds,6,caras,1,verde=fraccion_sobre(box(0,0,40,40)))
    assert [r['id'] for r in refs]==['M6-00010-00120']
    assert Polygon(refs[0]['poligono']).bounds==(10,120,90,190)


def test_una_casa_nueva_sobre_el_verde_fuera_de_la_red_de_1936_sigue_contando():
    # fuera de la red de 1936 el verde de ese plano son sobre todo cultivos, y para 1946 la ciudad creció sobre
    # ellos: ahí el verde no dice plaza
    caras=[box(0,0,100,100)]
    casa=(box(200,200,230,230),6)
    refs=referencias(datos_con_vida([casa]),6,caras,1,verde=lambda p:1.)
    assert len(refs)==1
    assert Polygon(refs[0]['poligono']).bounds==(200,200,230,230)


def test_el_verde_de_1936_se_mide_dentro_de_la_huella_y_no_en_su_caja():
    # CodeRabbit en #549: un rombo con el verde en sus dos puntas tiene media caja verde, pero solo un 30 % de huella
    import numpy as np
    from manzanas_modernas import verde_de_1936
    clases=np.ones((40,40),np.uint8)
    clases[:,:16]=5
    clases[:,25:]=6
    rombo=Polygon([(20,10),(30,20),(20,30),(10,20)])
    assert abs(verde_de_1936(clases)(rombo)-.305)<.06


def test_una_pieza_que_cae_bajo_una_envolvente_suelta_conserva_el_id_de_su_cara():
    # CodeRabbit en #549: la envolvente de una casa suelta (fuera de la red) puede pisar la de una cara; la pieza que
    # queda de la cara al quitar una huella sigue siendo de la cara, con su id, aunque su punto caiga en la suelta
    caras=[box(5,0,100,100)]
    suelta=(box(-20,5,25,55),4)                    # su punto representativo cae fuera de la cara
    cuadra=[(box(10,10,30,30),4),(box(10,70,30,90),4)]
    sobre_el_verde=(box(60,40,70,50),6)
    ds=datos_con_vida([suelta]+cuadra+[sobre_el_verde])
    refs=referencias(ds,6,caras,1,verde=fraccion_sobre(box(55,35,75,55)))
    ids={r['id']:Polygon(r['poligono']).bounds for r in refs}
    assert set(ids)=={'M6-m00020-00005','M6-00010-00010'}
    assert ids['M6-00010-00010']==(10,10,30,90)


def test_una_envolvente_invalida_no_rompe_sin_la_tinta_ni_cambia_ids():
    # retiro-1936 en main (5685e5d5, tras #549 y #550): una envolvente suelta salió con un hueco que toca su borde
    # (inválida), y comparar áreas contra ella daba TopologyException. Se compara contra su versión válida; la
    # envolvente sale tal cual, con su id.
    from manzanas_modernas import sin_la_tinta
    invalida=Polygon([(0,0),(10,0),(10,10),(0,10)],[[(10,5),(12,4),(12,6)]])
    assert not invalida.is_valid
    todos=[invalida,box(20,0,30,10)]
    limpios=[invalida,box(20,0,28,10)]
    pares=sin_la_tinta(todos,limpios,[box(28,0,30,10)],5)
    assert [i for i,_ in pares]==['M5-00000-00000','M5-00020-00000']
    assert pares[0][1] is invalida
    assert pares[1][1].equals(box(20,0,28,10))


# #639: las cuadras que el plano de 1936 parte en unidades (tools/geo/referencias/1936-cuadras.json)
def cuadra_de_prueba(epoca=5):
    return {'id': 'prueba', 'epoca': epoca, 'zona': [[0, 0], [100, 0], [100, 100], [0, 100]],
            'unidades': [{'id': 'casas', 'lectura': 'prueba', 'poligono': [[-20, 60], [120, 60], [120, 120], [-20, 120]]}]}


def test_la_unidad_de_una_cuadra_es_una_referencia_recortada_al_interior_de_su_cara():
    from manzanas_modernas import referencias_de_cuadras, RETIRO_DE_CARA_M
    # Arrange: la lectura se pasa de la cara (los ejes van por x, y = 0 y 100) y a 1 m por píxel
    caras = [box(0, 0, 100, 100), box(100, 0, 200, 100)]

    # Act
    refs = referencias_de_cuadras([cuadra_de_prueba()], caras, 1)

    # Assert
    assert [r['id'] for r in refs] == ['C5-prueba-casas']
    r = refs[0]
    assert (r['estado'], r['ocupacion']) == ('extraida', 'edificada')
    assert 'plano de 1936' in r['procedencia']
    assert Polygon(r['poligono']).bounds == (RETIRO_DE_CARA_M, 60, 100 - RETIRO_DE_CARA_M, 100 - RETIRO_DE_CARA_M)


def test_la_unidad_fuera_de_toda_cara_no_da_referencia():
    from manzanas_modernas import referencias_de_cuadras
    assert referencias_de_cuadras([cuadra_de_prueba()], [box(500, 500, 600, 600)], 1) == []


def test_preparar_pone_la_unidad_de_la_cuadra_aunque_ninguna_casa_la_dibuje():
    # Arrange: en la cara no hay ninguna huella viva; solo la cuadra del plano
    ds = datos([])

    # Act
    r = preparar(ds, [], [], [box(0, 0, 100, 100)], 5, 1, cuadras=[cuadra_de_prueba()])

    # Assert: una manzana nueva, con su retiro de 1 m como todas
    assert [m['referencia'] for m in r['manzanas']] == ['C5-prueba-casas']
    assert Polygon(r['manzanas'][0]['limite']).bounds == (4, 61, 96, 96)


def test_preparar_sin_la_cuadra_de_la_epoca_no_cambia_nada():
    ds = datos([box(5, 5, 45, 45)])
    sin = preparar(ds, [], [], [box(0, 0, 100, 100)], 5, 1)
    otra = preparar(ds, [], [], [box(0, 0, 100, 100)], 5, 1, cuadras=[cuadra_de_prueba(6)])
    assert otra == sin


def test_en_la_zona_de_la_cuadra_solo_cuentan_sus_unidades_y_no_las_huellas():
    # Arrange: una huella al norte de la unidad, dentro de la zona; sin la cuadra arma su propia manzana (M5-…)
    ds = datos([box(5, 5, 45, 45)])

    # Act
    r = preparar(ds, [], [], [box(0, 0, 100, 100)], 5, 1, cuadras=[cuadra_de_prueba()])

    # Assert: lo que la cuadra no pone (la plaza, el mercado, el pasaje) no lo llena la envolvente de las huellas
    assert [m['referencia'] for m in r['manzanas']] == ['C5-prueba-casas']


def test_la_huella_que_sale_de_la_zona_de_la_cuadra_se_recorta_a_su_borde():
    from manzanas_modernas import sin_zonas_de_cuadras
    refs = [{'id': 'M5-0001', 'poligono': [[50, 0], [150, 0], [150, 50], [50, 50]], 'huecos': []},
            {'id': 'M5-0002', 'poligono': [[10, 10], [40, 10], [40, 40], [10, 40]], 'huecos': []}]
    quedan = sin_zonas_de_cuadras(refs, [cuadra_de_prueba()])
    assert [q['id'] for q in quedan] == ['M5-0001']
    assert Polygon(quedan[0]['poligono']).bounds == (100, 0, 150, 50)
