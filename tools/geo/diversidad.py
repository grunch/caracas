"""Reaplicar estilos sobre los solares definitivos después de los retiros (#819).

Las zonas son áreas de influencia del modelo, no límites administrativos.
Ver docs/diversidad.md para las referencias y las decisiones interpretativas.
"""
import argparse
import json
import math
from collections import Counter
from pathlib import Path

from shapely import STRtree
from shapely.geometry import LineString, Polygon

if __package__:
    from . import estilos as es
else:
    import estilos as es


def zona(casa, e):
    x, z = casa.x_m, casa.z_m
    for estacion in es.ESTACIONES:
        x0, z0, x1, z1 = estacion['zona']
        if e >= estacion['desde'] and x0 <= x <= x1 and z0 <= z <= z1:
            return 'estacion'
    # Recintos de Mestre y Razetti (src/hitos/datos/industria.js). Solo su entorno
    # inmediato en el corte que los acredita. Los hitos conservan su propia planta.
    if (e == 3 and math.hypot(x-693.4, z-703.5) < 100 or
            e == 4 and math.hypot(x-1567.9, z-244.75) < 100):
        return 'industria'
    if es.nucleo(x, z) > 0 and e >= 4:
        return 'comercio'
    if es.centralidad(x, z) > 0:
        return 'parroquia'
    return 'residencia' if math.hypot(x, z) <= es.AFUERAS_M else 'periferia'


def historia_final(casa, inicial):
    """Un solo sorteo por solar. Conservar los altos y las reformas ya alcanzadas."""
    base = casa._replace(nace=min(casa.nace, 5))
    serie = []
    for e in range(casa.nace, 7):
        lugar = zona(casa, e)
        estilo, pisos = es.en_epoca(min(e, 5), base)
        if e == 1:
            estilo, pisos = 'colonial', inicial // 16
        if lugar == 'industria' and casa.nace == e and casa.largo_m >= es.GALPON_LARGO_M and (
                casa.largo_m >= es.GALPON_PROPORCION * casa.ancho_m):
            estilo, pisos = 'galpon', 1
        if not serie:
            # Un recorte posterior hereda el alto de la vivienda en ese corte.
            pisos = max(pisos, inicial // 16)
        else:
            anterior = es.NOMBRE[serie[-1] % 16]
            if anterior == 'galpon':
                estilo, pisos = anterior, 1
            elif estilo == 'galpon':
                # Que llegue la estación por sí solo no convierte una vivienda en nave.
                estilo, pisos = anterior, serie[-1] // 16
            pisos = max(pisos, serie[-1] // 16)
        # Gradillas, foto de 1950. Extrapolación prudente a 1946: ensayar una
        # reforma adicional solo en el eje comercial, sin inventar pisos.
        if e == 6 and lugar == 'comercio' and estilo == 'eclectico' and (
                es._azar(casa.semilla, 46) < es.MODERNO['nucleo'][5] * es.nucleo(casa.x_m, casa.z_m)):
            estilo = 'moderno'
        serie.append(es.empacar(es.ESTILO[estilo], pisos))
    return [serie[0]] * casa.nace + serie


def tope(solar, vecinos, calles, metro):
    """Centímetros de vuelo, dejando margen al redondeo y al vuelo de la vecina."""
    if not calles or not solar.is_valid:
        return 0
    libre = min(solar.distance(c) for c in calles) * metro
    separacion = min((solar.distance(v) for v in vecinos), default=math.inf) * metro
    return max(0, min(30, math.floor(100 * min(libre, separacion / 2)) - 5))


def aplicar(d, plano, calles):
    metro, plaza = plano['metro'], plano['plaza']
    marcos = {m[0]: m for m in d['marcos']}
    parcelas = []
    for inicio, n, *_ in d['techos']:
        puntos = d['vertices'][2*inicio:2*(inicio+n)]
        parcelas.append(Polygon(zip(puntos[::2], puntos[1::2])))
    solares, red = STRtree(parcelas), STRtree(calles)
    resultado = {**d, 'techos': [], 'historia': [], 'historia1946': [], 'vuelos': []}
    for i, (inicio, n, pisos, estilo, semilla) in enumerate(d['techos']):
        nace, muere = d['vida'][i]
        anterior = d['historia'][i]
        h = [*anterior, anterior[-1]]
        vuelo = d['vuelos'][i]
        if nace >= 1 and d['paletas'][i] and estilo != es.ESTILO['publico']:
            x, y, area, largo, ancho = es._medidas(d['vertices'], inicio, n)
            m = marcos.get(i)
            # Los solares aislados (máscara 7) no son esquinas del damero.
            esquina = bool(m and m[7] in (1, 4, 5))
            casa = es.Casa(nace, (x-plaza[0])*metro, (y-plaza[1])*metro,
                           area*metro**2, semilla, esquina, largo*metro, ancho*metro)
            h = historia_final(casa, h[nace])
            ultimo = h[(muere or 7)-1]
            pisos, estilo = divmod(ultimo, 16)
            vuelo = 0
            # El byte es común a toda la vida. Solo ampliar donde hay una red
            # y la huella íntegra está libre, incluso al cambiar de época.
            if m and (nace == 1 or nace >= 5) and any(b % 16 in (0, 7) for b in h[nace:muere or 7]):
                solar = parcelas[i]
                cercanos = solares.query(solar, predicate='dwithin', distance=1/metro)
                vecinos = [parcelas[j] for j in cercanos if j != i and
                           d['vida'][j][0] < (muere or 7) and (d['vida'][j][1] or 7) > nace]
                ejes = red.query(solar, predicate='dwithin', distance=12/metro)
                vuelo = tope(solar, vecinos, [calles[j] for j in ejes], metro)
        resultado['techos'].append([inicio, n, pisos, estilo, semilla])
        resultado['historia'].append(h[:6])
        resultado['historia1946'].append(h[6])
        resultado['vuelos'].append(vuelo)
    return resultado


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for k in ('entrada', 'plano', 'red', 'red72', 'salida'):
        parser.add_argument(k, type=Path)
    a = parser.parse_args()
    plano = json.loads(a.plano.read_text())
    # Núcleo de cuatro metros como en tools/solar-hitos.mjs. Considerar las
    # dos redes juntas es conservador para una casa que sobrevive al cambio.
    lineas = [t['linea'] for t in json.loads(a.red.read_text())['tramos'] if t['en1936']]
    lineas.extend(t['puntos'] for t in json.loads(a.red72.read_text())['tramos'] if t['medible'])
    calles = [LineString(l).buffer(2/plano['metro']) for l in lineas if len(l) > 1]
    salida = aplicar(json.loads(a.entrada.read_text()), plano, calles)
    for e, año in enumerate((*es.AÑOS, 1946)):
        valores = salida['historia1946'] if e == 6 else [fila[e] for fila in salida['historia']]
        vivos = [v for v, (n, f) in zip(valores, salida['vida']) if n <= e < (f or 7)]
        print(año, Counter(es.NOMBRE[v%16] for v in vivos), Counter(v//16 for v in vivos))
    print('Aleros con margen:', sum(0 < v <= 30 for v in salida['vuelos']))
    a.salida.write_text(json.dumps(salida, separators=(',', ':')))


if __name__ == '__main__':
    main()
