"""Le visage de Marion est DESSINÉ (pas modélisé) : ce script peint des calques
que marion.c vient enrouler sur la tête.
u = angle autour de la tête (-100..100 degrés, 0 = le nez), v = hauteur (+1.2..-2.4 unités)."""
import cairocffi as cairo, numpy as np, math, sys, os
W, H = 2000, 1080
PXD, PXU = 10.0, 300.0
INK = (0.16, 0.09, 0.10)

def X(deg): return (deg + 100) * PXD
def Y(v): return (1.2 - v) * PXU

def oeil(c, s, etat):
    """s = +1 / -1 : côté. Tout est dessiné pour le côté droit puis mis en miroir."""
    c.save(); c.translate(X(s * 25), Y(-0.50)); c.scale(s*1.34, 1.34)
    w, h = 86, 112
    if etat == 'ferme':
        c.set_source_rgb(*INK); c.set_line_width(17); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(-w, 20); c.curve_to(-w*.5, 66, w*.5, 70, w + 8, 12); c.stroke()
        c.set_line_width(10); c.move_to(w - 6, 24); c.line_to(w + 26, 34); c.stroke()
        c.restore(); return
    haut = -h if etat == 'ouvert' else -h * .25
    def contour():
        c.move_to(-w*.92, haut*.35)
        c.curve_to(-w*.75, haut*1.12, w*.55, haut*1.18, w, haut*.42)
        c.curve_to(w*1.02, h*.45, w*.62, h*.98, 0, h)
        c.curve_to(-w*.62, h*.98, -w*.98, h*.4, -w*.92, haut*.35)
        c.close_path()
    # blanc, un peu ombré en haut
    contour(); g = cairo.LinearGradient(0, haut, 0, h)
    g.add_color_stop_rgb(0, .80, .78, .84); g.add_color_stop_rgb(.35, .98, .97, .95); g.add_color_stop_rgb(1, 1, .99, .97)
    c.set_source(g); c.fill()
    c.save(); contour(); c.clip()
    # iris
    ix, iy, rx, ry = -5, 6, 61, 92
    c.save(); c.translate(ix, iy); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    g = cairo.LinearGradient(0, iy-ry, 0, iy+ry)
    g.add_color_stop_rgb(0, .22, .11, .08); g.add_color_stop_rgb(.5, .50, .27, .12); g.add_color_stop_rgb(1, .88, .58, .26)
    c.set_source(g); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(8); c.stroke()
    c.save(); c.translate(ix, iy+2); c.scale(27, 45); c.arc(0, 0, 1, 0, 2*math.pi); c.restore()
    c.set_source_rgb(.10, .05, .06); c.fill()
    # reflets : même côté pour les deux yeux (la lumière ne se met pas en miroir)
    c.set_source_rgba(1, 1, 1, .97)
    c.save(); c.translate(ix - 22*s, iy - 42); c.scale(21, 28); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.fill()
    c.set_source_rgba(1, .95, .85, .75)
    c.save(); c.translate(ix + 20*s, iy + 48); c.scale(12, 15); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.fill()
    c.restore()
    # cils du haut : trait épais qui s'affine vers le nez, pointe vers l'extérieur
    c.set_source_rgb(*INK)
    c.move_to(-w*1.02, haut*.22)
    c.curve_to(-w*.80, haut*1.20, w*.55, haut*1.32, w*1.05, haut*.50)
    c.line_to(w*1.38, haut*.44); c.line_to(w*1.12, haut*.20); c.line_to(w*1.02, haut*.05)
    c.curve_to(w*.72, haut*1.02, -w*.62, haut*1.02, -w*.94, haut*.24); c.close_path(); c.fill()
    # dessous de l'oeil, léger
    c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(-w*.35, h*1.0); c.curve_to(-w*.1, h*1.06, w*.3, h*1.04, w*.62, h*.74); c.stroke()
    # pli de paupière
    if etat == 'ouvert':
        c.set_source_rgba(.45, .22, .20, .75); c.set_line_width(6)
        c.move_to(-w*.45, haut*1.28); c.curve_to(0, haut*1.46, w*.55, haut*1.34, w*.98, haut*.92); c.stroke()
    c.restore()

def sourcil(c, s):
    c.save(); c.translate(X(s * 25), Y(0.24)); c.scale(s*1.2, 1.2); c.set_source_rgb(.27, .14, .10)
    c.move_to(-96, 14); c.curve_to(-40, -30, 40, -38, 104, 6)
    c.curve_to(40, -16, -30, -6, -90, 36); c.close_path(); c.fill(); c.restore()

def peindre(oeil_etat, bouche):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(surf)
    for s in (-1, 1):   # joues
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
        g.add_color_stop_rgba(0, .93, .38, .32, .42); g.add_color_stop_rgba(.55, .93, .40, .34, .22); g.add_color_stop_rgba(1, .93, .42, .36, 0)
        c.save(); c.translate(X(s*39), Y(-1.24)); c.scale(150, 92); c.set_source(g); c.arc(0, 0, 1, 0, 2*math.pi); c.fill(); c.restore()
    for s in (-1, 1): oeil(c, s, oeil_etat); sourcil(c, s)
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.set_source_rgba(*INK, .9); c.set_line_width(12)    # nez : un petit coin, comme sur le croquis
    c.move_to(X(-.6), Y(-1.08)); c.curve_to(X(-2.8), Y(-1.19), X(-3), Y(-1.23), X(.6), Y(-1.245)); c.stroke()
    if bouche == 'sourire':
        c.set_source_rgb(*INK); c.set_line_width(14)
        c.move_to(X(-9.5), Y(-1.50)); c.curve_to(X(-5), Y(-1.63), X(4), Y(-1.64), X(9.5), Y(-1.48)); c.stroke()
    else:                                                # grand sourire ouvert
        c.move_to(X(-12), Y(-1.44)); c.curve_to(X(-5), Y(-1.50), X(5), Y(-1.50), X(12), Y(-1.42))
        c.curve_to(X(9), Y(-1.78), X(-8), Y(-1.80), X(-12), Y(-1.44)); c.close_path()
        c.set_source_rgb(.55, .14, .16); c.fill_preserve(); c.save(); c.clip()
        c.save(); c.translate(X(0), Y(-1.78)); c.scale(80, 34); c.arc(0, 0, 1, 0, 2*math.pi); c.restore(); c.set_source_rgb(.92, .46, .44); c.fill(); c.restore()
        c.move_to(X(-12), Y(-1.44)); c.curve_to(X(-5), Y(-1.50), X(5), Y(-1.50), X(12), Y(-1.42))
        c.curve_to(X(9), Y(-1.78), X(-8), Y(-1.80), X(-12), Y(-1.44)); c.close_path()
        c.set_source_rgb(*INK); c.set_line_width(10); c.stroke()
    surf.flush()
    return np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4).copy()   # BGRA prémultiplié

if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    for i, (o, b) in enumerate([('ouvert','sourire'), ('mi','sourire'), ('ferme','sourire'), ('ouvert','rire')]):
        peindre(o, b).tofile(f'{d}/visage{i}.raw')
