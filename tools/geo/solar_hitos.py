"""El solar de un hito es de una sola manzana, en toda época (specs/13, R13, mecanismo 1 de #245).

Las manzanas nacen una vez y se heredan intactas; ningún paso las ajustaba al solar de un hito. Acá, por hito en pie
en la época cuyo recinto no es asunto de R13 (ni ocupa buena parte de una manzana ni es mayor que ella):

- la manzana que tiene al menos la mitad del recinto es su **dueña**: se le suma lo que del recinto queda fuera de
  toda manzana (nunca el núcleo de calzada ni el suelo ya ocupado por una manzana retirada), y gana la reserva;
- un solar que no pisa ninguna manzana pero está **encajado** en la muesca de una (la mitad o más de su perímetro da
  a ella, a menos de CONTACTO_M) también entra en esa manzana, si no pasa a ser buena parte de la cuadra;
- las **demás** manzanas pierden la franja que el recinto les pisa (`recortes`): sus casas mueren ahí en la época,
  como en una manzana retirada. Una franja menor que FRANJA_MINIMA_M2 es ruido de calce y se deja; un resto menor que
  eso tras el recorte también se va, como recorte;
- sin dueña, el recinto queda como **suelo ocupado** (registrado; el plano de la época no lo toma por manzana).

Cuando el hito ya no está en pie, la franja que recortó **vuelve** a su manzana (`recortes_previos` → `devueltos`),
sin casas ni árboles generados, como la manzana que R13 devuelve. Los hitos se tratan en orden de id y cada uno ve
las manzanas como las dejó el anterior, pero no las partes nuevas que el anterior creó en el mismo paso.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica."""
import json
import sys
from copy import deepcopy
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree
from hitos_manzanas import hitos_de_epoca, poligono_de_manzana, clase, vivo, OCUPA_BUENA_PARTE, ROCE_M2

FRANJA_MINIMA_M2 = 25   # como el solar mínimo que conserva retiro_manzanas.py: menos es ruido del calce
ENCAJADO = .5           # fracción del perímetro del solar que da a la manzana para que esté en su muesca
CONTACTO_M = 1          # a menos de esto, el solar toca la manzana (y la junta se cierra al sumarlo)


def _partes(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for q in getattr(g, 'geoms', []) for p in _partes(q)]


def _anillo(p):
    return [list(v) for v in orient(p, sign=1).exterior.coords[:-1]]


def _rectangulo(p):
    puntos = _anillo(p.minimum_rotated_rectangle)
    # el frente largo primero, como en manzanas_completas.completar
    if (puntos[1][0]-puntos[0][0])**2+(puntos[1][1]-puntos[0][1])**2 < (puntos[2][0]-puntos[1][0])**2+(puntos[2][1]-puntos[1][1])**2:
        puntos = puntos[1:]+puntos[:1]
    return puntos


def _poligono(o):
    """Un polígono de la entrada: un anillo suelto, o {poligono|limite, huecos} (la calzada trae sus huecos: el terreno que
    encierra un circuito de calles no es calzada)."""
    if isinstance(o, dict):
        return Polygon(o.get('limite', o['poligono']), o.get('huecos', [])).buffer(0)
    return Polygon(o).buffer(0)


def _con_contorno(m, p, m2):
    """La manzana con el contorno `p` (un polígono) en vez del suyo."""
    nuevo = {**m, 'limite': _anillo(p), 'huecos': [[list(v) for v in h.coords[:-1]] for h in p.interiors], 'areaM2': p.area*m2}
    if 'areaDespuesM2' in m:
        nuevo['areaDespuesM2'] = p.area*m2
    if not Polygon(m['poligono']).buffer(1e-6).covers(p):
        nuevo['poligono'] = _rectangulo(unary_union([Polygon(m['poligono']), p]))
    return nuevo


def _fila(p, recinto, comun):
    return {'manzanaBajoRecinto': comun/p.area, 'recintoEnManzana': comun/recinto.area,
            'areaRecintoM2': recinto.area, 'areaManzanaM2': p.area}


def id_libre(base, usados):
    """`base-R<k>` con el primer k libre entre todos los ids en uso (una manzana ya partida que se vuelve a partir)."""
    k = 1
    while f'{base}-R{k}' in usados:
        k += 1
    return f'{base}-R{k}'


def _sumar(manzana, fuera, metro):
    """La manzana con `fuera` sumado, cerrando juntas de menos de CONTACTO_M; None si no quedan unidas."""
    union = unary_union([manzana, fuera]).buffer(0)
    if union.geom_type != 'Polygon':
        holgura = CONTACTO_M/2/metro
        union = union.buffer(holgura, join_style=2).buffer(-holgura, join_style=2)
    pegadas = [p for p in _partes(union) if p.intersects(manzana)]
    if not pegadas:
        return None
    nuevo = max(pegadas, key=lambda p: p.area)
    return nuevo if nuevo.area > manzana.area+1e-9 else None


def ajustar_al_solar(manzanas, hitos, epoca, metro, calzada=(), ocupadas=(), recortes_previos=()):
    """{manzanas: las que cambian (y las partes nuevas, `recortadaDe`), recortes: [{manzana, hito, poligono, areaM2, epoca}]
    (los de esta época y los previos cuyo hito sigue), devueltos: [los previos cuyo hito ya no está], solares: [{hito,
    manzana|None, sumadoM2, recortadas}], ocupados: [polígonos de los recintos sin dueña]}."""
    m2 = metro*metro
    por_id = {m['id']: i for i, m in enumerate(manzanas)}
    contornos = [poligono_de_manzana(m) for m in manzanas]
    cambiadas = {}              # índice → polígono actual
    partes_nuevas = {}          # índice → [polígonos sueltos tras un recorte]
    recortes, devueltos, solares, ocupados = [], [], [], []
    usados = set(por_id)
    vedado = unary_union([_poligono(c) for c in calzada]+[_poligono(o) for o in ocupadas]) if (calzada or ocupadas) else None
    ocupado_por_retiradas = unary_union([_poligono(o) for o in ocupadas]) if ocupadas else None
    indice = STRtree(contornos) if contornos else None

    def actual(i):
        return cambiadas.get(i, contornos[i])

    # las franjas que recortó un hito que ya no está vuelven a su manzana, como suelo sin casas
    for r in recortes_previos:
        if any(h['id'] == r['hito'] and vivo(h, epoca) for h in hitos):
            recortes.append(r)
            continue
        franja = Polygon(r['poligono']).buffer(0)
        # a su manzana, o a una de las partes que el recorte dejó sueltas (recortadaDe); si ninguna la toca, sigue como recorte
        destinos = [i for i in [por_id.get(r['manzana'])] if i is not None]
        destinos += [i for i, m in enumerate(manzanas) if m.get('recortadaDe') == r['manzana']]
        for i in destinos:
            vuelto = _sumar(actual(i), franja, metro)
            if vuelto is not None:
                cambiadas[i] = vuelto
                devueltos.append({**r, 'vuelveA': manzanas[i]['id']})
                break
        else:
            if not destinos:
                devueltos.append({**r, 'manzana': None})  # la manzana ya no existe: no hay a qué volver
            else:
                recortes.append({**r, 'sinVolver': True})

    for h in sorted(hitos_de_epoca(hitos, epoca), key=lambda h: h['id']):
        recinto = h['recinto']
        if recinto.is_empty or indice is None:
            continue
        cerca = recinto.buffer(CONTACTO_M/metro)
        # el índice tiene los contornos iniciales: las manzanas que crecieron o recuperaron una franja se miran aparte
        candidatas = sorted({int(i) for i in indice.query(cerca)} | {i for i, p in cambiadas.items() if p.intersects(cerca)})
        cruces = [(i, actual(i).intersection(recinto).area) for i in candidatas]
        cruces = [(i, a) for i, a in cruces if a*m2 >= ROCE_M2]
        if any(clase({**_fila(actual(i), recinto, a)}) == 'grande' for i, a in cruces):
            continue  # R13 retira la manzana: no es asunto de este ajuste
        todas = unary_union([actual(i) for i in candidatas]) if candidatas else None
        fuera = recinto.difference(todas) if todas is not None else recinto
        if vedado is not None:
            fuera = fuera.difference(vedado)
        fuera = unary_union([p for p in _partes(fuera.buffer(0)) if p.area*m2 >= ROCE_M2]) if not fuera.is_empty else fuera
        en_retiradas = recinto.intersection(ocupado_por_retiradas).area if ocupado_por_retiradas is not None else 0
        dueña = None
        if en_retiradas < OCUPA_BUENA_PARTE*recinto.area:
            if cruces:
                i, a = max(cruces, key=lambda c: c[1])
                if a >= OCUPA_BUENA_PARTE*recinto.area:
                    dueña = i
            if dueña is None and not cruces and candidatas:
                # el solar encajado en la muesca de una manzana: la mitad o más de su perímetro da a ella
                contacto = [(i, recinto.boundary.intersection(actual(i).buffer(CONTACTO_M/metro)).length) for i in candidatas]
                i, largo = max(contacto, key=lambda c: c[1])
                if largo >= ENCAJADO*recinto.boundary.length and recinto.area < OCUPA_BUENA_PARTE*unary_union([actual(i), recinto]).area:
                    dueña = i
        sumado = 0
        if dueña is not None and not fuera.is_empty:
            nuevo = _sumar(actual(dueña), fuera, metro)
            if nuevo is None and not cruces:
                dueña = None  # encajado de nombre, pero sin unión posible: queda como suelo ocupado
            elif nuevo is not None:
                sumado = nuevo.area-actual(dueña).area
                cambiadas[dueña] = nuevo
        recortadas = []
        for i, a in cruces:
            if i == dueña or a*m2 < FRANJA_MINIMA_M2:
                continue
            franja = actual(i).intersection(recinto)
            resto = actual(i).difference(recinto).buffer(0)
            trozos = sorted(_partes(resto), key=lambda p: -p.area)
            quedan = [p for p in trozos if p.area*m2 >= FRANJA_MINIMA_M2]
            # la franja, y los restos menores que el mínimo: también se van, con sus casas
            for f in _partes(franja)+[p for p in trozos if p.area*m2 < FRANJA_MINIMA_M2]:
                recortes.append({'manzana': manzanas[i]['id'], 'hito': h['id'], 'poligono': _anillo(f), 'areaM2': f.area*m2, 'epoca': epoca})
            cambiadas[i] = quedan[0] if quedan else Polygon()
            partes_nuevas[i] = partes_nuevas.get(i, [])+quedan[1:]
            recortadas.append(manzanas[i]['id'])
        solares.append({'hito': h['id'], 'manzana': manzanas[dueña]['id'] if dueña is not None else None,
                        'sumadoM2': sumado*m2, 'recortadas': recortadas})
        if dueña is None:
            ocupados.append(_anillo(recinto.convex_hull) if recinto.geom_type != 'Polygon' else _anillo(recinto))
        else:
            reservas = manzanas[dueña].get('reservas', [])
            if not any(r.get('id') == h['id'] for r in reservas):
                nuevas = [{'id': h['id'], 'poligono': _anillo(p)} for p in _partes(recinto)]
                manzanas = [*manzanas[:dueña], {**manzanas[dueña], 'reservas': [*reservas, *nuevas]}, *manzanas[dueña+1:]]
                cambiadas.setdefault(dueña, contornos[dueña])  # la reserva viaja aunque el contorno no cambie
    salida = []
    for i in sorted(cambiadas):
        p = cambiadas[i]
        if p.is_empty:
            salida.append({**deepcopy(manzanas[i]), 'limite': [], 'huecos': [], 'areaM2': 0, 'retiradaPorRecorte': True})
        else:
            salida.append(_con_contorno(deepcopy(manzanas[i]), p, m2))
        for q in partes_nuevas.get(i, []):
            nuevo_id = id_libre(manzanas[i]['id'], usados)
            usados.add(nuevo_id)
            salida.append(_con_contorno({**deepcopy(manzanas[i]), 'id': nuevo_id, 'recortadaDe': manzanas[i]['id'],
                                         'poligono': _rectangulo(q)}, q, m2))
    return {'manzanas': salida, 'recortes': recortes, 'devueltos': devueltos, 'solares': solares, 'ocupados': ocupados}


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    json.dump(ajustar_al_solar(entrada['manzanas'], entrada['hitos'], entrada['epoca'], entrada['metro'],
                               entrada.get('calzada', ()), entrada.get('ocupadas', ()), entrada.get('recortesPrevios', ())),
              sys.stdout, separators=(',', ':'))
