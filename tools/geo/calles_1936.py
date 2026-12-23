"""Las calles del plano de 1936 que la red de hoy no trae, corregidas a mano solo en la red de 1936 (#269).

La red de 1936 (`en1936` en tramos.json) es la de hoy (OpenStreetMap) clasificada contra el plano: un tramo estaba en
1936 si su eje cae sobre calle del plano (tools/geo/caras.py). Donde el eje de hoy corre unos metros dentro de una
manzana del plano, o la calle ya no existe, el plano la dibuja y la red no la tiene; y un sendero de hoy que cruza una
plaza cae sobre calle (los caminos de la plaza) y entra a la red aunque el plano no dibuje ahí ninguna calle. Así la
plaza de la Candelaria, su iglesia y la manzana del norte (Candilito) eran una sola cara de la red, y la manzana de
1911 a 1946 se estiraba sobre la calle del norte de la plaza.

`tools/geo/referencias/1936-calles.json` guarda esas lecturas, hechas a mano sobre el mosaico de 1936:

- `calles`: el eje de una calle que el plano dibuja (píxeles del mosaico, en el centro de la calle del plano). Cada
  extremo se anuda a la calle de 1936 más cercana, a 5 m o menos, partiéndola ahí; la calle se anuda también donde
  cruza otro tramo de 1936. Entra a la red de 1936 con `calle1936`.
- `fuera`: un tramo de 1936 que el plano no dibuja, por sus dos extremos (a 5 m o menos). Sale con `fuera1936`.

- `centrar`: lecturas del eje y sus empalmes. Se conserva el trazado previo en `linea72` para las caras de 1772.

Solo cambia la red de 1936: las caras de 1772 (`Red.caras72`) no ven las calles nuevas y siguen viendo los tramos que
salen, así que las cuadras de 1772 no cambian. Un cruce deja a veces, del otro lado de la calle nueva, un cabo de un
tramo que muere ahí: si mide `CABO_MAXIMO_M` o menos y no sigue a ninguna parte, sale de 1936 (`fuera1936`
`<id>:cabo`), porque su reserva de calzada se comería la esquina de la manzana.
"""
from shapely.geometry import LineString, Point
from shapely.ops import substring

ANCLAJE_MAXIMO_M = 5.0   # como tools/geo/calles_historicas.py: más lejos no se anuda, se revisa la lectura
CABO_MAXIMO_M = 10.0     # el cabo que deja un cruce: menos que media calle más una acera, no una calle


def _punto(p):
    return [round(float(p[0]), 1), round(float(p[1]), 1)]


def partir(linea, puntos):
    """Las piezas de `linea` partida en `puntos` (que caen sobre ella); cada pieza empieza y termina en el punto exacto."""
    geometria = LineString(linea)
    cortes = sorted({geometria.project(Point(p)): _punto(p) for p in puntos}.items())
    cortes = [(d, p) for d, p in cortes if 0 < d < geometria.length]
    if not cortes:
        return [linea]
    piezas, inicio, anterior = [], 0.0, list(linea[0])
    for d, p in cortes + [(geometria.length, list(linea[-1]))]:
        medio = [list(c) for c in substring(geometria, inicio, d).coords][1:-1]
        piezas.append([anterior] + medio + [p])
        inicio, anterior = d, p
    return piezas


def _fuera(tramos, quitar, metro):
    salida = list(tramos)
    for q in quitar:
        a, b = (Point(p) for p in q['extremos'])
        tol = ANCLAJE_MAXIMO_M / metro
        cerca = lambda p, e: Point(p).distance(e) <= tol
        halla = [k for k, t in enumerate(salida) if t['en1936'] and (
            cerca(t['linea'][0], a) and cerca(t['linea'][-1], b) or cerca(t['linea'][0], b) and cerca(t['linea'][-1], a))]
        if len(halla) != 1:
            raise ValueError(f"{q['id']}: {len(halla)} tramos de 1936 con esos extremos (se esperaba uno)")
        salida[halla[0]] = {**salida[halla[0]], 'en1936': False, 'fuera1936': q['id']}
    return salida


def _anclar(tramos, p, ident, metro):
    """(tramos con el más cercano de 1936 partido en la proyección de p, el punto anudado)."""
    candidatos = [(LineString(t['linea']).distance(Point(p)), k) for k, t in enumerate(tramos)
                  if t['en1936'] and len(t['linea']) >= 2]
    if not candidatos or min(candidatos)[0] * metro > ANCLAJE_MAXIMO_M:
        raise ValueError(f'{ident}: extremo {p} sin calle de 1936 a menos de {ANCLAJE_MAXIMO_M} m')
    k = min(candidatos)[1]
    linea = LineString(tramos[k]['linea'])
    nudo = _punto(linea.interpolate(linea.project(Point(p))).coords[0])
    for extremo in (tramos[k]['linea'][0], tramos[k]['linea'][-1]):
        if Point(extremo).distance(Point(nudo)) * metro < .05:
            return tramos, list(extremo)
    piezas = [{**tramos[k], 'linea': l} for l in partir(tramos[k]['linea'], [nudo])]
    return tramos[:k] + piezas + tramos[k + 1:], nudo


def _cruces(linea, tramo):
    cruce = LineString(linea).intersection(LineString(tramo['linea']))
    puntos = [cruce] if cruce.geom_type == 'Point' else list(getattr(cruce, 'geoms', []))
    return [_punto(p.coords[0]) for p in puntos if p.geom_type == 'Point']


def _grados(tramos):
    grados = {}
    for t in tramos:
        if t['en1936']:
            for p in (t['linea'][0], t['linea'][-1]):
                grados[tuple(p)] = grados.get(tuple(p), 0) + 1
    return grados


def _agregar(tramos, calle, metro):
    ident = calle['id']
    tramos, a = _anclar(tramos, calle['linea'][0], ident, metro)
    tramos, b = _anclar(tramos, calle['linea'][-1], ident, metro)
    linea = [a] + [list(p) for p in calle['linea'][1:-1]] + [b]
    salida, cortes, partidos = [], [], []
    for t in tramos:
        puntos = [p for p in _cruces(linea, t) if p not in (a, b)] if t['en1936'] and len(t['linea']) >= 2 else []
        if not puntos:
            salida.append(t)
            continue
        cortes.extend(puntos)
        piezas = [{**t, 'linea': l} for l in partir(t['linea'], puntos)]
        partidos.extend(range(len(salida), len(salida) + len(piezas)))
        salida.extend(piezas)
    nuevas = [{'linea': l, 'en1936': True, 'nueva': False, 'calle1936': ident} for l in partir(linea, cortes)]
    grados = _grados(salida + nuevas)
    for k in partidos:
        t = salida[k]
        sueltos = [p for p in (t['linea'][0], t['linea'][-1]) if grados[tuple(p)] == 1]
        if sueltos and LineString(t['linea']).length * metro <= CABO_MAXIMO_M:
            salida[k] = {**t, 'en1936': False, 'fuera1936': f'{ident}:cabo'}
    return salida + nuevas


def _centrar(tramos, lecturas):
    """Mover también las puntas de los tramos incidentes, sin abrir huecos en los cruces."""
    if not lecturas:
        return tramos
    vertices = {tuple(p) for t in tramos if t['en1936'] for p in t['linea']}
    cambios = {}
    empalmes = {}
    for lectura in lecturas:
        for a, b, punto in lectura.get('empalmes', []):
            empalmes[tuple(a), tuple(b)] = punto
        for origen, destino in lectura['vertices']:
            clave = tuple(origen)
            if clave not in vertices or clave in cambios:
                raise ValueError(f"{lectura['id']}: vértice ausente o repetido {origen}")
            cambios[clave] = destino
    salida = []
    for t in tramos:
        linea = []
        anterior = None
        for p in t['linea']:
            clave = tuple(p)
            if (anterior, clave) in empalmes:
                linea.append(empalmes.pop((anterior, clave)))
            linea.append(list(cambios.get(clave, p)))
            anterior = clave
        if linea != t['linea']:
            salida.append({**t, 'linea72': t['linea'], 'linea': linea})
        else:
            salida.append(t)
    if empalmes:
        raise ValueError(f'Empalme ausente: {empalmes}')
    return salida


def con_calles_1936(tramos, referencia, metro):
    """Los tramos con las correcciones de `referencia` ({calles, fuera, centrar}) aplicadas a la red de 1936; `metro`, metros
    por píxel del mosaico. No cambia la lista que recibe."""
    salida = _fuera([dict(t) for t in tramos], referencia.get('fuera', []), metro)
    for calle in referencia.get('calles', []):
        salida = _agregar(salida, calle, metro)
    return _centrar(salida, referencia.get('centrar', []))
