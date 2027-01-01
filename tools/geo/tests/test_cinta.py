"""Las cintas del escudo de atrás (tools/estatua/cinta.py): por dónde pasan, según las fotos, y qué dicen."""
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'estatua'))
import blason as bl  # noqa: E402
import cinta as ci  # noqa: E402
import medidas as md  # noqa: E402


def a_la_altura_de(borde, u):
    """La altura y cuánto sale un borde de la cinta a esa distancia del eje."""
    orden = np.argsort(borde[:, 0])
    return np.interp(u, borde[orden, 0], borde[orden, 2]), np.interp(u, borde[orden, 0], borde[orden, 1])


@pytest.mark.parametrize('u, z', [(0, .505), (.042, .508), (.057, .512), (.088, .534)])
def test_la_cinta_del_lema_cuelga_como_en_la_foto_del_nordeste(u, z):
    _, abajo = ci.bordes(ci.CENTRO)
    for lado in (-1, 1):
        assert a_la_altura_de(abajo, lado * u)[0] == pytest.approx(z, abs=.004)


def test_los_bordes_salen_lo_que_se_midio_en_la_foto_del_oeste():
    arriba, abajo = ci.bordes(ci.CENTRO)
    assert a_la_altura_de(abajo, .095)[1] == pytest.approx(.781, abs=.004)   # el de abajo sale más que el de arriba
    assert a_la_altura_de(arriba, .080)[1] == pytest.approx(.768, abs=.005)
    arriba, abajo = ci.bordes(ci.LADO)
    alto, sale = a_la_altura_de(arriba, .105)
    assert (alto, sale) == (pytest.approx(.500, abs=.004), pytest.approx(.7765, abs=.004))
    alto, sale = a_la_altura_de(abajo, .105)
    assert (alto, sale) == (pytest.approx(.462, abs=.004), pytest.approx(.760, abs=.004))


def test_la_punta_del_escudo_queda_por_delante_de_la_cinta():
    arriba, abajo = ci.bordes(ci.CENTRO)
    alto, sale = a_la_altura_de(arriba, 0)
    assert alto < bl.PUNTA   # empieza justo debajo
    assert max(sale, a_la_altura_de(abajo, 0)[1]) < float(bl.cara(0) + bl.chapa(np.zeros(1), np.array([bl.PUNTA]))[0])


def test_las_colas_se_posan_en_el_tambor_y_acaban_en_dos_puntas():
    for v, _ in ci.piezas()['colas']:
        lejos = np.abs(v[:, 0])
        puntas = v[lejos > lejos.max() - .004]
        assert puntas[:, 2].max() - puntas[:, 2].min() > .035   # una arriba y otra abajo
        assert not (np.abs(puntas[:, 2] - puntas[:, 2].mean()) < .010).any()   # entre las dos, la muesca
        assert lejos.max() == pytest.approx(.172, abs=.003)
        for x, y, _ in puntas:
            assert -.004 < y - md.tambor(x) < .012


def test_el_lema_va_al_centro_y_cada_fecha_a_su_lado_en_el_orden_del_decreto():
    assert [(r['texto'], np.sign(r['centro'])) for r in ci.ROTULOS] == [('LIBERTAD', 0), ('19 DE ABRIL DE 1810', -1), ('5 DE JULIO DE 1811', 1)]
    assert [r['texto'] for r in ci.ROTULOS] == bl.textos()
    lema, *fechas = ci.ROTULOS
    assert all(lema['alto'] > 2 * f['alto'] for f in fechas)


@pytest.mark.parametrize('cual', range(3))
def test_los_rotulos_caben_en_su_cinta_y_se_leen_de_izquierda_a_derecha(cual):
    r = ci.ROTULOS[cual]
    x, y = np.meshgrid(np.linspace(-r['ancho'] / 2, r['ancho'] / 2, 41), [-r['alto'] / 2, r['alto'] / 2])
    p = ci.escribir(r, np.stack([x, y, 0 * x], -1).reshape(-1, 3)).reshape(2, 41, 3)
    assert (np.diff(p[..., 0], axis=1) > 0).all()   # hacia la derecha de quien mira
    arriba, abajo = ci.bordes(r['cinta'], r['centro'])
    al_borde = lambda a, b: np.hypot(*(a[:, None, [0, 2]] - b[None, :, [0, 2]]).transpose(2, 0, 1)).min()
    assert al_borde(p[1], arriba) > .004 and al_borde(p[0], abajo) > .004
    assert (ci.escribir(r, np.array([[0, 0, .002]]))[0, 1] > ci.escribir(r, np.zeros((1, 3)))[0, 1])   # en relieve, no hundido


def test_los_cabos_de_las_ramas_se_cruzan_bajo_el_nudo():
    (a, b) = ci.CABOS
    assert a[0][0] * b[0][0] < 0 and a[-1][0] * b[-1][0] < 0 and a[0][0] * a[-1][0] < 0
    for c in (a, b):
        assert abs(c[-1][0]) < .04 and c[-1][1] == pytest.approx(.436, abs=.006)


@pytest.mark.parametrize('nombre', ['lema', 'vueltas', 'fechas', 'colas', 'nudo'])
def test_las_piezas_son_cerradas_y_miran_hacia_afuera(nombre):
    for v, caras in ci.piezas()[nombre]:
        lados = [(c[i], c[(i + 1) % len(c)]) for c in caras for i in range(len(c))]
        assert len(set(lados)) == len(lados)   # cada cara mira hacia donde mira su vecina
        assert {(b, a) for a, b in lados} == set(lados)   # y ninguna queda sin ella: sin huecos
        volumen = sum(np.dot(v[c[0]], np.cross(v[c[i]], v[c[i + 1]])) for c in caras for i in range(1, len(c) - 1)) / 6
        assert volumen > 0
