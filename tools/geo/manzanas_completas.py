"""Completa el tejido ya visible de 1772 y recorta el plan sin inventar calles.
Las huellas de respaldo son inferencias geométricas del visor, no linderos históricos aprobados.
"""
import json
from copy import deepcopy
import sys
import random
import hashlib
from pathlib import Path
import numpy as np
from PIL import Image
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union, polylabel
from shapely.strtree import STRtree
from shapely.geometry.polygon import orient
from union_robusta import unir
from hitos_manzanas import hitos_de_epoca, OCUPA_BUENA_PARTE, ROCE_M2
from plazas_manzanas import abrir_plazas
from ids_manzanas import ids_estables
from casas_1772 import depurar, leer_relieve

Image.MAX_IMAGE_PIXELS = None  # el plano base mide 18600 × 14800


def partes(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for q in getattr(g, 'geoms', []) for p in partes(q)]


def anillo(p):
    return [list(v) for v in orient(p, sign=1).exterior.coords[:-1]]


def semilla(s):
    return int(hashlib.sha256(s.encode()).hexdigest()[:16], 16)


PLAZA = 'plaza-bolivar'  # el claro de la Plaza Mayor: nunca es manzana


def solares_de_hitos(hitos, ocupados, parcelas, raiz, metro):
    """El solar de un hito chico es una parcela más de su cuadra (specs/13, R13: el hito chico va dentro de la manzana,
    que se conserva entera). La ciudad ya no trae las casas que el hito suprime, así que la envolvente de las parcelas
    visibles dejaba una muesca con la forma del solar y el hito quedaba en la calle. → [(solar, índices de las
    parcelas que toca)] para cada hito en pie en 1772 cuyo recinto toca (a menos de 1 m) parcelas sin manzana de la
    referencia y mide menos que la mitad (OCUPA_BUENA_PARTE) de la manzana que forma con ellas. El hito suelto, el
    que es buena parte de la cuadra (R13 la retira), el que cae en una manzana de la referencia y la plaza no dan
    solar. `raiz` da el grupo de una parcela; quien llama une los grupos que el solar toca."""
    if not parcelas:
        return []
    arbol, m2, salida = STRtree(parcelas), metro*metro, []
    for h in sorted(hitos_de_epoca(hitos, 1), key=lambda h: h['id']):
        if h['id'] == PLAZA:
            continue
        libre = h['recinto'].difference(ocupados)
        if libre.area*m2 < ROCE_M2 or libre.area < .5*h['recinto'].area:
            continue
        # de un recinto en varias partes, solo las que tocan parcelas: la suelta no es de esta cuadra
        cerca = [(t, sorted(int(j) for j in arbol.query(t, predicate='dwithin', distance=1/metro))) for t in partes(libre)]
        solar = unary_union([t for t, js in cerca if js])
        tocadas = sorted({j for _, js in cerca for j in js})
        if not tocadas or solar.area*m2 < ROCE_M2:
            continue
        grupos = {raiz(j) for j in tocadas}
        cuadra = unary_union([p for j, p in enumerate(parcelas) if raiz(j) in grupos]+[solar])
        if solar.area >= OCUPA_BUENA_PARTE*cuadra.area:
            continue
        salida.append((solar, tocadas))
    return salida


def completar(datos, seleccion, hitos, metro, plazuelas=()):
    vertices = datos['vertices']
    vivos = [i for i, (n, f) in enumerate(datos['vida']) if n <= 1 and (not f or f > 1)]
    huellas = []
    for i in vivos:
        inicio, n = datos['techos'][i][:2]
        huellas.append(Polygon([vertices[2*j:2*j+2] for j in range(inicio, inicio+n)]).buffer(0))
    ms = deepcopy(seleccion['manzanas'])
    contornos = [Polygon(m['poligono']) for m in ms]
    ocupados = unary_union(contornos)
    restantes, originales = [], []
    for i, h in zip(vivos, huellas):
        if h.is_empty:
            continue
        mejor = max(range(len(ms)), key=lambda j: h.intersection(contornos[j]).area, default=None)
        if mejor is not None and h.intersection(contornos[mejor]).area >= .5*h.area:
            ms[mejor].setdefault('indicesOriginales', []).append(i)
            continue
        libre = h.difference(ocupados)
        if not libre.is_empty:
            restantes.append(libre)
            originales.append(i)
    # Unir parcelas que se tocan o tienen una junta de menos de 1 m; nunca atravesar una calle de 6 m.
    arbol = STRtree(restantes)
    padres = list(range(len(restantes)))
    def raiz(i):
        while padres[i] != i:
            padres[i] = padres[padres[i]]
            i = padres[i]
        return i
    for i, g in enumerate(restantes):
        for j in arbol.query(g, predicate='dwithin', distance=1/metro):
            padres[raiz(i)] = raiz(int(j))
    # El solar de cada hito chico entra a la cuadra que toca; si la partía en dos, la vuelve a unir.
    solares = []
    for solar, tocadas in solares_de_hitos(hitos, ocupados, restantes, raiz, metro):
        for j in tocadas[1:]:
            padres[raiz(j)] = raiz(tocadas[0])
        solares.append((solar, tocadas[0]))
    grupos, solares_de = {}, {}
    for i in range(len(restantes)):
        grupos.setdefault(raiz(i), []).append(i)
    for solar, j in solares:
        solares_de.setdefault(raiz(j), []).append(solar)
    reservas = [(h['id'], Polygon(p)) for h in hitos if h.get('nace', 0) <= 1 and (not h.get('muere') or h['muere'] > 1)
                for p in (h.get('suprime') or h.get('planta', []))]
    protegidos = unary_union([p for id, p in reservas if id == PLAZA])
    # El id sale del ancla de la cuadra (ids_manzanas.py), no del índice de sus casas en la lista de la ciudad: un
    # cambio en un punto ya no corre los ids (ni re-siembra las casas) del resto de la ciudad (#269).
    lista = list(grupos.values())
    uniones = [unary_union([restantes[i] for i in g]+solares_de.get(raiz(g[0]), [])) for g in lista]
    nombres = ids_estables(uniones, 'V1772')
    orden = sorted(range(len(lista)), key=lambda n: (-unary_union([restantes[i] for i in lista[n]]).convex_hull.area, nombres[n]))
    for n in orden:
        grupo, union = lista[n], uniones[n]
        del_grupo = solares_de.get(raiz(grupo[0]), [])
        # Cerrar juntas y rellenar patios interiores, conservando las concavidades del perímetro.
        cerrada = union.buffer(.51/metro, join_style=2).buffer(-.51/metro, join_style=2)
        for k, q in enumerate(partes(cerrada)):
            limite = Polygon(q.exterior).difference(ocupados).difference(protegidos)
            for l, p in enumerate(partes(limite)):
                if p.area*metro*metro < 1:
                    continue
                id = f"{nombres[n]}-{k}-{l}"
                rect = orient(p.minimum_rotated_rectangle, sign=1)
                puntos = anillo(rect)
                # El frente largo evita solares diminutos en las bandas estrechas de la periferia.
                if Point(puntos[0]).distance(Point(puntos[1])) < Point(puntos[1]).distance(Point(puntos[2])):
                    puntos = puntos[1:]+puntos[:1]
                # lo que de cada solar quedó en esta manzana: el retiro (retiro_manzanas.py) no lo recorta
                suyos = [anillo(t) for s in del_grupo for t in partes(s.intersection(p)) if t.area*metro*metro >= ROCE_M2]
                ms.append({'id': id, 'poligono': puntos, 'limite': anillo(p),
                           'huecos': [[list(v) for v in h.coords[:-1]] for h in p.interiors],
                           'procedencia': 'envolvente de parcelas visibles contiguas; lindero inferido',
                           'indicesOriginales': [originales[i] for i in grupo],
                           'reservas': [{'id': nombre, 'poligono': anillo(r)} for nombre, r in reservas if r.intersects(p)],
                           **({'solaresDeHitos': suyos} if suyos else {}),
                           'areaM2': p.area*metro*metro})
                ocupados = unary_union([ocupados,p])
    # Las plazuelas del registro abren las manzanas al nacer (specs/13, R7; mecanismo 2 de #245), sean de la referencia o
    # envolventes. El recinto de un hito en pie no es plaza, y la plaza que ya tiene modelo (un hito de suelo abierto,
    # `transitable`) no abre nada.
    en_pie = [h for h in hitos if h.get('nace', 0) <= 1 and (not h.get('muere') or h['muere'] > 1)]
    modeladas = [p for h in en_pie if h.get('transitable') for p in h.get('planta', [])]
    recintos = [p for h in en_pie if not h.get('transitable') for p in (h.get('suprime') or h.get('planta', []))]
    apertura = abrir_plazas(ms, plazuelas, metro, modeladas, recintos)
    cambiadas = {m['id']: m for m in apertura['manzanas'] if 'recortadaDe' not in m}
    ms = [cambiadas.get(m['id'], m) for m in ms if not cambiadas.get(m['id'], {}).get('retiradaPorRecorte')]
    ms += [m for m in apertura['manzanas'] if 'recortadaDe' in m]
    return {'manzanas': ms, 'originales1772': vivos, 'plazuelasAbiertas': apertura['aperturas'],
            'procedencia': 'referencia cuando existe; contorno de las huellas actuales en el resto'}


def abrir_corral(m):
    """Cede un solar pequeño, o el fondo de la única casa, para dejar vegetación real."""
    casas = m['casas']
    if len(casas) > 1:
        menor = min(range(len(casas)), key=lambda i: Polygon(casas[i]['huella']).area)
        m['casas'] = [c for i,c in enumerate(casas) if i != menor]
    elif casas:
        c = casas[0]
        p = Polygon(c['huella'])
        rect = list(p.minimum_rotated_rectangle.exterior.coords)[:4]
        a,b,c2,d = rect
        medio = lambda u,v: [(u[0]+v[0])/2,(u[1]+v[1])/2]
        recorte = Polygon([a,b,medio(b,c2),medio(a,d)])
        trozos = partes(p.intersection(recorte))
        if not trozos:
            raise ValueError(f"{m['id']}: no se pudo reservar un corral")
        m['casas'] = [{**c, 'huella': anillo(max(trozos,key=lambda q:q.area))}]
    else:
        raise ValueError(f"{m['id']}: el edificio histórico no deja espacio para árboles")
    m['ajusteCorral'] = m.get('ajusteCorral',0)+1


AREA_MINIMA_PATIO_M2 = .8  # un patio más chico no admite un árbol
MARGEN_ALA_M = 40  # src/alas.js MARGEN_M: cuánto se estiran hacia afuera las alas del borde del lote
EPS_ALA_M = .02    # src/alas.js EPS: un ala a menos de esto del borde del lote lo toca
ALA_FRENTE, ALA_ESQUINA_IZQ, ALA_ESQUINA_DER = 2, 6, 7  # src/alas.js ALA
ALAS_CON_TEJADO = {3, 4, 5, 8}  # cruzada, laterales y fondo: estiradas como en planDeAlas


def techos_de_casa(c, metro):
    """La parte de la huella bajo tejado, como la dibuja planDeAlas (src/alas.js): la crujía y sus esquinas
    como frenteYEsquinas (del ancho de la crujía, unidas a inglete), y las demás alas estiradas hacia afuera
    si tocan el borde del marco, antes de recortarlas con la huella. alzado dibuja cada tejado aunque pise un
    patio, así que los patios y el solar no le restan nada: solo quedan abiertos donde ningún tejado los cubre."""
    ox, oy, ex, ey, ancho, fondo = c['marco'][:6]
    margen, eps = MARGEN_ALA_M/metro, EPS_ALA_M/metro
    def caja(x0, y0, x1, y1):
        return Polygon([[ox+x*ex-y*ey, oy+x*ey+y*ex] for x, y in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]])
    def estirada(x0, y0, x1, y1):
        x0, y0 = (-margen if x0 <= eps else x0), (-margen if y0 <= eps else y0)
        x1, y1 = (ancho+margen if x1 >= ancho-eps else x1), (fondo+margen if y1 >= fondo-eps else y1)
        return caja(x0, y0, x1, y1)
    de = {a[0]: a for a in c['alas']}
    frente = de.get(ALA_FRENTE)
    if frente is None:
        raise ValueError('alas: la casa no trae la crujía del frente')
    cruj = frente[4]
    hasta = lambda a: fondo+margen if a[4] >= fondo-eps else a[4]
    techos = [caja(-margen, -margen, ancho+margen, cruj)]
    if ALA_ESQUINA_IZQ in de:
        techos.append(caja(-margen, -margen, cruj, hasta(de[ALA_ESQUINA_IZQ])))
    if ALA_ESQUINA_DER in de:
        techos.append(caja(ancho-cruj, -margen, ancho+margen, hasta(de[ALA_ESQUINA_DER])))
    techos += [estirada(*a[1:]) for a in c['alas'] if a[0] in ALAS_CON_TEJADO]
    return Polygon(c['huella']).buffer(0).intersection(unary_union(techos))


def cubierta_por_hitos(m, limite, edificios):
    """Red de seguridad de R13 (specs/13): la manzana que un hito ocupa se retira antes de llegar acá
    (hitos_manzanas.py). Si una que se conserva (hito chico, o un roce) no tiene casas que ceder y el hito no le
    deja lugar a un árbol, queda sin árboles en vez de detener la regeneración."""
    return not m['casas'] and edificios.intersection(limite).area > 0


def sin_arboles(m):
    m['arboles'], m['arbolesObjetivo'], m['cubiertaPorHito'] = [], 0, True


def calzada_de_ejes(ejes, nucleo_m, metro):
    """El núcleo de calzada de unos ejes (listas de puntos en px): `nucleo_m` de ancho, la mitad a cada lado del eje,
    como lo dibuja el suelo del sitio (tools/calles-epoca-lib.mjs: NUCLEO_M y la distancia al segmento)."""
    return unary_union([LineString(e).buffer(nucleo_m / 2 / metro) for e in ejes if len(e) > 1])


def vedado(ejes, nucleo_m, agua, metro):
    """Donde no puede haber casas ni árboles: la calzada de `ejes` y el agua ([[contorno, …huecos], …], en px; #977).
    None si no hay nada que vedar."""
    cuerpos = [Polygon(c[0], c[1:]).buffer(0) for c in agua or []]
    calles = [calzada_de_ejes(ejes, nucleo_m, metro)] if ejes else []
    return unary_union(calles + cuerpos) if calles or cuerpos else None


def recortar_con_reservas(ms, obstaculos_hitos, metro, reservas, *, calzada=None, **opciones):
    """Solo las manzanas que tocan la vía se vuelven a intersectar.
    Aplicar difference a las demás puede reordenar anillos y cambiar la siembra.
    """
    if not reservas:
        return recortar_y_arbolar(ms, obstaculos_hitos, metro, calzada=calzada, **opciones)
    via = unary_union([Polygon(p) for p in reservas])
    dentro, fuera = [], []
    for i, m in enumerate(ms):
        limite = Polygon(m.get('limite', m['poligono']), m.get('huecos', [])).buffer(0)
        (dentro if via.intersects(limite) else fuera).append(i)
    resultado = list(ms)
    for indices, zona in [(fuera, calzada), (dentro, via if calzada is None else calzada.union(via))]:
        if indices:
            grupo = recortar_y_arbolar([ms[i] for i in indices], obstaculos_hitos, metro, calzada=zona, **opciones)
            for i, m in zip(indices, grupo, strict=True):
                resultado[i] = m
    return resultado


def recortar_y_arbolar(ms, obstaculos_hitos, metro, intento=0, *, indexar_hitos=False, calzada=None, edificado=None, altura=None):
    """Recorta las casas al límite de su manzana y siembra los árboles en lo que queda libre. Con `calzada` (el núcleo
    de las calles de la época, en px), tampoco entra ahí ninguna casa ni ningún árbol (R2, #799): la casa conserva el
    trozo mayor fuera de la calle y la manzana anota en `recorteCalzadaM2` cuánto perdieron sus casas. Con `edificado`
    (la máscara del plano de 1772) las casas pasan además por casas_1772.depurar, que en las manzanas parciales la mira y con `altura` quita las alas enterradas."""
    if intento == 0:
        ms = deepcopy(ms)
    plantas = [Polygon(p).buffer(0) for p in obstaculos_hitos]
    indice = STRtree(plantas) if indexar_hitos else None
    edificios = None if indexar_hitos else unir(plantas)
    for m in ms:
        limite = Polygon(m.get('limite', m['poligono']),m.get('huecos',[])).buffer(0)
        if indice is not None:
            edificios = unir([plantas[int(i)] for i in indice.query(limite)])
        libre = limite if calzada is None else limite.difference(calzada)
        casas, recorte = [], 0.0
        for c in m['casas']:
            huella = Polygon(c['huella'])
            inter = huella.intersection(libre)
            if calzada is not None:
                recorte += huella.intersection(limite).intersection(calzada).area
            trozos = [p for p in partes(inter) if p.area*metro*metro >= 3 and not p.interiors]
            if not trozos:
                continue
            p = max(trozos, key=lambda p: p.area)
            casas.append({**c, 'huella': anillo(p)})
        if edificado is not None and intento == 0:
            casas, m['depuradas'] = depurar(casas, metro, edificado if m.get('parcial') else None, altura)
        m['casas'] = casas
        if recorte > 0:
            m['recorteCalzadaM2'] = round(recorte * metro * metro, 3)
        techos = [techos_de_casa(c, metro) for c in casas]
        verde = libre.difference(unary_union(techos)).difference(edificios).buffer(-.25/metro)
        zonas = [p for p in partes(verde) if p.area*metro*metro > AREA_MINIMA_PATIO_M2]
        if not zonas:
            if cubierta_por_hitos(m, limite, edificios):
                sin_arboles(m)
                continue
            if intento >= 12: raise ValueError(f"{m['id']}: no queda espacio libre para árboles")
            abrir_corral(m)
            recortar_y_arbolar([m], obstaculos_hitos, metro, intento+1, indexar_hitos=indexar_hitos, calzada=calzada,
                                edificado=edificado, altura=altura)
            continue
        rng = random.Random(semilla(m['id']))
        area = limite.area*metro*metro
        objetivo = max(2, min(60, round(area*(.0008+.005*rng.random()**2))))
        candidatos = []
        # El punto más interior garantiza un árbol incluso en un patio pequeño o irregular.
        for z in zonas:
            p = polylabel(z, tolerance=.25/metro)
            candidatos.append((round(p.x), round(p.y)))
        x0,y0,x1,y1 = verde.bounds
        candidatos.extend((round(rng.uniform(x0,x1)),round(rng.uniform(y0,y1))) for _ in range(max(800, objetivo*100)))
        arboles = []
        for x,y in candidatos:
            p = Point(x,y)
            if not verde.contains(p):
                continue
            margen = p.distance(verde.boundary)
            r = int(min(rng.uniform(1.4,3.6)/metro, margen*.8)*metro*10)/(metro*10)
            if r*metro < .35 or any(Point(a['x'],a['y']).distance(p) < max(1.5/metro,(r+a['r'])*.68) for a in arboles):
                continue
            arboles.append({'x':x,'y':y,'r':r,'nace':1,'muere':2})
            if len(arboles) >= objetivo:
                break
        if not arboles:
            if cubierta_por_hitos(m, limite, edificios):
                sin_arboles(m)
                continue
            if intento >= 12: raise ValueError(f"{m['id']}: ningún árbol cabe sin invadir tejados")
            abrir_corral(m)
            recortar_y_arbolar([m], obstaculos_hitos, metro, intento+1, indexar_hitos=indexar_hitos, calzada=calzada,
                                edificado=edificado, altura=altura)
            continue
        m['arboles'] = arboles
        m['arbolesObjetivo'] = objetivo
    return ms


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    if sys.argv[1] == 'completar':
        datos = json.loads(Path(sys.argv[2]).read_text())
        plazuelas = entrada.get('plazuelas')
        if plazuelas is None:
            from plazuelas import plazuelas_en_1936
            plazuelas = [{'id': p['id'], 'poligono': anillo(p['poligono'])} for p in plazuelas_en_1936()]
        resultado = completar(datos, entrada['seleccion'], entrada['hitos'], entrada['metro'], plazuelas)
    else:
        calzada = vedado(entrada.get('ejesCalzada'), entrada.get('nucleoCalzadaM'), entrada.get('agua'), entrada['metro'])
        plano = entrada.get('depurar1772')
        edificado = np.asarray(Image.open(plano)) > 0 if plano else None
        altura = leer_relieve(entrada['relieve'], edificado.shape[1], edificado.shape[0]) if plano else None
        resultado = recortar_con_reservas(entrada['manzanas'], entrada['obstaculosHitos'], entrada['metro'],
                                       entrada.get('reservasViales'),
                                       edificado=edificado, altura=altura,
                                       indexar_hitos=entrada.get('indexarHitos',False), calzada=calzada)
    json.dump(resultado, sys.stdout, separators=(',', ':'))
