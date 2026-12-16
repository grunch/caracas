"""Envolventes del tejido ya documentado, separadas por calles; no es un censo histórico."""
import json
import sys
from pathlib import Path
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid
from shapely.strtree import STRtree
from manzanas_completas import partes, anillo
from ampliacion_manzanas import seleccionar_ampliacion
from retiro_manzanas import retraer
from frentes_1936 import casas_por_frente, frentes, lotes_de
from ids_manzanas import ids_estables

ZONAS_SIN_MANZANA = Path(__file__).resolve().parent / 'referencias' / '1936-sin-manzana.json'
CUADRAS_1936 = Path(__file__).resolve().parent / 'referencias' / '1936-cuadras.json'  # #639
ESTILO_PUBLICO = 9      # tools/geo/vectorizar.py: la tinta oscura del plano de 1936 (rayados, y también vías y letras)
DENTRO_DE_LA_ZONA = .5  # parte de la huella que tiene que caer en la zona para no contar
RETIRO_DE_CARA_M = 3    # la envolvente de una cara queda a esta distancia de los ejes que la rodean
DENTRO_DE_LA_CARA = .5  # parte de una huella que cruza un eje que tiene que caer dentro de su cara, menos el retiro
CLASES_1936 = Path('fuentes/derivados/1936/segmentacion/mosaico/clases-costura.png')
COSTURA_1936 = Path('fuentes/derivados/1936/costura-mascara.png')  # tools/geo/costura.py: lo reconstruido al coser
VERDE_1936 = (5, 6)     # tools/geo/segmentar_clases.py: VERDE y CULTIVO (las plazas del plano de 1936 salen en las dos)
EPOCA_DEL_PLANO_1936 = 5
SOBRE_EL_VERDE = .5     # parte de una huella posterior a 1936 que tiene que caer en el verde de ese plano para no contar


def zonas_sin_manzana(datos):
    """Los polígonos de tools/geo/referencias/1936-sin-manzana.json (píxeles del mosaico)."""
    return [Polygon(z['poligono']).buffer(0) for z in datos['zonas']]


def es_tinta_sin_manzana(p, estilo, zonas):
    """La huella de «edificio público» que cae mayormente en una zona sin manzana: vías de un patio o una letra."""
    return estilo == ESTILO_PUBLICO and any(p.intersection(z).area >= DENTRO_DE_LA_ZONA * p.area for z in zonas)


def contornos(datos, epoca, caras, metro, sin_manzana=(), verde=None, filtrar=True, quitadas=None):
    """Las envolventes de las huellas vivas en la época, ordenadas de norte a sur (el id sale de la geometría, ids_manzanas.py).

    Con `filtrar`, no cuentan la tinta sin manzana, las huellas en la calle (esta_en_la_calle) ni las que nacen
    después del plano de 1936 sobre su verde, dentro de su red: `verde(p)` es la parte de p sobre las plazas y
    jardines de ese plano (la trama de la Plaza San Martín leída como edificado en 1946). Fuera de la red, ese verde
    son cultivos sobre los que la ciudad creció para 1946. Las que no cuentan se añaden a `quitadas`."""
    indice = STRtree(caras)
    grupos, sueltas, interiores = {}, [], {}

    def interior(k):
        if k not in interiores:
            interiores[k] = interior_de(caras[k], metro)
        return interiores[k]

    for t, (n, f) in zip(datos['techos'], datos['vida']):
        if n > epoca or f and f <= epoca:
            continue
        inicio, cuantos = t[:2]
        p = Polygon([datos['vertices'][2*j:2*j+2] for j in range(inicio, inicio+cuantos)]).buffer(0)
        if p.is_empty:
            continue
        k = cara_de(p, indice, caras)
        if filtrar and (es_tinta_sin_manzana(p, t[3], sin_manzana)
                        or k is not None and (sobre_el_verde(p, n, verde) or esta_en_la_calle(p, caras[k], interior(k)))):
            if quitadas is not None:
                quitadas.append(p)
        elif k is None:
            sueltas.append(p)
        else:
            grupos.setdefault(k, []).append(p)
    salida = []
    for k, ps in sorted(grupos.items()):
        # La envolvente llena patios, pero nunca la calle que separa dos caras.
        # No se llena toda la cara: una casa aislada no urbaniza una cuadra vacía.
        salida.extend(partes(unary_union(ps).convex_hull.intersection(interior(k))))
    # Fuera de la red, solo se juntan huellas contiguas (juntas menores que 1 m).
    juntas = unary_union([p.buffer(.51/metro, join_style=2) for p in sueltas])
    for p in partes(juntas):
        salida.extend(partes(Polygon(p.exterior).buffer(-.51/metro, join_style=2)))
    salida.sort(key=lambda p: (p.bounds[1], p.bounds[0], p.area))
    return salida


def sobre_el_verde(p, nace, verde):
    return verde is not None and nace > EPOCA_DEL_PLANO_1936 and verde(p) >= SOBRE_EL_VERDE


def verde_de_1936(clases):
    """La parte de una huella (píxeles del mosaico) sobre el verde de `clases`, el ráster del plano: los píxeles cuyo
    centro cae en la huella (en una huella más chica que un píxel, los de su caja)."""
    import numpy as np
    import shapely

    def fraccion(p):
        x0, y0, x1, y1 = (max(int(v), 0) for v in p.bounds)
        caja = clases[y0:y1 + 1, x0:x1 + 1]
        if not caja.size:
            return 0.
        ys, xs = np.mgrid[y0:y0 + caja.shape[0], x0:x0 + caja.shape[1]]
        dentro = shapely.contains_xy(p, xs + .5, ys + .5)
        verde = np.isin(caja, VERDE_1936)
        return float(verde[dentro].mean() if dentro.any() else verde.mean())

    return fraccion


def interior_de(cara, metro):
    """La cara sin el retiro de calzada: hasta donde llega la envolvente de sus huellas."""
    return cara.buffer(-RETIRO_DE_CARA_M / metro, join_style=2)


def esta_en_la_calle(p, cara, interior):
    """La huella cruza un eje de su cara y tiene menos de la mitad dentro de su interior (`interior_de`): está en la
    calle (una casa de una época anterior sobre la calle de 1936, Candilito en 1911, #269) y no estira la envolvente
    de la cuadra."""
    return not cara.contains(p) and p.intersection(interior).area < DENTRO_DE_LA_CARA * p.area


def cara_de(p, indice, caras):
    """La cara de la red donde contornos() agrupa la huella (la de menor índice que cubre su punto), o None."""
    punto = p.representative_point()
    return min((int(k) for k in indice.query(punto) if caras[k].covers(punto)), default=None)


def caras_de(huellas, caras):
    indice = STRtree(caras)
    return {k for k in (cara_de(p, indice, caras) for p in huellas) if k is not None}


def valida(g):
    return g if g.is_valid else make_valid(g)


def sin_la_tinta(todos, limpios, quitadas, epoca, caras=(), caras_con_tinta=()):
    """(id, envolvente) de las referencias sin las huellas quitadas, con los ids de `todos` (sin quitar nada).

    Solo cambian las envolventes que toca una huella quitada; las demás salen tal cual de `todos`, con su id y su
    anillo: el id siembra las casas (tools/manzanas-modernas.mjs) y unary_union, con otras entradas, puede mover
    vértices o juntas lejos de las zonas. Quitar huellas solo achica las envolventes: cada pieza nueva cae dentro de
    la vieja de la que sale y lleva su id; la segunda pieza de una misma vieja, una letra."""
    nombres = ids_estables(todos, f'M{epoca}')
    indice, validas = STRtree(quitadas), [valida(t) for t in todos]
    # Las áreas y los cruces se miden con copias válidas (una envolvente suelta puede salir con un hueco que toca su
    # borde); la salida lleva las envolventes tal cual.
    # Tocada: la que pisa una huella quitada, o la de una cara donde cayó una (una tinta que cae entera en el retiro
    # de 3 m agranda la envolvente de su cara sin tocar el contorno recortado).
    en_cara = lambda t: any(caras[k].covers(t.representative_point()) for k in caras_con_tinta)
    tocadas = {i for i, t in enumerate(validas) if any(t.intersects(quitadas[int(j)]) for j in indice.query(t)) or en_cara(t)}
    if not tocadas:
        return list(zip(nombres, todos))
    indice_todos, piezas = STRtree(todos), {}
    for p in limpios:
        # la envolvente de la que sale es la que más la cubre (una suelta puede pisar la de una cara)
        q = valida(p)
        k = max(map(int, indice_todos.query(p)), key=lambda j: (validas[j].intersection(q).area, -j), default=None)
        if k in tocadas:
            piezas.setdefault(k, []).append(p)
    salida = []
    for i, t in enumerate(todos):
        if i not in tocadas:
            salida.append((nombres[i], t))
            continue
        for n, p in enumerate(piezas.get(i, [])):
            salida.append((nombres[i] + ('' if n == 0 else chr(97 + n)), p))
    return salida


def referencias(datos, epoca, caras, metro, sin_manzana=(), verde=None):
    todos, quitadas = contornos(datos, epoca, caras, metro, filtrar=False), []
    limpios = contornos(datos, epoca, caras, metro, sin_manzana, verde, quitadas=quitadas)
    if quitadas:
        pares = sin_la_tinta(todos, limpios, quitadas, epoca, caras, caras_de(quitadas, caras))
    else:
        pares = list(zip(ids_estables(todos, f'M{epoca}'), todos))
    return [{'id': ident, 'poligono': anillo(p), 'huecos': [[list(v) for v in h.coords[:-1]] for h in p.interiors], 'estado': 'extraida',
             'ocupacion': 'edificada', 'procedencia': 'envolvente de huellas vivas del mapa, limitada por calles'}
            for ident, p in pares if p.area*metro**2 >= 12]


def referencias_de_cuadras(cuadras, caras, metro):
    """Las unidades de las cuadras que el plano de 1936 parte (#639, tools/geo/referencias/1936-cuadras.json) como
    referencias de la época: cada lectura recortada al interior de su cara (`interior_de`, la de menor índice que
    cubre su punto representativo), como la envolvente de las huellas de una cara. Se suman a las de las huellas
    porque ninguna casa del plano las dibuja: la cuadra estaba heredada entera. La que no cae en ninguna cara no
    da referencia."""
    indice, salida = STRtree(caras), []
    for c in cuadras:
        for u in c['unidades']:
            p = Polygon(u['poligono']).buffer(0)
            k = cara_de(p, indice, caras)
            if k is None:
                continue
            for q in partes(p.intersection(interior_de(caras[k], metro))):
                salida.append({'id': f"C{c['epoca']}-{c['id']}-{u['id']}", 'poligono': anillo(q), 'huecos': [],
                               'estado': 'extraida', 'ocupacion': 'edificada',
                               'procedencia': f"unidad de la cuadra {c['id']} del plano de 1936, leída a mano "
                                              '(tools/geo/referencias/1936-cuadras.json)'})
    return salida


def sin_zonas_de_cuadras(refs, cuadras):
    """Las referencias de las huellas sin lo que cae en la zona de una cuadra (#639): ahí solo cuentan las unidades
    leídas en el plano. Sin esto, la envolvente de las casas de la cuadra la llenaría entera, plaza y pasaje incluidos.
    Cada pedazo que queda conserva el id (con -c<n> desde el segundo)."""
    if not cuadras:
        return refs
    zonas = unary_union([Polygon(c['zona']) for c in cuadras])
    salida = []
    for r in refs:
        p = Polygon(r['poligono'], r.get('huecos', [])).buffer(0)
        if not p.intersects(zonas):
            salida.append(r)
            continue
        for i, q in enumerate(partes(p.difference(zonas))):
            salida.append({**r, 'id': r['id'] if i == 0 else f"{r['id']}-c{i}", 'poligono': anillo(q),
                           'huecos': [anillo(Polygon(h)) for h in q.interiors]})
    return salida


def quitar_franjas_sin_espacio(seleccion, metro):
    utiles, descartadas = [], []
    for m in seleccion['manzanas']:
        p = Polygon(m.get('limite', m['poligono']), m.get('huecos', [])).buffer(0)
        bordes = list(p.minimum_rotated_rectangle.exterior.coords)
        largo = max(((b[0]-a[0])**2+(b[1]-a[1])**2)**.5 for a,b in zip(bordes,bordes[1:]))
        if p.area*metro**2 < 12 or p.area/max(largo,1e-9)*metro < 2:
            descartadas.append({'id':m['id'],'referencia':m['referencia'],'motivo':'sin espacio útil después del retiro'})
        else:
            utiles.append(m)
    ids = {m['id'] for m in utiles}
    for r in seleccion['cobertura']:
        if r['estado'] == 'ampliacion':
            r['unidades'] = [i for i in r['unidades'] if i in ids]
            if not r['unidades']:
                r['estado'] = 'sin_area_nueva_util'
    seleccion['manzanas'], seleccion['descartadasTrasRetiro'] = utiles, descartadas
    return seleccion


def agregar_frentes(seleccion, refs, heredadas, hitos, ejes, epoca, metro, edificado):
    """En 1936, lo que el plano dibuja edificado entre una heredada y su fachada es una manzana del plano
    (tools/geo/frentes_1936.py, #269). Se suman a la selección antes del retiro, como las demás."""
    if edificado is None or epoca != EPOCA_DEL_PLANO_1936:
        return seleccion
    estados = {c['id']: c for c in seleccion['cobertura']}
    de_heredadas = [r for r in refs if estados.get(r['id'], {}).get('estado') == 'heredada']
    ocupados = [Polygon(m.get('limite', m['poligono']), m.get('huecos', [])).buffer(0) for m in heredadas]
    nuevas = [Polygon(m['limite'], m.get('huecos', [])).buffer(0) for m in seleccion['manzanas']]
    piezas = frentes(de_heredadas, ocupados, nuevas, ejes, edificado, hitos, epoca, metro)
    por_ref = {}
    for m in piezas:
        por_ref.setdefault(m['referencia'], []).append(m['id'])
    cobertura = [{**c, 'frentes': por_ref[c['id']]} if c['id'] in por_ref else c for c in seleccion['cobertura']]
    return {**seleccion, 'manzanas': seleccion['manzanas'] + piezas, 'cobertura': cobertura}


def casas_detras(manzanas, datos, epoca, metro, ejes):
    """Las manzanas, con `casasDetras` en cada frente: las casas heredadas que miran a él (`casas_por_frente`)."""
    indices = [k for k, m in enumerate(manzanas) if 'lotes' in m]
    if not indices:
        return manzanas
    detras = casas_por_frente(datos, [Polygon(manzanas[k]['limite']) for k in indices], epoca, metro, ejes)
    por_k = {k: detras.get(j, []) for j, k in enumerate(indices)}
    return [{**m, 'casasDetras': por_k[k]} if k in por_k else m for k, m in enumerate(manzanas)]


def preparar(datos, heredadas, hitos, caras, epoca, metro, sin_manzana=(), verde=None, edificado=None, ejes=None,
             cuadras=()):
    """`ejes`: las líneas de los tramos de 1936, contra las que se mide si un frente llega a la calle (sin ellas, los
    bordes de las caras). `cuadras`: las de tools/geo/referencias/1936-cuadras.json; solo cuentan las de `epoca`."""
    de_la_epoca = [c for c in cuadras if c['epoca'] == epoca]
    refs = sin_zonas_de_cuadras(referencias(datos, epoca, caras, metro, sin_manzana, verde), de_la_epoca)
    refs += referencias_de_cuadras(de_la_epoca, caras, metro)
    seleccion = seleccionar_ampliacion(refs, heredadas, hitos, metro, epoca, 'extraida', indexar_ocupacion=epoca >= 5)
    ejes = [c.exterior for c in caras] if ejes is None else ejes
    seleccion = agregar_frentes(seleccion, refs, heredadas, hitos, ejes, epoca, metro, edificado)
    seleccion['manzanas'] = retraer(seleccion['manzanas'], 1, metro)
    # los lotes de un frente, sobre lo que queda tras el retiro: sin lotes no hay frente
    seleccion['manzanas'] = [{**m, 'lotes': lotes_de(Polygon(m['limite']), ejes, metro)} if 'lotes' in m else m
                             for m in seleccion['manzanas']]
    seleccion['manzanas'] = [m for m in seleccion['manzanas'] if m.get('lotes', True)]
    # y la fila de casas de la heredada que queda detrás de cada frente se retira (decisión del dueño en #559)
    seleccion['manzanas'] = casas_detras(seleccion['manzanas'], datos, epoca, metro, ejes)
    # En todas las épocas modernas: una franja que tras el retiro no da 12 m² ni 2 m de ancho no es manzana, y si se
    # quedara le tocaría una casa que no cabe (M4-0374-A0, retiro-1911).
    quitar_franjas_sin_espacio(seleccion, metro)
    seleccion['referencias'] = len(refs)
    return seleccion


if __name__ == '__main__':
    from caras import Red
    d = json.load(sys.stdin)
    datos = json.loads(Path(d['entrada']).read_text())
    tramos = json.loads(Path('fuentes/derivados/1936/tramos.json').read_text())['tramos']
    caras = Red(tramos).caras36
    ejes = [LineString(t['linea']) for t in tramos if t['en1936'] and len(t['linea']) > 1]
    # las vías de los patios y las letras que la segmentación de 1936 leyó como edificio no arman manzana (#273, #265)
    sin_manzana = zonas_sin_manzana(json.loads(ZONAS_SIN_MANZANA.read_text()))
    # las casas posteriores a 1936 sobre las plazas y jardines de ese plano no arman manzana (San Martín, #549)
    verde = edificado = None
    if d['epoca'] >= EPOCA_DEL_PLANO_1936:
        import cv2
        from frentes_1936 import edificado_de
        clases = cv2.imread(str(CLASES_1936), cv2.IMREAD_UNCHANGED)
        if clases is None:
            sys.exit(f'falta {CLASES_1936}: la segmentación del plano de 1936 (tools/geo/README.md)')
        if d['epoca'] > EPOCA_DEL_PLANO_1936:
            verde = verde_de_1936(clases)
        else:
            # los frentes de 1936 (#269): lo edificado del plano, sin la costura ni la tinta sin manzana
            costura = cv2.imread(str(COSTURA_1936), cv2.IMREAD_UNCHANGED)
            if costura is None:
                sys.exit(f'falta {COSTURA_1936}: la costura del plano de 1936 (tools/geo/README.md)')
            del_plano, tinta = edificado_de(clases, costura), unary_union(sin_manzana)
            edificado = lambda g: del_plano(g).difference(tinta)
    # las cuadras que el plano de 1936 parte en unidades propias (#639): tools/manzanas-modernas.mjs ya quitó sus heredadas
    cuadras = json.loads(CUADRAS_1936.read_text())['cuadras']
    json.dump(preparar(datos, d['heredadas'], d['hitos'], caras, d['epoca'], d['metro'], sin_manzana, verde, edificado,
                       ejes, cuadras), sys.stdout)
