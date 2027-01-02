"""Modelos propios en metros. Blender 5.2, sin dependencias ni insumos externos."""
import bpy
import bmesh
import json
import sys
from math import pi, sin, cos, exp
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
salida = {}
tau = 2*pi


def pieza(nombre, vertices, caras, bisel=0):
    # Del sistema de autoría del paseo (+Y arriba, +Z al frente) al de Blender.
    mesh = bpy.data.meshes.new(nombre)
    mesh.from_pydata([(x, -z, y) for x, y, z in vertices], [], caras)
    if mesh.validate():
        raise ValueError(nombre)
    if bisel:
        b = bmesh.new()
        b.from_mesh(mesh)
        bmesh.ops.bevel(b, geom=list(b.edges), offset=bisel, segments=2, affect='EDGES')
        b.to_mesh(mesh)
        b.free()
    mesh.update()
    mesh.calc_loop_triangles()
    obj = bpy.data.objects.new(nombre, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    def punto(v):
        x, y, z = v.co
        return [round(a*1000) for a in (x, z, -y)]
    # Milímetros. La normal se calcula tras cuantizar. Sin iluminación en el color.
    salida[nombre] = [[a for v in mesh.vertices for a in punto(v)],
                      [i for t in mesh.loop_triangles for i in t.vertices]]


def reticula(nombre, ancho, fondo, fn):
    v = [fn(i/ancho, j/fondo) for j in range(fondo+1) for i in range(ancho+1)]
    caras = []
    for j in range(fondo):
        for i in range(ancho):
            k = i+j*(ancho+1)
            caras.append((k, k+ancho+1, k+ancho+2, k+1))
    pieza(nombre, v, caras)


def perfil(nombre, filas, n, eje=False, rizo=0):
    v, caras = [], []
    for j, (h, centro, a, b) in enumerate(filas):
        for i in range(n):
            t = tau*i/n
            r = 1+rizo*cos(7*t+.4*j)
            x, z = a*cos(t)*r, b*sin(t)*r
            v.append((x, centro-z, h) if eje else (x, h, centro+z))
            if j:
                k = (j-1)*n+i
                l = (j-1)*n+(i+1)%n
                caras.append((k, k+n, l+n, l))
    caras.extend([tuple(range(n)), tuple(reversed(range(len(v)-n, len(v))))])
    pieza(nombre, v, caras)


def lona(i, u, w):
    a, b = u*2-1, w*2-1
    caida = (1-a*a)*(.11+.055*i)*(.48+.52*b*b)
    pliegue = .022*sin(37*a+2*b+i)*(.35+.65*abs(b))+.012*sin(19*a-5*b+i)
    borde = max(0, (abs(b)-.84)/.16)
    y = 2.64-.12*i+.47*(1-abs(b)) - caida + pliegue - borde*(.13+.043*cos(16*a+i))
    return (2.30*a, y, 1.73*b-.13*b*borde)


for i in range(2):
    for suf, nx, nz in [('', 56, 24), ('m', 24, 12)]:
        reticula('lona'+str(i)+suf, nx, nz, lambda u, w: lona(i, u, w))

for nombre, x, y, z, bisel in [('tablón', .87, .039, .16, .009),
                               ('traviesa', .054, .37, .055, .009),
                               ('cajón', .345, .048, .015, .005)]:
    vs = [(a*x, b*y, c*z) for a in [-1, 1] for b in [-1, 1] for c in [-1, 1]]
    pieza(nombre, vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6),
                       (0, 2, 6, 4), (1, 5, 7, 3)], bisel)

perfil('poste', [(0, 0, .068, .062), (.23, 0, .059, .065), (1.1, .008, .052, .056),
                 (2.3, -.009, .054, .049), (2.7, 0, .047, .046)], 9, rizo=.045)
perfil('canasto', [(0, 0, .21, .21), (.045, 0, .25, .25), (.17, 0, .317, .317),
                   (.226, 0, .335, .335), (.231, 0, .315, .315), (.156, 0, .294, .294)], 24)
perfil('fruto', [(-.073, 0, .018, .017), (-.048, 0, .062, .067), (.012, 0, .08, .085),
                 (.066, 0, .048, .058), (.061, 0, .019, .021)], 8, rizo=.094)
# Secciones transversales en el eje de marcha, de grupa a pecho.
perfil('cuerpo', [(-.897, 1.23, .091, .14), (-.78, 1.237, .256, .27), (-.6, 1.19, .342, .37),
                  (-.38, 1.143, .293, .318), (-.145, 1.139, .322, .331), (.19, 1.142, .36, .381),
                  (.49, 1.162, .327, .392), (.716, 1.201, .257, .327), (.807, 1.22, .141, .231)], 16, True)
perfil('cuello', [(1.17, .49, .258, .29), (1.42, .544, .232, .31), (1.62, .657, .181, .264),
                  (1.85, .785, .144, .197), (1.96, .841, .124, .154)], 14)
perfil('testa', [(1.465, 1.24, .078, .075), (1.55, 1.225, .134, .148), (1.64, 1.146, .113, .143),
                 (1.74, 1.025, .141, .219), (1.851, .987, .152, .178), (1.97, .954, .12, .136),
                 (2.02, .908, .07, .096)], 14)
perfil('oreja', [(0, 0, .03, .041), (.166, -.026, .058, .036), (.33, -.035, .013, .011)], 8)
for s, nombre in [(1, 'mano'), (-1, 'pata')]:
    perfil(nombre, [(.074, .01, .057, .064), (.163, -.018, .048, .06), (.226, -.036, .052, .056),
                    (.4, -.065*s, .037, .045), (.56, -.082*s, .064, .078), (.648, -.067*s, .066, .079),
                    (.86, .026*s, .106, .126), (1.01, .018*s, .142, .189),
                    (1.19, 0, .152, .216), (1.388, -.02, .121, .137)], 10)
perfil('casco', [(0, .044, .081, .098), (.045, .038, .079, .094), (.114, .009, .065, .071)], 9)
perfil('alforja', [(.852, 0, .078, .204), (.917, 0, .156, .311), (1.26, 0, .163, .342),
                   (1.348, 0, .143, .329), (1.408, 0, .085, .292)], 14, rizo=.047)
perfil('cola', [(.39, -.977, .05, .063), (.58, -1.01, .057, .068), (.95, -.954, .032, .035),
                (1.34, -.878, .048, .049), (1.409, -.773, .067, .046)], 8)

ruta = Path(sys.argv[sys.argv.index('--')+1])
with ruta.open('w', encoding='utf-8') as f:
    f.write('// Blender · tools/taller/mercado.py · posiciones en mm e índices por pieza\nexport const modelos={\n')
    for nombre, datos in salida.items():
        f.write('  '+nombre+':'+json.dumps(datos, separators=(',', ':'))+',\n')
    f.write('}\n')
print(len(salida), 'piezas en', ruta)
