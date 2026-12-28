"""Una malla que se va armando por piezas, con lo que el sombreador necesita en cada vértice."""
import numpy as np

from curvas import normales_de

# de qué es cada vértice (el sombreador cambia el brillo y la luz que lo atraviesa)
PLUMON, PLUMA, PICO, OJO, PIEL = range(5)


class Malla:
    def __init__(self):
        self.piezas = []
        self.n = 0

    def agregar(self, vertices, caras, uv, material, hueso, hueso_b=None, peso_b=0.0, dobla=0.0, normales=None, nombre=''):
        """Suma una pieza. `hueso`/`hueso_b`/`peso_b`: a qué huesos sigue; `dobla`: cuánto cede a la carga del aire."""
        n = len(vertices)

        def lleno(x, tipo):
            return np.broadcast_to(np.asarray(x, tipo), (n,)).copy()

        vertices, caras = np.asarray(vertices, float), np.asarray(caras, int)
        self.piezas.append({
            'nombre': nombre, 'desde': self.n, 'pos': vertices, 'caras': caras + self.n,
            'nor': np.asarray(normales, float) if normales is not None else normales_de(vertices, caras),
            'uv': np.asarray(uv, float), 'mat': lleno(material, int), 'ha': lleno(hueso, int),
            'hb': lleno(hueso if hueso_b is None else hueso_b, int), 'peso': lleno(peso_b, float), 'dobla': lleno(dobla, float),
        })
        self.n += n
        return self.piezas[-1]

    def reflejar(self, hueso_espejo):
        """Copia al lado derecho (x → −x) las piezas marcadas `par`, con los huesos de ese lado."""
        espejo = np.array([-1.0, 1.0, 1.0])
        for p in [p for p in self.piezas if p.get('par')]:
            self.piezas.append({
                **p, 'nombre': p['nombre'] + ' (der.)', 'par': False, 'desde': self.n,
                'pos': p['pos'] * espejo, 'nor': p['nor'] * espejo,
                'caras': (p['caras'] - p['desde'])[:, ::-1] + self.n,
                'ha': hueso_espejo[p['ha']], 'hb': hueso_espejo[p['hb']],
            })
            self.n += len(p['pos'])
        return self

    def junta(self):
        """Todo en arreglos: un diccionario con pos, nor, uv, mat, ha, hb, peso, dobla y caras."""
        claves = ['pos', 'nor', 'uv', 'mat', 'ha', 'hb', 'peso', 'dobla', 'caras']
        return {k: np.concatenate([p[k] for p in self.piezas]) for k in claves}
