"""Construit Marion dans Blender (5.1 ou plus récent), entièrement par script.

    pip install bpy            # ou lancer depuis Blender : blender -b -P marion.py
    python3 marion.py marion.blend

Repère : x = gauche de Marion, -y = devant elle, z = haut. Semelles à z = 0, sommet du crâne vers 12,6.
Tout ce qui se règle facilement (couleurs, visage, ligne de cheveux) est en haut du fichier.
"""
import bpy, math, sys
from math import sin, cos, pi, radians, sqrt, atan2, exp
from mathutils import Vector as V, Matrix
from mathutils.geometry import delaunay_2d_cdt

# ---------------------------------------------------------------- réglages
PALETTE = {                     # matière : (couleur, ombre)
    'Peau':     ('FFDDBB', 'F6AE8E'),
    'Cheveux':  ('CF6328', 'A0432F'),
    'Tshirt':   ('58B947', '348E5C'),
    'Short':    ('E3C184', 'C49468'),
    'Bottes':   ('EA3B35', 'B62A4E'),
    'Sangle':   ('94573A', '6E3B40'),
    'Semelle':  ('7B4638', '542C3A'),
    'Boucle':   ('FFD75E', 'DE9A3A'),
    'Elastique':('EA3B35', 'B62A4E'),
}
ENCRE, BLANC = '4A2024', 'FFFDF6'
IRIS, IRIS_OMBRE, PUPILLE = 'B0622A', '6E3423', '35161C'
BOUCHE, LANGUE = 'A8323E', 'F47C74'
COU = .42                       # de combien la tête descend vers les épaules (0 = long cou de la première version)
TETE = V((0, 0, 10.5 - COU))
# bord des cheveux sur le visage : (angle en degrés, hauteur depuis le centre de la tête), * = pointe
FRANGE = [(-97, .14), (-88, .02), (-76, -.14), (-62, -.12), (-48, .06), (-33, .28), (-18, .54), (-7, .82, '*'), (-4.5, .58), (-2.2, .22, '*'),
          (1.0, .48), (3.2, .71, '*'), (5.2, .60), (7.5, .42, '*'), (9, .60), (11, .75, '*'), (18, .49), (27, .26), (36, .08, '*'),
          (42, .19, '*'), (52, .02), (64, -.12), (76, -.14), (88, .02), (97, .14)]

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
def lisse(a, b, x):
    x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)

def catmull(pts, n):
    """Courbe douce passant par des points de dimension quelconque ; renvoie n+1 points."""
    P = [tuple(p) for p in pts]; P = [tuple(2*a-b for a, b in zip(P[0], P[1]))] + P + [tuple(2*a-b for a, b in zip(P[-1], P[-2]))]
    out = []; m = len(P) - 3
    for i in range(n + 1):
        t = i / n * m; k = min(int(t), m - 1); t -= k; a, b, c, d = P[k:k+4]
        out.append(tuple(.5*(2*q + (r-p)*t + (2*p-5*q+4*r-s)*t*t + (3*q-p-3*r+s)*t**3) for p, q, r, s in zip(a, b, c, d)))
    return out

# ---------------------------------------------------------------- scène, lumière, matières
def scene_neuve():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    return s

def pilote(cible, chemin, objet, prop, i=None, expr=None):
    d = (cible.driver_add(chemin) if i is None else cible.driver_add(chemin, i)).driver
    v = d.variables.new(); v.name = 'v'; v.targets[0].id = objet; v.targets[0].data_path = prop
    d.type = 'SCRIPTED' if expr else 'AVERAGE'
    if expr: d.expression = expr

def groupe_cel(soleil):
    """Deux tons francs : N.L au-dessus du seuil = couleur, sinon ombre. Le rayon ajoute les ombres portées."""
    g = bpy.data.node_groups.new('Cel deux tons', 'ShaderNodeTree'); I = g.interface
    for n, t, d in (('Couleur', 'NodeSocketColor', (1,1,1,1)), ('Ombre', 'NodeSocketColor', (.5,.5,.5,1)), ('Seuil', 'NodeSocketFloat', .08),
                    ('Ombres portées', 'NodeSocketFloat', 1.), ('Reflet', 'NodeSocketFloat', 0.), ('Couleur reflet', 'NodeSocketColor', (1,1,1,1))):
        I.new_socket(n, in_out='INPUT', socket_type=t).default_value = d
    I.new_socket('Rendu', in_out='OUTPUT', socket_type='NodeSocketShader')
    N, L = g.nodes, g.links
    e, s = N.new('NodeGroupInput'), N.new('NodeGroupOutput'); geo = N.new('ShaderNodeNewGeometry')
    lum = N.new('ShaderNodeCombineXYZ'); lum.label = 'Direction du soleil'
    for i in range(3): pilote(lum.inputs[i], 'default_value', soleil, f'matrix_world[2][{i}]')
    def vm(op, *a):
        n = N.new('ShaderNodeVectorMath'); n.operation = op
        for k, x in enumerate(a):
            if hasattr(x, 'links'): L.new(x, n.inputs[k])
            elif op == 'SCALE' and k == 1: n.inputs['Scale'].default_value = x
            else: n.inputs[k].default_value = x
        return n.outputs['Value' if op == 'DOT_PRODUCT' else 'Vector']
    def m(op, *a):
        n = N.new('ShaderNodeMath'); n.operation = op
        for k, x in enumerate(a):
            if hasattr(x, 'links'): L.new(x, n.inputs[k])
            else: n.inputs[k].default_value = x
        return n.outputs[0]
    def mix(f, a, b):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; so = [i for i in n.inputs if i.type == 'RGBA']
        L.new(f, n.inputs[0]); L.new(a, so[0]); L.new(b, so[1]); return [o for o in n.outputs if o.type == 'RGBA'][0]
    bi = N.new('ShaderNodeAttribute'); bi.attribute_name = 'biais'    # peinture de lumière : + éclaire, - assombrit
    clair = m('GREATER_THAN', m('ADD', vm('DOT_PRODUCT', geo.outputs['Normal'], lum.outputs[0]), bi.outputs['Fac']), e.outputs['Seuil'])
    r = N.new('ShaderNodeRaycast'); r.inputs['Length'].default_value = 1.4      # portée courte : seulement les ombres de contact
    L.new(vm('ADD', vm('ADD', geo.outputs['Position'], vm('SCALE', geo.outputs['Normal'], .06)), vm('SCALE', lum.outputs[0], .10)), r.inputs['Position'])
    L.new(lum.outputs[0], r.inputs['Direction'])
    clair = m('MULTIPLY', clair, m('SUBTRACT', 1., m('MULTIPLY', r.outputs['Is Hit'], e.outputs['Ombres portées'])))
    c = mix(clair, e.outputs['Ombre'], e.outputs['Couleur'])
    # reflet : 'etire' (0 à 1) l'allonge en hauteur, comme sur un cuir verni ; 'mat' l'éteint peu à peu
    et, ma = N.new('ShaderNodeAttribute'), N.new('ShaderNodeAttribute'); et.attribute_name, ma.attribute_name = 'etire', 'mat'
    ap = N.new('ShaderNodeCombineXYZ'); ap.inputs[0].default_value = ap.inputs[1].default_value = 1; L.new(m('SUBTRACT', 1., et.outputs['Fac']), ap.inputs[2])
    plat = lambda x: vm('NORMALIZE', vm('MULTIPLY', x, ap.outputs[0]))
    h = plat(vm('NORMALIZE', vm('ADD', lum.outputs[0], geo.outputs['Incoming'])))
    ref = m('MULTIPLY', m('GREATER_THAN', m('SUBTRACT', vm('DOT_PRODUCT', plat(geo.outputs['Normal']), h), ma.outputs['Fac']), m('SUBTRACT', 1., e.outputs['Reflet'])), clair)
    c = mix(ref, c, e.outputs['Couleur reflet'])
    em = N.new('ShaderNodeEmission'); L.new(c, em.inputs['Color']); L.new(em.outputs[0], s.inputs[0])
    return g

def matiere(nom, g, coul, omb, portees=1., reflet=0., seuil=.08, cref='FFFFFF'):
    m = bpy.data.materials.new(nom); nt = m.node_tree; nt.nodes.clear()
    n = nt.nodes.new('ShaderNodeGroup'); n.node_tree = g; n.name = 'Cel'; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(n.outputs[0], o.inputs[0])
    for k, x in (('Couleur', lin(coul)), ('Ombre', lin(omb)), ('Ombres portées', portees), ('Reflet', reflet), ('Seuil', seuil), ('Couleur reflet', lin(cref))): n.inputs[k].default_value = x
    m.diffuse_color = lin(coul); return m

def sortie_dessin(nt, src):
    """Termine une matière de dessin : le trait s'efface quand on le voit par la tranche (profil)."""
    N, L = nt.nodes, nt.links; e, o, t, mx = (N.new('ShaderNode'+k) for k in ('Emission', 'OutputMaterial', 'BsdfTransparent', 'MixShader'))
    if isinstance(src, str): e.inputs[0].default_value = lin(src)
    else: L.new(src, e.inputs[0])
    g, d, c = N.new('ShaderNodeNewGeometry'), N.new('ShaderNodeVectorMath'), N.new('ShaderNodeMath'); d.operation = 'DOT_PRODUCT'; c.operation = 'GREATER_THAN'; c.inputs[1].default_value = .26
    b = N.new('ShaderNodeMath'); b.operation = 'SUBTRACT'; v = N.new('ShaderNodeMath'); v.operation = 'MULTIPLY'; b.inputs[0].default_value = 1
    L.new(g.outputs['Normal'], d.inputs[0]); L.new(g.outputs['Incoming'], d.inputs[1]); L.new(d.outputs['Value'], c.inputs[0]); L.new(g.outputs['Backfacing'], b.inputs[1])
    L.new(c.outputs[0], v.inputs[0]); L.new(b.outputs[0], v.inputs[1]); L.new(v.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
def aplat(nom, coul):
    m = bpy.data.materials.new(nom); m.node_tree.nodes.clear(); sortie_dessin(m.node_tree, coul); m.diffuse_color = lin(coul); return m

def matiere_oeil(arm):
    """Blanc, iris à deux tons, pupille, reflets : tout est calculé dans la matière, net à toute taille.
    Le regard suit les propriétés regard_x / regard_y du squelette."""
    m = bpy.data.materials.new('Oeil'); nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'oeil'; sep = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sep.inputs[0])
    rx, ry = N.new('ShaderNodeValue'), N.new('ShaderNodeValue'); rx.label, ry.label = 'regard x', 'regard y'
    pilote(rx.outputs[0], 'default_value', arm, '["regard_x"]', expr='v*0.14'); pilote(ry.outputs[0], 'default_value', arm, '["regard_y"]', expr='v*0.12')
    def f(op, a, b):
        n = N.new('ShaderNodeMath'); n.operation = op
        for k, x in enumerate((a, b)):
            if hasattr(x, 'links'): L.new(x, n.inputs[k])
            else: n.inputs[k].default_value = x
        return n.outputs[0]
    X, Y = f('SUBTRACT', sep.outputs[0], rx.outputs[0]), f('SUBTRACT', sep.outputs[1], ry.outputs[0])
    def ell(cx, cy, a, b, p=2., fut=0.):                       # fut : plus étroit vers le bas, comme sur le croquis
        dx = f('DIVIDE', f('SUBTRACT', X, cx), a)
        if fut: dx = f('DIVIDE', dx, f('ADD', f('MULTIPLY', Y, fut), 1.))
        q = f('ADD', f('POWER', f('ABSOLUTE', dx, 0), p), f('POWER', f('ABSOLUTE', f('DIVIDE', f('SUBTRACT', Y, cy), b), 0), p))
        return f('LESS_THAN', q, 1.)
    def pose(fond, masque, coul):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; so = [i for i in n.inputs if i.type == 'RGBA']; L.new(masque, n.inputs[0])
        if hasattr(fond, 'links'): L.new(fond, so[0])
        else: so[0].default_value = lin(fond)
        so[1].default_value = lin(coul); return [o for o in n.outputs if o.type == 'RGBA'][0]
    iris = ell(.01, .03, .265, .47, 2.7, .15)
    c = pose(BLANC, ell(.01, .03, .305, .52, 2.7, .15), PUPILLE)
    c = pose(c, iris, IRIS)
    c = pose(c, f('MULTIPLY', iris, f('GREATER_THAN', f('ADD', Y, f('MULTIPLY', f('MULTIPLY', X, X), 1.6)), .06)), IRIS_OMBRE)
    c = pose(c, ell(.0, -.12, .125, .215), PUPILLE)
    c = pose(c, ell(.10, .20, .125, .18), BLANC)
    sortie_dessin(nt, c); return m

# ---------------------------------------------------------------- maillages
class Atelier:
    def __init__(s, arm, mats): s.arm, s.mats, s.objs = arm, mats, {}
    def objet(s, nom, verts, faces, mat, poids, subdiv=0, uv=None):
        """poids : une fonction (point) -> {os: poids}, ou une liste par sommet."""
        me = bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate()
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); 
        if uv is None: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(s.mats[mat])
        if uv:
            l = me.uv_layers.new(name='oeil')
            for i, lo in enumerate(me.loops): l.data[i].uv = uv[lo.vertex_index]
        o = bpy.data.objects.new(nom, me); bpy.context.scene.collection.objects.link(o); o.parent = s.arm
        for i, v in enumerate(verts):
            for b, w in (poids(V(v)) if callable(poids) else poids[i]).items():
                if w > 0: (o.vertex_groups.get(b) or o.vertex_groups.new(name=b)).add([i], w, 'REPLACE')
        a = o.modifiers.new('Squelette', 'ARMATURE'); a.object = s.arm
        if subdiv: m = o.modifiers.new('Lissage', 'SUBSURF'); m.levels = m.render_levels = subdiv
        s.objs[nom] = o; return o
    def anneaux(s, nom, rings, mat, poids, subdiv=1, deb=True, fin=True):
        """Relie des anneaux de n points ; deb / fin : ferme l'extrémité."""
        n = len(rings[0]); vs, fs, ws = [], [], []
        for k, r in enumerate(rings):
            for p in r: vs.append(p); ws.append(poids[k] if isinstance(poids, list) else poids(V(p)))
        for k in range(len(rings) - 1):
            for i in range(n): j = (i + 1) % n; fs.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
        for ok, k in ((deb, 0), (fin, len(rings) - 1)):
            if ok:
                c = sum((V(p) for p in rings[k]), V()) / n; vs.append(c); ws.append(poids[k] if isinstance(poids, list) else poids(c))
                for i in range(n): fs.append((k*n+i, k*n+(i+1) % n, len(vs)-1))
        return s.objet(nom, vs, fs, mat, ws, subdiv)

def anneau(c, X, Y, a, b, n=24, e=2., f=None):
    """Super-ellipse de centre c dans le plan (X, Y)."""
    r = []
    for i in range(n):
        t = 2 * pi * i / n; k = f(t) if f else 1; C, S = cos(t), sin(t)
        r.append(c + X * (a*k*math.copysign(abs(C)**(2/e), C)) + Y * (b*k*math.copysign(abs(S)**(2/e), S)))
    return r
def tube(pts, rayons, X0=V((1, 0, 0)), n=24, aplat=1.):
    """Anneaux le long d'une ligne ; rayons : r ou (rx, ry)."""
    out = []
    for i, p in enumerate(pts):
        T = (pts[min(i+1, len(pts)-1)] - pts[max(i-1, 0)]).normalized(); X = (X0 - T * X0.dot(T)).normalized(); Y = T.cross(X)
        r = rayons[i]; r = r if isinstance(r, tuple) else (r, r); out.append(anneau(p, X, Y, *r, n))
    return out
def ruban(A, nom, pts, larg, mat, poids, nor):
    """Trait effilé posé sur une surface : pts, demi-largeurs, normales."""
    vs, fs = [], []
    for i, p in enumerate(pts):
        T = (pts[min(i+1, len(pts)-1)] - pts[max(i-1, 0)]).normalized(); B = T.cross(nor[i]).normalized(); vs += [p - B*larg[i], p + nor[i]*.004, p + B*larg[i]]
    for i in range(len(pts)-1):
        for k in (0, 1): fs.append((i*3+k, i*3+k+1, i*3+k+4, i*3+k+3))
    o = A.objet(nom, vs, fs, mat, poids, uv=[(0, 0)]*len(vs)); me = o.data
    if sum(f.normal.dot(nor[min(f.index//2, len(nor)-1)]) for f in me.polygons) < 0: me.flip_normals()
    return o
def peindre(o, nom, f):
    """Attribut par sommet : f(i, point)."""
    at = o.data.attributes.get(nom) or o.data.attributes.new(nom, 'FLOAT', 'POINT')
    for i, v in enumerate(o.data.vertices): at.data[i].value = f(i, v.co)
def fixe(os): return lambda p: {os: 1.}

# ---------------------------------------------------------------- tête : surfaces analytiques
VISAGE_L, VISAGE_P = 1.58, 2.02                                # demi-largeur et demi-profondeur du visage, relevées sur les croquis
def peau_tete(a, z):
    """Point de la peau : a = angle autour de la tête (0 = nez, + = gauche de Marion), z = hauteur."""
    if z > 0: s = sqrt(max(0, 1 - (z/1.98)**2))
    else:                                                      # flancs droits jusqu'aux joues, puis bas du visage bien rond
        q = min(1, -z/2.10); s = (1 - q**3.5) ** .55 * (1 + .07*exp(-((q-.56)/.17)**2))
    r = (abs(sin(a)/VISAGE_L)**2.2 + abs(cos(a)/VISAGE_P)**2.2) ** (-1/2.2) * s
    return V((r*sin(a), -r*cos(a) - (.10*lisse(0, 1.6, -z)*cos(a) if cos(a) > 0 else 0), z))
ARC = [0.]                                                     # longueur le long du visage, à hauteur des yeux
for _i in range(180): ARC.append(ARC[-1] + (peau_tete(radians((_i+1)/2), -.4) - peau_tete(radians(_i/2), -.4)).length)
def angle_arc(x):
    """Angle atteint après une longueur x le long du visage : le dessin plat s'enroule sans se déformer."""
    k = next((i for i in range(1, 181) if ARC[i] >= abs(x)), 180); return math.copysign(radians((k - 1 + (abs(x)-ARC[k-1])/(ARC[k]-ARC[k-1]))/2), x)
def dir_cheveux(d):
    """Rayon de la masse de cheveux dans la direction d (depuis le centre de la tête)."""
    d = d.normalized(); H, e = (2.20, 2) if d.z > 0 else (2.14, 2.5); r = (((d.x/2.38)**2 + (d.y/2.36)**2)**(e/2) + abs(d.z/H)**e) ** (-1/e)
    raie = exp(-(d.x/.075)**2) * lisse(.30, .62, d.z) * lisse(.42, .10, d.y)      # la raie, du front vers l'élastique
    return r * (1 - .060 * raie + .012 * exp(-(d.x/.30)**2) * lisse(.2, .6, d.z))
def cheveux(a, z):
    H, e = (2.20, 2) if z > 0 else (2.14, 2.5); s = max(.001, 1 - abs(z/H)**e) ** (1/e); d = V((2.38*s*sin(a), -2.36*s*cos(a), z)); return d.normalized() * dir_cheveux(d)

def ligne(points, pas=1.2):
    """Échantillonne FRANGE : douce entre deux pointes, cassée sur les pointes (*)."""
    out, seg = [], []
    for p in points:
        seg.append(p[:2])
        if len(p) > 2 or p is points[-1]:
            if len(seg) > 1:
                n = max(5, int(abs(seg[-1][0]-seg[0][0]) / pas)); c = catmull(seg, n); out += c[(1 if out else 0):]
            seg = [p[:2]]
    return out

def patch(contour, pas=.05):
    """Triangule un dessin 2D avec des points intérieurs, pour qu'il épouse la tête."""
    P = [V(p) for p in contour]; n = len(P); xs = [p.x for p in P]; ys = [p.y for p in P]
    def dedans(q):
        r = False
        for i in range(n):
            a, b = P[i], P[i-1]
            if (a.y > q.y) != (b.y > q.y) and q.x < (b.x-a.x)*(q.y-a.y)/(b.y-a.y)+a.x: r = not r
        return r
    pts = list(P); y = min(ys) + pas/2
    while y < max(ys):
        x = min(xs) + pas/2
        while x < max(xs):
            q = V((x, y))
            if dedans(q) and min((q-p).length for p in P) > pas*.45: pts.append(q)
            x += pas
        y += pas
    v, _, f, *_ = delaunay_2d_cdt(pts, [], [list(range(n))], 1, 1e-6); return [(p.x, p.y) for p in v], [tuple(t) for t in f]

def construire(soleil_dir=(-.50, -.62, .62)):
    sc = scene_neuve()
    sun = bpy.data.objects.new('Soleil', bpy.data.lights.new('Soleil', 'SUN')); sc.collection.objects.link(sun)
    sun.location = (-6, -8, 16); sun.rotation_euler = V(soleil_dir).to_track_quat('Z', 'Y').to_euler()
    arm = squelette(sc); g = groupe_cel(sun); M = {}
    for k, (c, o) in PALETTE.items():
        M[k] = matiere(k, g, c, o, reflet={'Bottes': .014, 'Boucle': .05}.get(k, 0), cref={'Bottes': 'FFB3A0', 'Boucle': 'FFFBE0'}.get(k, 'FFFFFF'),
                       portees=0. if k in ('Cheveux', 'Boucle', 'Elastique', 'Tshirt', 'Short') else 1.)
    M['Visage'] = matiere('Visage', g, *PALETTE['Peau'], portees=0., seuil=-.40)
    M['BotteOmbre'] = aplat('Bottes ombre', PALETTE['Bottes'][1]); M['SangleOmbre'] = aplat('Sangle ombre', PALETTE['Sangle'][1]); M['ElastiqueOmbre'] = aplat('Elastique ombre', PALETTE['Elastique'][1])
    M['PeauOmbre'] = aplat('Peau ombre', PALETTE['Peau'][1]); M['TshirtOmbre'] = aplat('Tshirt ombre', PALETTE['Tshirt'][1]); M['ShortOmbre'] = aplat('Short ombre', PALETTE['Short'][1])
    M['ChevOmbre'] = aplat('Cheveux ombre', PALETTE['Cheveux'][1]); M['Encre'] = aplat('Encre', ENCRE); M['Sourcil'] = aplat('Sourcils', '7A3226')
    M['Bouche'] = aplat('Bouche', BOUCHE); M['Langue'] = aplat('Langue', LANGUE); M['Joue'] = aplat('Joues', 'FFBFA0'); M['Oeil'] = matiere_oeil(arm)
    A = Atelier(arm, M)
    tete(A); visage(A); corps(A)
    return sc, arm, A

# ---------------------------------------------------------------- squelette
EP, UP, AV = V((1.13, .02, 7.17)), 1.55, 1.60                    # épaule, bras, avant-bras
DB = V((sin(radians(38)), 0, -cos(radians(38))))               # direction des bras au repos
HA, GE, CH = V((.68, 0, 4.35)), V((.68, -.04, 2.80)), V((.68, .02, .85))
# queue de cheval vue de profil : bord intérieur (y, z), bord extérieur (y, z), demi-largeur
QUEUE = [(1.85, 11.89, 1.15, 12.35, .42), (2.10, 12.03, 1.34, 12.98, .62), (2.32, 12.07, 2.10, 13.58, .85), (2.48, 11.98, 3.05, 13.62, .98), (2.56, 11.75, 3.92, 13.02, 1.0), (2.58, 11.40, 4.40, 12.10, .98), (2.56, 10.90, 4.44, 11.10, .93),
         (2.60, 10.30, 4.28, 10.35, .84), (2.80, 9.65, 4.10, 9.95, .68), (3.22, 9.10, 4.12, 9.70, .48), (3.80, 8.82, 4.30, 9.42, .28), (4.52, 8.98, 4.55, 9.34, .13), (4.93, 9.44, 4.95, 9.46, .012)]
MECHE = [(3.35, 12.00, 3.60, 13.10, .50), (3.90, 11.70, 4.52, 12.52, .52), (4.32, 11.35, 5.00, 11.86, .38), (4.82, 11.04, 5.32, 11.30, .18), (5.68, 10.98, 5.70, 11.00, .012)]
QUEUE, MECHE = ([(a, b-COU, c, d-COU, l) for a, b, c, d, l in q] for q in (QUEUE, MECHE))
def squelette(sc):
    ar = bpy.data.armatures.new('Squelette'); o = bpy.data.objects.new('Marion', ar); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); E = ar.edit_bones
    def os(n, a, b, p=None):
        e = E.new(n); e.head, e.tail = a, b
        if p: e.parent = E[p]
        return e
    os('racine', (0, 0, 0), (0, 1, 0)); os('bassin', (0, 0, 4.5), (0, 0, 5.3), 'racine'); os('torse', (0, 0, 5.3), (0, 0, 7.9), 'bassin'); os('tete', (0, 0, 8.3-COU), (0, 0, 12.6-COU), 'torse')
    idx = [0, 3, 5, 8, 12]; mil = lambda q: (0, (q[0]+q[2])/2, (q[1]+q[3])/2)
    for k in range(4): os(f'queue{k+1}', mil(QUEUE[idx[k]]), mil(QUEUE[idx[k+1]]), 'tete' if k == 0 else f'queue{k}')
    for s, c in ((1, 'L'), (-1, 'R')):
        m = lambda v: V((v.x*s, v.y, v.z)); e, co, po = EP, EP+DB*UP, EP+DB*(UP+AV)
        os(f'bras.{c}', m(e), m(co), 'torse'); os(f'avant_bras.{c}', m(co), m(po), f'bras.{c}'); os(f'main.{c}', m(po), m(po+DB*.9), f'avant_bras.{c}')
        os(f'cuisse.{c}', m(HA), m(GE), 'bassin'); os(f'tibia.{c}', m(GE), m(CH), f'cuisse.{c}'); os(f'pied.{c}', m(CH), m(CH+V((0, -1.5, -.5))), f'tibia.{c}')
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in o.pose.bones: b.rotation_mode = 'QUATERNION'
    for k, d in (('regard_x', 'Regard : -1 à 1, + vers la gauche de Marion'), ('regard_y', 'Regard : -1 bas, 1 haut')):
        o[k] = 0.; o.id_properties_ui(k).update(min=-1., max=1., soft_min=-1., soft_max=1., description=d)
    o['bouche'] = 0; o.id_properties_ui('bouche').update(min=0, max=3, description='0 sourire ouvert, 1 petit sourire, 2 neutre, 3 surprise')
    for k in ('yeux_fermes', 'yeux_joie', 'yeux_grands', 'sourcils_haut', 'sourcils_tristes', 'sourcils_faches'):
        o[k] = 0.; o.id_properties_ui(k).update(min=0., max=1.)
    o.show_in_front = True; ar.display_type = 'STICK'; return o

# ---------------------------------------------------------------- tête
def tete(A):
    n, m = 64, 40; T = fixe('tete')
    A.anneaux('Tete', [[TETE + peau_tete(2*pi*i/n, 2.0397*cos(pi*k/m) - .0603) for i in range(n)] for k in range(1, m)], 'Visage', T, 0)
    # chevelure : des méridiens partent de l'élastique et s'arrêtent sur le bord des cheveux
    bord = [(radians(a), z) for a, z in ligne(FRANGE)]
    arr = [(97, .14), (98, -.60), (102, -1.25), (113, -1.68), (135, -1.88), (160, -1.95), (180, -1.96), (200, -1.95), (225, -1.88), (247, -1.68), (258, -1.25), (262, -.60), (263, .14)]
    bord += [(radians(a), z) for a, z in catmull(arr, 72)[1:-1]]
    pole = V((0, .68, .73)).normalized(); rings = []; R = 30
    # devant, la mèche se couche sur le front et la tempe ; derrière l'oreille, la masse garde toute sa largeur
    B, creux, ep = [], [], []
    for a, z in bord:
        aa = abs(a) if a < pi else 2*pi - a; k = 1 - lisse(radians(48), radians(98), aa); p = peau_tete(a, z); q = cheveux(a, z)
        v = (p * (1 + .13/p.length)).lerp(q, 1-k); B.append(v.normalized()); creux.append(dir_cheveux(v) - v.length); ep.append(.20*k + (v.length - p.length + .15)*(1-k))
    N = len(B)                                                 # profondeur lissée le long du bord : pas de pli dans la masse
    doux = B                                                   # les pointes de la frange ne marquent que le bout des mèches
    for _ in range(3): doux = [sum((doux[(i+j) % N] for j in range(-8, 9)), V()).normalized() for i in range(N)]
    for _ in range(4): creux = [sum(creux[(i+j) % N] for j in range(-6, 7))/13 for i in range(N)]
    for k in range(1, R + 1):
        t = (k / R) ** .92; g = max(0, (t-.40)/.60) ** 2.6; rings.append([TETE + (lambda d: d * (dir_cheveux(d) - c*g))(pole.slerp(o.lerp(b, t**14).normalized(), t)) for o, b, c in zip(doux, B, creux)])
    for h, m_, f in ((.035, 0, 1), (.09, 0, 1), (.05, .5, .998), (0, 1, .99)):              # tranche de la mèche, bord arrondi
        rings.append([TETE + pole.slerp(b, f).normalized() * (dir_cheveux(b) - c - h - m_*e) for b, c, e in zip(B, creux, ep)])
    A.anneaux('Cheveux', rings, 'Cheveux', T, 0, fin=False)
    from mathutils.bvhtree import BVHTree
    me = A.objs['Cheveux'].data; bvh = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(f.vertices) for f in me.polygons])
    def rayon(d):                                              # surface réelle des cheveux dans la direction d, ou None
        d = d.normalized(); h = bvh.ray_cast(TETE + d*6, -d); return 6 - h[3] if h[0] and h[3] < 5 else None
    A.rayon = rayon
    meches_tete(A, pole, bord, B, rayon, N)
    # la raie
    da, db = V((0, .3, 1)).normalized(), B[min(range(len(B)), key=lambda i: abs(bord[i][0]-radians(-6.9)))]; d = [da.slerp(db, i/30*.985) for i in range(31)]
    ruban(A, 'Raie', [TETE + q*((rayon(q) or dir_cheveux(q))+.012) for q in d], [max(.002, .055*(i/30)**.7) for i in range(31)], 'ChevOmbre', T, d)
    # ombre de la frange, dessinée sur le front
    F = [(a, z) for a, z in bord if abs(a) < radians(86) and True][:len(ligne(FRANGE))]
    F = [p for p in F if -radians(86) < p[0] < radians(86)]; vs, fs = [], []; K = 5
    for a, z in F:
        for k in range(K+1): q = k/K; vs.append(TETE + peau_tete(a + .035*q, z + .16 - .34*q) * 1.004)
    for i in range(len(F)-1):
        for k in range(K): b = i*(K+1)+k; fs.append((b, b+1, b+K+2, b+K+1))
    A.objet('OmbreFrange', vs, fs, 'PeauOmbre', T)
    # oreilles
    for s in (1, -1):
        c = TETE + V((1.86*s, .04, -.36)); X = V((.74*s, -.67, 0)).normalized(); W = X.cross(V((0, 0, 1))) * s; Z = V((.12*s, 0, 1)).normalized()
        def pt(u, w, h): return c + W*u + Z*w + X*h
        rs = []
        for r, h in ((1.0, -.25), (1.06, -.02), (1.0, .10), (.86, .16), (.66, .13), (.52, .05), (.25, .02)):
            rs.append([pt(-.36*r*cos(t)*(1 - .22*lisse(.1, -1, sin(t))), .47*r*sin(t), h) for t in (2*pi*i/24 for i in range(24))])
        A.anneaux('Oreille.' + ('L' if s > 0 else 'R'), rs, 'Visage', T, 1)
        q = [pt(-.36*r*cos(t)*(1 - .22*lisse(.1, -1, sin(t))) , .47*r*sin(t), .085) for r in (.62, .30, .001) for t in (2*pi*i/24 for i in range(24))]
        A.objet('CreuxOreille.' + ('L' if s > 0 else 'R'), q, [(k*24+i, k*24+(i+1) % 24, (k+1)*24+(i+1) % 24, (k+1)*24+i) for k in range(2) for i in range(24)], 'PeauOmbre', T)
    # élastique et queue de cheval
    ax = V((0, .55, .83)).normalized(); c = V((0, 1.56, 12.24-COU)); X = V((1, 0, 0)); Y = ax.cross(X)
    A.anneaux('Elastique', [anneau(c + ax*h, X, Y, r, r, 32) for h, r in ((-.22, .40), (-.22, .56), (-.12, .66), (.06, .68), (.20, .62), (.24, .48), (.2, .36))], 'Elastique', fixe('queue1'), 1)
    idx = [0, 3, 5, 8, 12]; cen = [(idx[k]+idx[k+1])/2 for k in range(4)]
    def pq(t):                                                 # t : rang dans QUEUE
        if t <= cen[0]: return {'queue1': 1.}
        for k in range(3):
            if t <= cen[k+1]: w = lisse(cen[k], cen[k+1], t); return {f'queue{k+1}': 1-w, f'queue{k+2}': w}
        return {'queue4': 1.}
    def eventail(P, n):
        out = []
        for y0, z0, y1, z1, l in catmull(P, n): a, b = V((0, y0, z0)), V((0, y1, z1)); out.append(anneau((a+b)/2, X, (b-a).normalized(), max(.01, l), max(.01, (b-a).length/2), 24))
        return out
    o = A.anneaux('QueueDeCheval', eventail(QUEUE, 36), 'Cheveux', [pq(i/3) for i in range(37)], 1)
    at = o.data.attributes.new('biais', 'FLOAT', 'POINT')         # le dessous, près de l'élastique, reste clair
    for i in range(36*24): at.data[i].value = 1.2 * lisse(20, 6, i//24) * lisse(.65, -.45, sin(2*pi*(i % 24)/24))
    bpy.context.view_layer.update(); from mathutils.bvhtree import BVHTree as Arbre; peauq = Arbre.FromObject(o, bpy.context.evaluated_depsgraph_get())
    # mèches de la queue : longs traits effilés qui suivent sa courbe, des deux côtés et sur le dessus
    def trait_queue(nom, i0, i1, f0, f1, l):
        pts, nor, w = [], [], []; Q = catmull(QUEUE, 144)
        for k in range(33):
            u = k/32; i = i0 + (i1-i0)*u; f = f0 + (f1-f0)*lisse(0, 1, u); y0, z0, y1, z1, lx = Q[round(i*4)]; a, b = V((0, y0, z0)), V((0, y1, z1)); H = max(.02, (b-a).length/2); J = (b-a).normalized()
            n = (X*(cos(f)/max(.02, lx)) + J*(sin(f)/H)).normalized(); q = peauq.find_nearest((a+b)/2 + X*(lx*cos(f)) + J*(H*sin(f))); n = q[1] if q[1].dot(n) > 0 else -q[1]; pts.append(q[0] + n*.010); nor.append(n); w += [pq(i/3)]*3
        ruban(A, nom, pts, [l*max(.03, sin(pi*(k/32)**.6)) for k in range(33)], 'ChevOmbre', w, nor)
    for k, (i0, i1, f0, f1, l) in enumerate(((3, 21, .55, .62, .060), (5, 32, -.02, .10, .070), (10, 30, -.62, -.50, .050), (2, 11, 1.12, 1.02, .050), (15, 31, .98, .80, .055))):
        trait_queue(f'MecheQueue{k}.L', i0, i1, f0, f1, l); trait_queue(f'MecheQueue{k}.R', i0+(k % 2), i1-1.5, pi-f0, pi-f1, l)
    # plis du tissu de l'élastique
    for k in range(12):
        t = 2*pi*(k+.5)/12 + .12*sin(5*k); D = X*cos(t) + Y*sin(t); q = [(-.13, .655), (-.05, .695), (.05, .695), (.13, .665)]
        ruban(A, f'PliElastique{k}', [c + ax*h + D*r_ for h, r_ in q], [.006, .032, .032, .006], 'ElastiqueOmbre', fixe('queue1'), [D]*4)
    A.anneaux('MecheRebelle', eventail(MECHE, 14), 'Cheveux', [pq(4.4+1.6*i/14) for i in range(15)], 1)

def meches_tete(A, pole, bord, B, rayon, N):
    """Mèches de la chevelure : tout part de l'élastique, comme les traits du croquis de profil."""
    T = fixe('tete')
    def vers(deg):                                             # direction du bord des cheveux à cet angle
        a = radians(deg % 360); a = a if a <= bord[-1][0] else a - 2*pi; i = min(range(N), key=lambda i: abs(bord[i][0]-a)); return B[i]
    def trait(nom, deg, t0, t1, l, courbe=0., fin=.6):         # t : 0 = élastique, 1 = bord ; fin < 1 : ventre du trait vers t0
        b = pole.slerp(vers(deg), .8).normalized(); L = b.cross(pole).normalized(); d = []
        for k in range(25): u = k/24; q = pole.slerp(vers(deg), t0+(t1-t0)*u); d.append((q + L*courbe*sin(pi*u/2)**2*(1 if deg % 360 < 180 else -1)).normalized())
        ruban(A, nom, [TETE + q*((rayon(q) or dir_cheveux(q))+.012) for q in d], [l*max(.03, sin(pi*(k/24)**fin)) for k in range(25)], 'ChevOmbre', T, d)
    # cheveux tirés, autour de l'élastique
    for k, (a, t0, t1, l) in enumerate(((22, .17, .46, .034), (44, .16, .62, .044), (68, .17, .44, .034), (93, .16, .66, .046), (124, .17, .50, .038), (152, .18, .74, .046), (180, .20, .52, .036))):
        for s in ((1, -1) if a < 180 else (1,)): trait(f'MecheTiree{k}.{"L" if s > 0 else "R"}', a*s, t0, t1 - (.05 if s < 0 else 0), l, .03)
    # mèches de la frange, remontant du bord
    for k, (a, t0, t1, l, c) in enumerate(((11, .965, .76, .034, .03), (42, .975, .66, .044, .05), (66, .98, .74, .038, .04), (-22, .975, .70, .040, .04), (-46, .975, .64, .044, .05), (-68, .98, .74, .038, .04))): trait(f'MecheFrange{k}', a, t0, t1, l, c, .5)
    # l'ombre propre avance en pointes, mèche par mèche
    me = A.objs['Cheveux']; dent = [abs(((i/N*26 + .35*sin(i/N*2*pi*5)) % 1)*2 - 1) for i in range(N)]
    peindre(me, 'biais', lambda i, p: (2. if i < N*34 and radians(86) < abs(bord[i % N][0]) % (2*pi) < radians(101) else 0.) if i >= N*29 else .20*(dent[i % N] - .5)*lisse(5, 14, i//N)*lisse(radians(100), radians(80), abs(bord[i % N][0])))
    # nuque : la masse finit en pointes derrière l'oreille, comme sur le croquis de profil
    for s, c in ((1, 'L'), (-1, 'R')):
        for k, (a, zt, l, z0) in enumerate(((112, -2.34, .44, -.9), (136, -2.28, .46, -1.0), (160, -2.20, .42, -1.0))):
            pts, ray = [], []
            for i in range(25):
                u = i/24; z = z0 + (zt-z0)*u; aa = radians(a - 6*u*u); b = cheveux(aa, max(z, -1.72)); q = .935 - .17*lisse(.45, 1, u); pts.append(TETE + V((b.x*q*s, b.y*q, z)))
                e = max(.015, (1-u**3)**.9); ray.append((l*e, .13*e))
            o = A.anneaux(f'Nuque{k}.{c}', tube(pts, ray, X0=V((cos(radians(a))*s, sin(radians(a)), 0)), n=24), 'Cheveux', T, 0)
            # mêmes normales que la masse : la mèche se fond dedans, seule sa pointe se découpe
            nn = []
            for v in o.data.vertices:
                p = v.co - TETE; aa, z = atan2(p.x, -p.y), min(-.5, max(p.z, -1.45)); nn.append((cheveux(aa+.01, z) - cheveux(aa-.01, z)).cross(cheveux(aa, z+.01) - cheveux(aa, z-.01)).normalized())
            o.data.normals_split_custom_set_from_vertices(nn)

# ---------------------------------------------------------------- visage, dessiné à plat
OX, OZ = .82, -.44                                  # place de l'oeil
def visage(A):
    T = fixe('tete'); arm = A.arm
    def surf(x, z, h):                                         # x en unités le long du visage ; le haut du dessin glisse au-dessus de la frange
        a = angle_arc(x); p = peau_tete(a, z); n = p.normalized()
        # hauteur des cheveux autour du point, adoucie : le trait passe par-dessus la frange sans marche
        k = lisse(-.12, .30, z); lv = 0
        if k: lv = max(0, *((A.rayon(q) or 0) - q.length for q in (peau_tete(angle_arc(x+dx), z+dz) for dx in (-.10, 0, .10) for dz in (0, .10))))
        return TETE + n * (p.length + .012 + k*(lv + .02) + h)
    def dessin(nom, contour, mat, h, pas=.06, formes=None, uv=None, origine=(0, 0), droit=0.):
        # droit : redresse les yeux, que l'arrondi du front écarterait vers le haut
        v, f = patch(contour, pas); W = lambda p: surf(p[0]+origine[0]-droit*p[1], p[1]+origine[1], h)
        o = A.objet(nom, [W(p) for p in v], f, mat, T, uv=[uv(p) for p in v] if uv else [(0, 0)]*len(v))
        me = o.data                                            # faces tournées vers l'extérieur
        if sum((p.normal.dot(p.center - TETE)) for p in me.polygons) < 0: me.flip_normals()
        if formes:
            o.shape_key_add(name='Base')
            for k, fn in formes.items():
                s = o.shape_key_add(name=k)
                for i, p in enumerate(v): s.data[i].co = W(fn(*p))
                pilote(s, 'value', arm, f'["{k}"]')
        return o
    def bez(*seg, n=10):
        out = []
        for a, b, c, d in seg:
            for i in range(n): t = i/n; u = 1-t; out.append(tuple(u**3*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k] for k in (0, 1)))
        return out
    # formes relevées sur les croquis (x > 0 vers la tempe, origine au centre de l'iris)
    CIL_HAUT = [(-.60, .10), (-.47, .34), (-.24, .54), (.04, .62), (.34, .57), (.60, .38)]        # bord supérieur du grand trait
    CIL_BAS = [(.47, .30), (.28, .44), (.02, .485), (-.24, .40), (-.43, .23), (-.60, .10)]          # bord inférieur
    grand_oeil = lambda x, y: (x*1.08, y*1.12 + .02)
    def milieu(x):                                             # ligne médiane du trait de cils
        M = [(-.60, .10), (-.45, .285), (-.24, .47), (.03, .555), (.31, .505), (.53, .34)]
        if x <= M[0][0]: return M[0][1]
        for (a, b), (c, d) in zip(M, M[1:]):
            if x <= c: return b + (d-b)*(x-a)/(c-a)
        return M[-1][1]
    bas = lambda x: -.22 - .12*(1-(x/.6)**2)                   # paupière fermée : arc vers le bas
    joie = lambda x: -.14 + .32*(1-(x/.6)**2)                  # yeux rieurs : arc vers le haut
    for s, c in ((1, 'L'), (-1, 'R')):
        o = (OX*s, OZ); mir = lambda P: [(x*s, y) for x, y in P]
        blanc = [(-.52, .16)] + [(x, milieu(x)) for x in (-.40, -.26, -.10, .04, .20, .32, .45)] + bez(((.50, .32), (.49, .05), (.39, -.26), (.27, -.45)), ((.27, -.45), (.10, -.49), (-.08, -.50), (-.25, -.475)), ((-.25, -.475), (-.36, -.30), (-.46, -.08), (-.52, .16)))
        dessin(f'Oeil.{c}', mir(blanc), 'Oeil', .0, .05, {'yeux_fermes': lambda x, y: (x, bas(x)), 'yeux_joie': lambda x, y: (x, joie(x)), 'yeux_grands': grand_oeil}, uv=lambda p: p, origine=o, droit=.01*s)
        cil = catmull(CIL_HAUT, 20) + bez(((.60, .38), (.585, .24), (.54, .11), (.46, .02)), ((.46, .02), (.455, .12), (.47, .22), (.47, .30)), n=6)[1:] + catmull(CIL_BAS, 20)[:-1]
        def plie(arc):                                         # garde l'épaisseur du trait, change son arc
            return lambda x, y: (x, arc(x) + max(-.035, min(.05, (y - milieu(x*s))*.75)))
        dessin(f'Cils.{c}', mir(cil), 'Encre', .03, .04, {'yeux_fermes': plie(bas), 'yeux_joie': plie(joie), 'yeux_grands': grand_oeil}, origine=o, droit=.01*s)
        dessous = bez(((-.31, -.465), (-.10, -.475), (.10, -.465), (.31, -.415)), ((.31, -.415), (.32, -.45), (.31, -.47), (.29, -.48)), ((.29, -.48), (.10, -.535), (-.10, -.55), (-.30, -.53)), ((-.30, -.53), (-.33, -.51), (-.33, -.48), (-.31, -.465)))
        dessin(f'CilsBas.{c}', mir(dessous), 'Encre', .03, .05, {**{k: (lambda x, y, f=f: (x, f(x)-.01)) for k, f in (('yeux_fermes', bas), ('yeux_joie', joie))}, 'yeux_grands': grand_oeil}, origine=o, droit=.01*s)
        so = bez(((-.50, .04), (-.24, .20), (.22, .20), (.56, -.03)), ((.56, -.03), (.22, .07), (-.20, .07), (-.46, -.08)), ((-.46, -.08), (-.53, -.09), (-.55, -.01), (-.50, .04)))
        dessin(f'Sourcil.{c}', [(x, y-.17*x*s) for x, y in mir(so)], 'Sourcil', .02, .06, {'sourcils_haut': lambda x, y: (x, y+.32), 'sourcils_tristes': lambda x, y: (x, y-.30*(x*s)+.05), 'sourcils_faches': lambda x, y: (x, y+.42*(x*s)-.12)},
               origine=(OX*s + .02*s, OZ+.82))
        dessin(f'Joue.{c}', [(.30*cos(t), .17*sin(t)) for t in (2*pi*i/28 for i in range(28))], 'Joue', -.004, .08, origine=(1.16*s, -1.12))
    # nez : une petite virgule d'ombre ; bouches interchangeables
    nez = dessin('Nez', bez(((-.02, .10), (-.05, .02), (-.13, -.05), (-.12, -.10)), ((-.12, -.10), (-.08, -.15), (.03, -.14), (.09, -.11)), ((.09, -.11), (.0, -.09), (-.05, -.06), (-.02, .10))), 'Nez' if 'Nez' in A.mats else 'PeauOmbre', .006, .05, origine=(0, -1.0))
    def bouche(i, *obj):
        for o in obj:
            for ch in ('hide_render', 'hide_viewport'): pilote(o, ch, arm, '["bouche"]', expr=f'v != {i}')
    oB = (.04, -1.32)
    # le menton fuit : le bas du sourire est peu profond et décalé, sinon il se tasse contre la commissure de trois quarts
    grand = bez(((-.46, .07), (-.20, -.03), (.20, -.01), (.56, .15)), ((.56, .15), (.46, -.12), (.22, -.31), (-.08, -.31)), ((-.08, -.31), (-.26, -.31), (-.39, -.13), (-.46, .07)))
    lang = bez(((-.27, -.20), (-.14, -.115), (.10, -.10), (.27, -.165)), ((.27, -.165), (.17, -.26), (.05, -.298), (-.08, -.298)), ((-.08, -.298), (-.16, -.298), (-.22, -.26), (-.27, -.20)))
    bouche(0, dessin('BoucheSourire', grand, 'Bouche', .006, .06, origine=oB), dessin('Langue', lang, 'Langue', .014, .06, origine=oB))
    pet = bez(((-.34, .05), (-.14, -.10), (.14, -.10), (.36, .07)), ((.36, .07), (.14, -.18), (-.14, -.18), (-.34, .05)))
    bouche(1, dessin('BoucheDouce', pet, 'Encre', .006, .05, origine=(.02, -1.37)))
    neu = bez(((-.18, -.035), (-.06, .005), (.06, .03), (.19, .05)), ((.19, .05), (.20, .02), (.20, .0), (.18, -.01)), ((.18, -.01), (.06, -.03), (-.06, -.06), (-.18, -.035)))
    bouche(2, dessin('BoucheNeutre', neu, 'Encre', .006, .05, origine=(.04, -1.39)))
    bouche(3, dessin('BoucheSurprise', [(.17*cos(t), .23*sin(t)) for t in (2*pi*i/28 for i in range(28))], 'Bouche', .006, .05, origine=(.02, -1.42)))

# ---------------------------------------------------------------- corps
def corps(A):
    X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
    o = A.anneaux('Cou', [anneau(V((0, .10, z)), X, Y, a, b, 24) for z, a, b in ((6.6, .85, .62), (7.2, .82, .60), (7.6, .66, .54), (7.85, .53, .50), (8.15, .50, .48), (8.60, .50, .48))], 'Peau',
              lambda p: {'torse': 1-lisse(7.6, 8.3, p.z), 'tete': lisse(7.6, 8.3, p.z)}, 1)
    at = o.data.attributes.new('biais', 'FLOAT', 'POINT')         # sous le menton : toujours à l'ombre
    for v in o.data.vertices: at.data[v.index].value = -3. if v.co.z > 8.1 else 0.
    # t-shirt : ourlet ondulé, blousant, épaules rondes, encolure ronde plus basse devant
    vague = lambda t: .075*sin(4*t+.5) + .03*sin(7*t)
    def ourlet(z, a, b, k): return [V((a*cos(t), b*sin(t), z + k*vague(t))) for t in (2*pi*i/32 for i in range(32))]
    r = [ourlet(5.05, 1.20, .92, .4), ourlet(4.82, 1.34, 1.00, 1), ourlet(4.74, 1.45, 1.08, 1), ourlet(4.86, 1.55, 1.17, 1), ourlet(5.15, 1.55, 1.17, .7), ourlet(5.6, 1.45, 1.09, .3), ourlet(6.15, 1.36, 1.01, 0), ourlet(6.7, 1.32, .96, 0)]
    def dome(q, enf=0.):
        out = []
        for i in range(32):
            t = 2*pi*i/32; C, S = cos(t), sin(t); f = (1-S)/2                    # f = 1 devant
            col = V((.66*C, .08 + .62*S, 7.88 - .58*max(0, -S)**1.5)); bas = V((1.32*C, .96*S, 6.7)); a = q*pi/2
            ca, sa = max(0, cos(a))**(.50 + .24*abs(S)), sin(a)**.85; p = V((col.x+(bas.x-col.x)*ca, col.y+(bas.y-col.y)*ca, bas.z+(col.z-bas.z)*sa))
            out.append(p if not enf else V((col.x*(1-enf), .08+(col.y-.08)*(1-enf), col.z - enf*.8)))
        return out
    r += [dome(q) for q in (.18, .36, .54, .70, .84, .94, 1.)] + [dome(1, .05), dome(1, .16)]
    A.anneaux('Tshirt', r, 'Tshirt', lambda p: {'bassin': 1-lisse(4.6, 5.9, p.z), 'torse': lisse(4.6, 5.9, p.z)}, 1, False, False)
    # short : bassin et deux jambes bouffantes
    A.anneaux('Short', [anneau(V((0, 0, z)), X, Y, a, b, 28) for z, a, b in ((5.4, 1.05, .8), (5.1, 1.24, .94), (4.7, 1.47, 1.06), (4.25, 1.36, 1.05), (3.80, 1.10, 1.04), (3.40, .80, .99), (3.14, .45, .84), (3.10, .2, .4))], 'Short', fixe('bassin'), 1)
    for s, c in ((1, 'L'), (-1, 'R')):
        m = lambda v: V((v.x*s, v.y, v.z)); O = {'cuisse': f'cuisse.{c}', 'tibia': f'tibia.{c}', 'pied': f'pied.{c}'}
        ond = lambda t: .06*sin(5*t+.8)
        def jr(z, a, b, k=0, x=.76): return [V((x*s + a*cos(t), b*sin(t), z + k*ond(t))) for t in (2*pi*i/28 for i in range(28))]
        A.anneaux(f'JambeShort.{c}', [jr(4.7, .55, .85, x=.72), jr(4.35, .70, 1.02, x=.74), jr(3.95, .80, 1.08), jr(3.55, .88, 1.10), jr(3.22, .87, 1.06, .5), jr(3.02, .76, .92, 1), jr(2.96, .66, .80, 1), jr(3.06, .58, .70, .8), jr(3.35, .55, .66)],
                  'Short', lambda p: (lambda w: {'bassin': 1-w, O['cuisse']: w})(lisse(4.7, 3.9, p.z)), 1)
        pj = lambda p: (lambda w: {O['cuisse']: 1-w, O['tibia']: w})(lisse(3.10, 2.60, p.z))
        A.anneaux(f'Jambe.{c}', [anneau(V((.68*s, 0, z)), X, Y, a, a, 20) for z, a in ((4.0, .5), (3.4, .50), (2.8, .47), (2.2, .42), (1.6, .36))], 'Peau', pj, 1)
        # botte : profil (talon, cou-de-pied) + demi-largeur
        prof = [(.40, 2.55, -.40, 2.55, .40), (.52, 2.64, -.54, 2.64, .53), (.60, 2.72, -.62, 2.72, .61), (.62, 2.60, -.64, 2.60, .63), (.56, 2.1, -.58, 2.1, .57), (.49, 1.55, -.50, 1.55, .50), (.47, 1.12, -.50, 1.22, .48), (.52, .72, -.60, .98, .49), (.56, .36, -.82, .84, .52),
                (.44, .13, -1.05, .74, .55), (.06, .13, -1.32, .66, .57), (-.45, .13, -1.60, .54, .56), (-1.0, .13, -1.82, .38, .47), (-1.45, .15, -1.90, .26, .28)]
        ry = radians(9)*s; rot = Matrix.Rotation(ry, 3, 'Z'); rs = []
        for y0, z0, y1, z1, l in prof:
            a, b = V((0, y0, z0)), V((0, y1, z1)); D = (b-a)/2; rg = anneau((a+b)/2, X, D.normalized(), l, D.length, 24, 2.25)
            rs.append([rot @ p + V((.68*s, 0, 0)) for p in rg])
        pb = lambda p: (lambda w: {O['tibia']: 1-w, O['pied']: w})(lisse(1.25, .55, p.z + .25*min(0, p.y+.4)))
        o = A.anneaux(f'Botte.{c}', rs, 'Bottes', pb, 1)
        peindre(o, 'etire', lambda i, p: lisse(.9, 1.3, p.z)); peindre(o, 'mat', lambda i, p: .016*max(lisse(1.55, 1.95, p.z), lisse(1.15, .80, p.z)*lisse(.45, .65, p.z)))
        # semelle débordante, talon marqué et creux sous la voûte
        def sem(z, g=0., bas=False):
            out = []
            for i in range(40):
                t = 2*pi*i/40; y = -.63 - (1.25+g)*cos(t); lar = catmull([(.53,), (.60,), (.61,), (.49,), (.50,), (.50,)], 60)[round(30 - 30*cos(t))][0] + g
                h = z + .07*lisse(-1.25, -1.9, y) + (.11*lisse(-.62, -.40, y)*lisse(.14, .06, y) if bas else 0); out.append(rot @ V((math.copysign(abs(sin(t))**.72, sin(t))*lar, y, h)) + V((.68*s, 0, 0)))
            return out
        A.anneaux(f'Semelle.{c}', [sem(.0, -.05, True), sem(.02, 0, True), sem(.10, .02), sem(.19, .02), sem(.23, -.01), sem(.22, -.10)], 'Semelle', fixe(O['pied']), 1)
        cS = V((.68*s, -.01, 0)); A.anneaux(f'Sangle.{c}', [anneau(cS+Z*z, X, Y, a, a+.01, 28) for z, a in ((2.08, .54), (2.06, .63), (2.12, .685), (2.30, .70), (2.48, .715), (2.54, .67), (2.52, .56))], 'Sangle', fixe(O['tibia']), 1)
        # boucle : cadre carré bien lisible
        d = V((sin(radians(14))*s, -cos(radians(14)), 0)); L = Z.cross(d); cb = cS + Z*2.30 + d*.70; prs = [(1., -.06), (1.06, .02), (1., .10), (.80, .12), (.60, .10), (.55, .02), (.60, -.06)]; vs, fs = [], []; n = 28
        for r_, h_ in prs:
            vs += anneau(cb + d*h_, L, Z, .37*r_, .35*r_, n, 5.)
        for k in range(len(prs)):
            for i in range(n): j = (i+1) % n; q = (k+1) % len(prs); fs.append((k*n+i, k*n+j, q*n+j, q*n+i))
        A.objet(f'Boucle.{c}', vs, fs, 'Boucle', fixe(O['tibia']), 1)
        # ardillon et trous de la sangle
        A.anneaux(f'Ardillon.{c}', tube([cb + L*x*s + d*h for x, h in ((-.30, .08), (-.12, .11), (.10, .10), (.27, .09))], [.055, .06, .055, .045], X0=Z, n=12), 'Boucle', fixe(O['tibia']), 1)
        def sg(deg, z, e=0.): a = radians(deg); n = V((sin(a)*s, -cos(a), 0)); return cS + Z*z + n*(.70+e), n
        for k, a_ in enumerate((47, 62, 77)):
            q, n = sg(a_, 2.30, .012); T_ = Z.cross(n); A.objet(f'Trou{k}.{c}', [q + n*.012] + [q + T_*(.045*cos(t)) + Z*(.055*sin(t)) for t in (2*pi*i/14 for i in range(14))], [(0, 1+i, 1+(i+1) % 14) for i in range(14)], 'SangleOmbre', fixe(O['tibia']))
        bras(A, s, c)
    marques(A); coutures_bottes(A)

def coutures_bottes(A):
    """Plis de cheville, bout rapporté et contrefort du talon : traits effilés posés sur le cuir."""
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for s, c in ((1, 'L'), (-1, 'R')):
        T = BVHTree.FromObject(A.objs[f'Botte.{c}'], dg); rot = Matrix.Rotation(radians(9)*s, 3, 'Z'); O = V((.68*s, 0, 0))
        w = lambda p: (lambda k: {f'tibia.{c}': 1-k, f'pied.{c}': k})(lisse(1.25, .55, p.z + .25*min(0, p.y+.4)))
        def trait(nom, rayons, l, plein=False):                # rayons : (origine, direction) dans le repère de la botte, x > 0 vers l'extérieur
            P, Nn = [], []
            for o, d in rayons:
                o, d = (rot @ V((v[0]*s, v[1], v[2])) for v in (o, d)); h = T.ray_cast(o + O, d.normalized())
                if h[0]: n = h[1] if h[1].dot(d) < 0 else -h[1]; P.append(h[0] + n*.014); Nn.append(n)
            m = len(P)-1
            for _ in range(2): Nn = [(Nn[max(0, i-1)]+Nn[i]+Nn[min(m, i+1)]).normalized() for i in range(m+1)]
            ruban(A, f'{nom}.{c}', P, [l*(min(1, .25+4*sin(pi*i/m)) if plein else max(.03, sin(pi*i/m))) for i in range(m+1)], 'BotteOmbre', w, Nn)
        def tour(z0, z1, a0, a1, creux=0.):                    # autour de la cheville ; angle 0 = devant, 90 = extérieur
            out = []
            for i in range(25): u = i/24; a = radians(a0+(a1-a0)*u); D = V((sin(a), -cos(a), 0)); z = z0+(z1-z0)*u - creux*sin(pi*u); out.append((V((0, -.05, z)) + D*3, -D))
            return out
        trait('PliCheville0', tour(1.36, 1.22, -52, 34, .06), .042); trait('PliCheville1', tour(1.08, 1.17, 6, 88, .07), .038); trait('PliCheville2', tour(1.02, .98, 128, 196, -.05), .040); trait('PliCheville3', tour(1.13, 1.04, -96, -38, .05), .032)
        trait('BoutRapporte', [((x, -1.18 - .24*(1-(x/.62)**2), 3), (0, 0, -1)) for x in (-.555+1.11*i/24 for i in range(25))], .034, True)
        trait('Contrefort', tour(.42, .42, 98, 262, -.36), .034, True)

def marques(A):
    """Couture, poche et fronces du short : projetées sur le tissu."""
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    B = [BVHTree.FromObject(A.objs[n], dg) for n in ('Short', 'JambeShort.L', 'JambeShort.R')]
    def proj(x, z, d=V((0, 1, 0))):
        h = [t.ray_cast(V((x, 0, z)) - d*5, d) for t in B]; h = min((q for q in h if q[0]), key=lambda q: q[3]); n = h[1] if h[1].dot(d) < 0 else -h[1]; return h[0] + n*.02, n
    def trait(nom, P, l, os, d=V((0, 1, 0))):
        q = [proj(x, z, d) for x, z in catmull(P, 16)]; n = [b for a, b in q]
        for _ in range(3): n = [(n[max(0, i-1)]+n[i]+n[min(16, i+1)]).normalized() for i in range(17)]
        ruban(A, nom, [a for a, b in q], [l*max(.03, sin(pi*(i/16)**.8)) for i in range(17)], 'ShortOmbre', fixe(os), n)
    trait('Couture', [(.0, 4.62), (.012, 4.0), (0, 3.16)], .035, 'bassin')
    for s, c in ((1, 'L'), (-1, 'R')):
        trait(f'Poche.{c}', [(.82*s, 4.62), (.96*s, 4.36), (1.24*s, 4.20)], .055, 'bassin')
        trait(f'Fronce.{c}', [(.70*s, 3.62), (.73*s, 3.36), (.70*s, 3.10)], .055, f'cuisse.{c}')
    # pli de l'aisselle, comme sur le croquis : suit la limite entre la manche au repos et le corps
    pose(A.arm, 'droite'); dg = bpy.context.evaluated_depsgraph_get(); T = BVHTree.FromObject(A.objs['Tshirt'], dg)
    for s, c in ((1, 'L'), (-1, 'R')):
        G = BVHTree.FromObject(A.objs[f'Manche.{c}'], dg)
        for cote, d in (('Devant', V((0, 1, 0))), ('Dos', V((0, -1, 0)))):
            pts, nor = [], []
            for i in range(17):
                z = 7.30 - 1.12*i/16
                for k in range(60):                              # de l'extérieur vers le centre
                    x = (1.5 - .015*k)*s; o = V((x, 0, z)) - d*5; t, g = T.ray_cast(o, d), G.ray_cast(o, d)
                    if t[0] and (not g[0] or t[3] < g[3] - .02): break
                n = t[1] if t[1].dot(d) < 0 else -t[1]; pts.append(t[0]); nor.append(n)
            for _ in range(4): pts = [pts[0]] + [(pts[i-1]+pts[i]*2+pts[i+1])/4 for i in range(1, 16)] + [pts[16]]; nor = [nor[0]] + [(nor[i-1]+nor[i]+nor[i+1]).normalized() for i in range(1, 16)] + [nor[16]]
            ruban(A, f'PliManche{cote}.{c}', [p + n*.03 - V((.03*s, 0, 0)) for p, n in zip(pts, nor)], [.068*max(.03, (i/16)**.8) for i in range(17)], 'TshirtOmbre', fixe('torse'), nor)
    repos(A.arm)

def bras(A, s, c):
    m = lambda v: V((v.x*s, v.y, v.z)); E, D = m(EP), m(DB); P = lambda t: E + D*t; F = V((0, 1, 0)); b, a, h = f'bras.{c}', f'avant_bras.{c}', f'main.{c}'
    def pd(t):
        if t < UP+.6: w = lisse(UP-.38, UP+.38, t); return {b: 1-w, a: w}
        w = lisse(UP+AV-.18, UP+AV+.18, t); return {a: 1-w, h: w}
    S = D.cross(F).normalized()                                 # épaisseur de la main ; F = largeur
    rb = [(.10, .36), (.5, .37), (.9, .37), (1.2, .37), (1.4, .37), (1.55, .37), (1.7, .37), (1.9, .365), (2.2, .34), (2.6, .30), (3.0, .265)]
    rs = [anneau(P(t), F, S, r, r, 20) for t, r in rb]; ts = [t for t, _ in rb]
    for t, lw, ep in ((3.08, .26, .24), (3.25, .33, .24), (3.45, .385, .23), (3.68, .385, .21), (3.90, .33, .185), (4.06, .22, .14), (4.13, .09, .07)): rs.append(anneau(P(t), F, S, lw, ep, 20, 2.2)); ts.append(t)
    A.anneaux(f'Bras.{c}', rs, 'Peau', [pd(t) for t in ts], 1)
    pou = catmull([(3.15, -.12, .15), (3.32, -.36, .155), (3.50, -.54, .14), (3.64, -.62, .10), (3.69, -.645, .03)], 8)
    A.anneaux(f'Pouce.{c}', tube([P(t) + F*y for t, y, r in pou], [r for *_, r in pou], X0=S, n=16), 'Peau', fixe(h), 1)
    # manche courte, évasée, avec épaisseur
    mr = [(-.50, .18), (-.42, .31), (-.20, .44), (.12, .55), (.45, .62), (.80, .665), (1.10, .685), (1.24, .695), (1.27, .665), (1.20, .62), (.9, .58)]
    o = A.anneaux(f'Manche.{c}', [anneau(P(t), F, S, r*1.02, r*.98, 24) for t, r in mr], 'Tshirt', fixe(b), 1, True, False)
    at = o.data.attributes.new('biais', 'FLOAT', 'POINT')         # l'intérieur de la manche ne fait pas de tache
    for i in range(8*24, 11*24): at.data[i].value = 3.

# ---------------------------------------------------------------- poses
def tourner(arm, os, axe, deg):
    """Tourne un os autour d'un axe du monde (repère du personnage), en gardant sa base en place."""
    bpy.context.view_layer.update(); b = arm.pose.bones[os]; M = b.matrix.copy(); p = M.translation.copy()
    b.matrix = Matrix.Translation(p) @ Matrix.Rotation(radians(deg), 4, V(axe)) @ Matrix.Translation(-p) @ M; bpy.context.view_layer.update()
def viser(arm, os, d):
    """Oriente un os vers la direction d."""
    bpy.context.view_layer.update(); b = arm.pose.bones[os]; M = b.matrix.copy(); p = M.translation.copy(); y = (M.to_3x3() @ V((0, 1, 0))).normalized()
    b.matrix = Matrix.Translation(p) @ y.rotation_difference(V(d).normalized()).to_matrix().to_4x4() @ Matrix.Translation(-p) @ M; bpy.context.view_layer.update()
def pouce_vers(arm, c, d):
    """Tourne la main autour de son axe pour que le pouce pointe vers d."""
    b = arm.pose.bones[f'main.{c}']; bpy.context.view_layer.update(); R = b.matrix.to_3x3(); ax = (R @ V((0, 1, 0))).normalized()
    th = R @ b.bone.matrix_local.to_3x3().inverted() @ V((0, -1, 0)); th = (th - ax*th.dot(ax)).normalized(); d = V(d); d = (d - ax*d.dot(ax)).normalized()
    tourner(arm, b.name, ax, math.degrees(atan2(ax.dot(th.cross(d)), th.dot(d))))
def repos(arm):
    for b in arm.pose.bones: b.matrix_basis.identity()
    for k in ('regard_x', 'regard_y', 'yeux_fermes', 'yeux_joie', 'yeux_grands', 'sourcils_haut', 'sourcils_tristes', 'sourcils_faches'): arm[k] = 0.
    arm['bouche'] = 0; arm.update_tag(); bpy.context.view_layer.update()
def pose(arm, nom):
    repos(arm)
    for s, c in ((1, 'L'), (-1, 'R')):
        viser(arm, f'bras.{c}', (.24*s, .04, -1)); viser(arm, f'avant_bras.{c}', (.12*s, -.22, -1)); viser(arm, f'main.{c}', (.02*s, -.18, -1))
    if nom == 'coucou':                                           # croquis en pied, au crayon
        viser(arm, 'bras.L', (.62, -.16, -.76)); viser(arm, 'avant_bras.L', (.50, -.25, .85)); viser(arm, 'main.L', (.36, -.05, 1)); pouce_vers(arm, 'L', (-1, -.35, .2))
        tourner(arm, 'tete', (0, 1, 0), 4); tourner(arm, 'tete', (0, 0, 1), -6)
        tourner(arm, 'queue1', (0, 0, 1), -20); tourner(arm, 'queue2', (0, 0, 1), -8); tourner(arm, 'queue3', (0, 1, 0), -14)
    elif nom == 'geste':                                          # croquis encré : elle tend le bras
        arm['bouche'] = 2; arm['regard_x'] = -.4; arm['sourcils_tristes'] = .25
        viser(arm, 'bras.L', (.10, -.92, -.36)); viser(arm, 'avant_bras.L', (-.05, -1, -.34)); viser(arm, 'main.L', (0, -.15, -1)); pouce_vers(arm, 'L', (-1, .2, 0))
        tourner(arm, 'cuisse.L', (1, 0, 0), -20); tourner(arm, 'tibia.L', (1, 0, 0), 4); tourner(arm, 'pied.L', (1, 0, 0), 16)
        tourner(arm, 'cuisse.R', (1, 0, 0), -8); tourner(arm, 'tibia.R', (1, 0, 0), 46); tourner(arm, 'pied.R', (1, 0, 0), -4)
        tourner(arm, 'torse', (1, 0, 0), 5); tourner(arm, 'tete', (1, 0, 0), -3); tourner(arm, 'tete', (0, 0, 1), 24)
    arm.update_tag(); bpy.context.view_layer.update()

def animer_coucou(sc, arm):
    """Boucle de 64 images : elle se tasse (anticipation), s'étire, salue, puis revient."""
    P = ('regard_x', 'regard_y', 'yeux_fermes', 'yeux_joie', 'yeux_grands', 'sourcils_haut'); prec = {}
    def cle(f, base, etire=1., queue=0., tete=0., main=0., fn=None, bouche=0, **k):
        pose(arm, base); arm['bouche'] = bouche
        for n in P: arm[n] = float(k.get(n, 0))
        if main:
            for o, q in (('avant_bras.L', .6), ('main.L', .8)): tourner(arm, o, (0, 1, 0), main*q)
        if tete: tourner(arm, 'tete', (0, 1, 0), tete)
        for i, q in enumerate((.6, .8, 1., 1.2)): tourner(arm, f'queue{i+1}', (0, 1, 0), queue*q)
        if fn: fn()
        arm.pose.bones['racine'].scale = (1/sqrt(etire), 1/sqrt(etire), etire)      # tassé / étiré, volume constant
        for b in arm.pose.bones:
            q = b.rotation_quaternion.copy()
            if b.name in prec and q.dot(prec[b.name]) < 0: q.negate(); b.rotation_quaternion = q
            prec[b.name] = q; b.keyframe_insert('rotation_quaternion', frame=f); b.keyframe_insert('location', frame=f)
        arm.pose.bones['racine'].keyframe_insert('scale', frame=f)
        for n in P + ('bouche',): arm.keyframe_insert(f'["{n}"]', frame=f)
    def recul(): tourner(arm, 'bras.L', (1, 0, 0), 22); tourner(arm, 'avant_bras.L', (1, 0, 0), -35); tourner(arm, 'torse', (1, 0, 0), 5); tourner(arm, 'tete', (1, 0, 0), 5)
    cle(1, 'droite', regard_x=-.9, bouche=1); cle(6, 'droite', regard_x=-.9, bouche=1)
    cle(9, 'droite', .985, yeux_fermes=1, bouche=1)
    cle(14, 'droite', .92, fn=recul, sourcils_haut=0, bouche=1)
    cle(19, 'coucou', 1.06, queue=10, tete=3, main=-10, sourcils_haut=1, bouche=0); cle(22, 'coucou', .98, queue=-8, main=16, sourcils_haut=.6)
    cle(27, 'coucou', 1.015, queue=7, tete=5, main=-18, yeux_joie=1, sourcils_haut=.5); cle(32, 'coucou', .985, queue=-8, tete=-2, main=18, yeux_joie=1, sourcils_haut=.5)
    cle(37, 'coucou', 1.015, queue=7, tete=5, main=-18, yeux_joie=1, sourcils_haut=.5); cle(42, 'coucou', .985, queue=-6, tete=0, main=12, sourcils_haut=.3)
    cle(46, 'coucou', 1.02, queue=2, main=-4); cle(52, 'droite', .955, queue=6, bouche=1); cle(56, 'droite', 1.015, queue=-4, bouche=1); cle(60, 'droite', 1., regard_x=-.5, bouche=1); cle(65, 'droite', regard_x=-.9, bouche=1)
    arm.animation_data.action.name = 'Coucou'; sc.frame_start, sc.frame_end, sc.render.fps = 1, 64, 24; sc.frame_set(20)

if __name__ == '__main__':
    sc, arm, A = construire(); animer_coucou(sc, arm)
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
