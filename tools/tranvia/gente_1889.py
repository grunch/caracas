"""La gente del tranvía de 1889: cochero, cobrador y pasajeros. Corre dentro de Blender.

Las figuras son las de `gente.py` vestidas como en las fotos de Caracas de fines del XIX: fieltro y bombín, dril claro,
mantilla negra. El cochero va de traje oscuro y gorra, como el de la foto del Tranvía Bolívar. Son inventadas.
"""
import math

import medidas_1889 as md
from gente import DRIL, PAÑO, PELO, PIEL, de_pie, poner, señor_sentado, señora_sentada


def figura(t, tipo, k):
    de = lambda lista: lista[k % len(lista)]
    c = {'piel': PIEL[(k * 5 + 2) % len(PIEL)], 'pelo': PELO[(k * 3 + 1) % len(PELO)], 'gira': (.3, -.45, .1, .55, -.25, 0, -.6, .2)[k % 8]}
    if tipo == 'señor':
        return señor_sentado(t, traje=de(PAÑO), gorro='bombín', pose='frente', bastón=True, **c)
    if tipo == 'caballero':
        return señor_sentado(t, traje=de(DRIL), gorro='panamá', corbata=('25282f', .3), pose='regazo', **c)
    if tipo == 'joven':
        return señor_sentado(t, traje=de(PAÑO[::-1]), pantalón=de(DRIL), gorro='fieltro', bigote=False, pose='rodillas', escala=.98, **c)
    if tipo == 'obrero':
        return señor_sentado(t, traje='c9bda4', camisa='d8d0bd', corbata=('5b5346', .05), pantalón='6b6250', gorro='panamá', pose='rodillas', **c)
    if tipo == 'muchacho':
        return señor_sentado(t, traje='8b8474', gorro=None, bigote=False, pose='regazo', escala=.82, **c)
    if tipo == 'señora':
        return señora_sentada(t, tela='3b3638', gorro='mantilla', abanico=True, **c)
    if tipo == 'señorita':
        return señora_sentada(t, tela='d9c7c0', gorro='mantilla', escala=.91, **c)
    raise ValueError(f'figura {tipo}')


def armar(t):
    for k, (b, p, tipo) in enumerate(md.PASAJEROS):
        poner(figura(t, tipo, k), md.BANCOS[b] - .05, md.PUESTOS_Y[p], md.ASIENTO + .012, (.1, 0, -.1)[p] * (-1 if k % 2 else 1))
    # el cochero: las riendas en la izquierda y la otra mano cerca del freno
    x = md.CONDUCTOR_X
    poner(de_pie(t, traje='2b2a2e', piel=PIEL[1], brazos=(((-.0, -.32, 1.16), (.13, -.31, .98), (0, 0, -1)), ((.02, .3, 1.13), (.24, .1, 1.12), (0, -.3, -1)))), x, 0, md.PISO, 0)
    # el cobrador, de pie en el estribo derecho, como en la postal del bulevar
    poner(de_pie(t, traje='c9bd9f', cartera=True, gira=.4, bigote=False, brazos=(((.03, -.31, 1.17), (.12, -.2, 1.36), (0, 1, 0)), ((.07, .29, 1.1), (.21, .06, 1.05), (-.3, -1, 0)))), -.78, -.97, md.ESTRIBO, math.pi / 2)
