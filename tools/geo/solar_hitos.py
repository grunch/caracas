"""El solar de un hito es de una sola manzana, en toda época (specs/13, R13, mecanismo 1 de #245).

Las manzanas nacen una vez y se heredan intactas; ningún paso las ajustaba al solar de un hito. Acá, por hito en pie
en la época cuyo recinto no es asunto de R13 (ni ocupa buena parte de una manzana ni es mayor que ella):

- la manzana que tiene al menos la mitad del recinto es su **dueña**: se le suma lo que del recinto queda fuera de
  toda manzana (nunca el núcleo de calzada ni el suelo ya ocupado por una manzana retirada), y gana la reserva;
- un solar que no pisa ninguna manzana pero está **encajado** en la muesca de una (la mitad o más de su perímetro da
  a ella) también entra en esa manzana, si no pasa a ser buena parte de la cuadra;
- las **demás** manzanas pierden la franja que el recinto les pisa (`recortes`): sus casas mueren ahí en la época,
  como en una manzana retirada. Una franja menor que FRANJA_MINIMA_M2 es ruido de calce y se deja;
- sin dueña, el recinto queda como **suelo ocupado**: el plano de la época no levanta otra manzana encima.

Lógica pura sobre JSON, sin efectos. La entrada no se modifica."""
import json
import sys
from copy import deepcopy
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree
from hitos_manzanas import hitos_de_epoca, poligono_de_manzana, clase, OCUPA_BUENA_PARTE, ROCE_M2

FRANJA_MINIMA_M2 = 25   # como el solar mínimo que conserva retiro_manzanas.py: menos es ruido del calce
ENCAJADO = .5           # fracción del perímetro del solar que da a la manzana para que esté en su muesca
CONTACTO_M = 1          # a menos de esto, el solar toca la manzana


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


def ajustar_al_solar(manzanas, hitos, epoca, metro, calzada=(), ocupadas=()):
    """{manzanas: las que cambian (y las partes nuevas, `recortadaDe`), recortes: [{manzana, hito, poligono, areaM2}],
    solares: [{hito, manzana|None, sumadoM2, recortadas}], ocupados: [polígonos de los recintos sin dueña]}."""
    m2 = metro*metro
    contornos = [poligono_de_manzana(m) for m in manzanas]
    cambiadas = {}              # índice → polígono actual
    partes_nuevas = {}          # índice → [polígonos sueltos tras un recorte]
    recortes, solares, ocupados = [], [], []
    vedado = unary_union([Polygon(c).buffer(0) for c in calzada]+[Polygon(o.get('limite', o['poligono']) if isinstance(o, dict) else o).buffer(0) for o in ocupadas]) if (calzada or ocupadas) else None
    ocupado_por_retiradas = unary_union([Polygon(o.get('limite', o['poligono']) if isinstance(o, dict) else o).buffer(0) for o in ocupadas]) if ocupadas else None
    indice = STRtree(contornos) if contornos else None

    def actual(i):
        return cambiadas.get(i, contornos[i])

    for h in sorted(hitos_de_epoca(hitos, epoca), key=lambda h: h['id']):
        recinto = h['recinto']
        if recinto.is_empty or indice is None:
            continue
        candidatas = sorted(int(i) for i in indice.query(recinto.buffer(CONTACTO_M/metro)))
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
            union = unary_union([actual(dueña), fuera]).buffer(0)
            # solo lo que queda unido a la manzana; lo demás del recinto sigue fuera
            pegadas = [p for p in _partes(union) if p.intersects(actual(dueña))]
            nuevo = max(pegadas, key=lambda p: p.area)
            sumado = nuevo.area-actual(dueña).area
            cambiadas[dueña] = nuevo
        recortadas = []
        for i, a in cruces:
            if i == dueña or a*m2 < FRANJA_MINIMA_M2:
                continue
            franja = actual(i).intersection(recinto)
            resto = actual(i).difference(recinto).buffer(0)
            trozos = sorted([p for p in _partes(resto) if p.area*m2 >= FRANJA_MINIMA_M2], key=lambda p: -p.area)
            for f in _partes(franja):
                recortes.append({'manzana': manzanas[i]['id'], 'hito': h['id'], 'poligono': _anillo(f), 'areaM2': f.area*m2})
            cambiadas[i] = trozos[0] if trozos else Polygon()
            partes_nuevas[i] = partes_nuevas.get(i, [])+trozos[1:]
            recortadas.append(manzanas[i]['id'])
        solares.append({'hito': h['id'], 'manzana': manzanas[dueña]['id'] if dueña is not None else None,
                        'sumadoM2': sumado*m2, 'recortadas': recortadas})
        if dueña is None:
            ocupados.append(_anillo(recinto.convex_hull) if recinto.geom_type != 'Polygon' else _anillo(recinto))
        if dueña is not None:
            reservas = manzanas[dueña].get('reservas', [])
            if not any(r.get('id') == h['id'] for r in reservas):
                nuevas = [{'id': h['id'], 'poligono': _anillo(p)} for p in _partes(recinto)]
                manzanas = [*manzanas[:dueña], {**manzanas[dueña], 'reservas': [*reservas, *nuevas]}, *manzanas[dueña+1:]]
    salida = []
    for i in sorted(cambiadas):
        p = cambiadas[i]
        if p.is_empty:
            salida.append({**deepcopy(manzanas[i]), 'limite': [], 'huecos': [], 'areaM2': 0, 'retiradaPorRecorte': True})
        else:
            salida.append(_con_contorno(deepcopy(manzanas[i]), p, m2))
        for k, q in enumerate(partes_nuevas.get(i, []), 1):
            parte = _con_contorno({**deepcopy(manzanas[i]), 'id': f"{manzanas[i]['id']}-R{k}", 'recortadaDe': manzanas[i]['id'],
                                   'poligono': _rectangulo(q)}, q, m2)
            salida.append(parte)
    return {'manzanas': salida, 'recortes': recortes, 'solares': solares, 'ocupados': ocupados}


if __name__ == '__main__':
    entrada = json.load(sys.stdin)
    json.dump(ajustar_al_solar(entrada['manzanas'], entrada['hitos'], entrada['epoca'], entrada['metro'],
                               entrada.get('calzada', ()), entrada.get('ocupadas', ())), sys.stdout, separators=(',', ':'))
