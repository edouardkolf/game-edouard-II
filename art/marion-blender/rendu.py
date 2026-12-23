"""Rendus de Marion : python3 rendu.py dossier [photo_du_croquis]   -> planches, coucou animé et marion.blend"""
import bpy, sys, os, time
from math import radians, sin, cos
from mathutils import Vector as V
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
import marion
def camera(sc, az=0, cible=(0, 0, 6.9), haut=15.4, incl=6):
    """Marion ne tourne pas : la caméra et le soleil tournent ensemble. az > 0 : on voit son côté gauche."""
    cam = sc.camera
    if not cam: cam = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera')); sc.collection.objects.link(cam); sc.camera = cam
    a, i = radians(az), radians(incl); d = V((sin(a)*cos(i), -cos(a)*cos(i), sin(i))); cam.data.type = 'ORTHO'; cam.data.clip_end = 200
    r = sc.render; cam.data.sensor_fit = 'VERTICAL'; cam.data.ortho_scale = haut; cam.location = V(cible) + d*40; cam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    L = V((-.50, -.62, .62)); bpy.data.objects['Soleil'].rotation_euler = V((L.x*cos(a)-L.y*sin(a), L.x*sin(a)+L.y*cos(a), L.z)).to_track_quat('Z', 'Y').to_euler()
def reglages(sc, l, h, ech=24, fond=None):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = ech; c.use_denoising = False; c.max_bounces = 0; c.transparent_max_bounces = 8; c.use_adaptive_sampling = False; c.pixel_filter_type = 'BLACKMAN_HARRIS'
    r.resolution_x, r.resolution_y = l, h; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True
def tirer(sc, f): sc.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); print(f, round(time.time()-t, 1), 's', flush=True)

# ---------------------------------------------------------------- contour brun très fin, pour comparaison
def identites(sc, f, x=3):
    """Rend chaque pièce dans une couleur unique, sans anticrénelage : les frontières donnent le trait."""
    vl = bpy.context.view_layer; r = sc.render; avant, caches = {}, []; l, h, e = r.resolution_x, r.resolution_y, sc.cycles.samples; k = 0; ids = {}
    for o in sc.objects:
        if o.type != 'MESH': continue
        if o.data.uv_layers or o.name.startswith(('OmbreFrange', 'CreuxOreille')):
            o.visible_camera = False; caches.append(o); continue
        nom = {'Pouce': 'Bras', 'JambeShort': 'Short'}.get(o.name.split('.')[0]); nom = o.name if nom is None else nom + (o.name[-2:] if nom == 'Bras' else '')
        if nom not in ids:
            k += 1; m = bpy.data.materials.new('id'); nt = m.node_tree; nt.nodes.clear(); e_ = nt.nodes.new('ShaderNodeEmission'); s_ = nt.nodes.new('ShaderNodeOutputMaterial')
            e_.inputs[0].default_value = ((k % 3)/2, (k//3 % 3)/2, .2 + (k//9)*.2, 1); nt.links.new(e_.outputs[0], s_.inputs[0]); ids[nom] = m
        avant[o] = o.data.materials[0]; o.data.materials[0] = ids[nom]
    r.resolution_x, r.resolution_y, sc.cycles.samples = l*x, h*x, 1; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = .01
    tirer(sc, f)
    for o, m in avant.items(): o.data.materials[0] = m
    for o in caches: o.visible_camera = True
    for m in ids.values(): bpy.data.materials.remove(m)
    r.resolution_x, r.resolution_y, sc.cycles.samples = l, h, e; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.5
def avec_contour(sc, im, epais=2, coul=(0x6B, 0x3A, 0x24), tmp='/tmp/ids.png'):
    x = 3; identites(sc, tmp, x); i = Image.open(tmp).convert('RGBA'); i.putalpha(i.getchannel('A').point(lambda v: 255*(v > 127)))
    n = (epais*x)//2*2+1; d = ImageChops.difference(i.filter(ImageFilter.MaxFilter(3)), i.filter(ImageFilter.MinFilter(3)))
    m = Image.new('L', i.size)
    for c in d.split(): m = ImageChops.lighter(m, c.point(lambda v: 255*(v > 24)))
    if n > 3: m = m.filter(ImageFilter.MaxFilter(n-2))
    m = m.resize(im.size, Image.LANCZOS); out = im.copy(); t = Image.new('RGBA', im.size, coul+(255,)); t.putalpha(m); out.alpha_composite(t); return out

# ---------------------------------------------------------------- planches
FOND, TXT = (191, 227, 218, 255), (74, 52, 48)
VARIANTES = {'Jaune et turquoise': {}, 'Vert et sable': {'Tshirt': ('5DB84B', '3A8F5C'), 'Short': ('EBCB8E', 'CF9F78')}, 'Corail et marine': {'Tshirt': ('FF7F66', 'DB5668'), 'Short': ('3F5FA8', '34438A'), 'Bottes': ('FFC23D', 'E8923A'), 'Elastique': ('FFC23D', 'E8923A')}}
def teinter(v):
    for k, c in {**marion.PALETTE, **v}.items():
        for m in (k, 'Visage') if k == 'Peau' else (k,):
            n = bpy.data.materials[m].node_tree.nodes['Cel']; n.inputs['Couleur'].default_value = marion.lin(c[0]); n.inputs['Ombre'].default_value = marion.lin(c[1])
    for n in bpy.data.materials['Short ombre'].node_tree.nodes:
        if n.type == 'EMISSION': n.inputs[0].default_value = marion.lin({**marion.PALETTE, **v}['Short'][1])
def police(t, gras=True):
    for f in ('/usr/share/fonts/opentype/inter/Inter-%s.otf' % ('SemiBold' if gras else 'Regular'), '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, t)
    return ImageFont.load_default(t)
def planche(l, h): return Image.new('RGBA', (l, h), FOND)
def titre(im, x, y, t, taille=34): ImageDraw.Draw(im).text((x, y), t, font=police(taille), fill=TXT, anchor='mm')

def tout(d, croquis=None):
    d = os.path.abspath(d); os.makedirs(d, exist_ok=True); sc, arm, A = marion.construire(); tmp = '/tmp/vue.png'
    def vue(l, h, az, ech=20, **k):
        reglages(sc, l, h, ech); camera(sc, az, **k); tirer(sc, tmp); return Image.open(tmp).convert('RGBA')
    def sauver(im, n): im.convert('RGB').save(f'{d}/{n}.png')
    P = lambda n, **k: (marion.pose(arm, n), [arm.__setitem__(a, b) for a, b in k.items()], arm.update_tag(), bpy.context.view_layer.update())
    # 1. sans / avec contour, en grand et à la taille du téléphone
    P('coucou'); im = planche(2000, 1900); g = vue(1000, 1360, 14, cible=(.35, 0, 7)); c = avec_contour(sc, g, 2)
    for x, a, t in ((0, g, 'Sans contour'), (1000, c, 'Contour brun très fin')): titre(im, x+500, 60, t, 42); im.alpha_composite(a, (x, 90))
    p = vue(300, 400, 14, 32, cible=(.35, 0, 7)); pc = avec_contour(sc, p, 1)
    for x, a in ((350, p), (1350, pc)): im.alpha_composite(a, (x, 1470))
    titre(im, 1000, 1670, 'Taille téléphone', 30); sauver(im, '1-contour-comparaison'); g = None
    # 2. face au croquis
    if croquis:
        im = planche(2400, 1300)
        for x, boite, pz, az, ci in ((0, (240, 100, 840, 1500), 'coucou', 14, (.35, 0, 7)), (1200, (820, 100, 1380, 1500), 'geste', 54, (0, 0, 7))):
            r = Image.open(croquis).convert('RGB').rotate(90, expand=True); s = r.width/1506; r = r.crop([int(v*s) for v in boite]); r = r.resize((int(r.width*1300/r.height), 1300), Image.LANCZOS); im.paste(r, (x, 0))
            P(pz); im.alpha_composite(vue(1200-r.width, 1300, az, haut=14.9, cible=ci), (x+r.width, 0))
        sauver(im, '2-face-au-croquis')
    # 3. tour complet
    P('droite'); im = planche(3000, 1000)
    for i, az in enumerate((0, 40, 90, 140, 180)): im.alpha_composite(vue(600, 1000, az, cible=(0, {90: 1.2}.get(az, .7), 6.9), haut=15.2 if az != 90 else 15.2), (i*600, 0))
    sauver(im, '3-tour')
    # 4. mimiques et regard
    im = planche(2400, 1420); E = [('Contente', dict(bouche=0)), ('Rit', dict(bouche=0, yeux_joie=1., sourcils_haut=.6)), ('Surprise', dict(bouche=3, sourcils_haut=1., yeux_grands=1.)), ('Inquiète', dict(bouche=2, sourcils_tristes=1.)),
        ('Décidée', dict(bouche=2, sourcils_faches=1.)), ('Regarde à gauche', dict(bouche=1, regard_x=-1.)), ('Regarde à droite', dict(bouche=1, regard_x=1.)), ('Regarde en bas', dict(bouche=1, regard_y=-1.))]
    for i, (t, k) in enumerate(E):
        P('droite', **k); im.alpha_composite(vue(600, 640, 14, haut=7.2, cible=(.25, .3, 10.75)), (i % 4*600, i//4*710)); titre(im, i % 4*600+300, i//4*710+672, t, 32)
    sauver(im, '4-mimiques-regard')
    # 5. variantes de couleurs
    P('coucou'); im = planche(2100, 1080)
    for i, (t, v) in enumerate(VARIANTES.items()): teinter(v); im.alpha_composite(vue(700, 1000, 14, cible=(.35, 0, 7)), (i*700, 0)); titre(im, i*700+350, 1040, t, 32)
    teinter({}); sauver(im, '5-couleurs')
    # 6. coucou animé + fichier Blender
    marion.animer_coucou(sc, arm); os.makedirs('/tmp/coucou', exist_ok=True)
    for f in range(1, 65):
        sc.frame_set(f); fd = planche(720, 1000); fd.alpha_composite(vue(720, 1000, 14, 8, cible=(.45, 0, 7.2), haut=15.8)); fd.convert('RGB').save(f'/tmp/coucou/{f:03}.png')
    os.system(f'ffmpeg -y -loglevel error -stream_loop 2 -framerate 24 -i /tmp/coucou/%03d.png -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart {d}/6-coucou.mp4')
    sc.frame_set(20); reglages(sc, 1080, 1500, 24); camera(sc, 14, cible=(.35, 0, 7)); sc.render.engine = 'BLENDER_EEVEE'; sc.render.filepath = '//marion-'
    w = sc.world or bpy.data.worlds.new('Fond'); sc.world = w; w.color = marion.lin('BFE3DA')[:3]
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{d}/marion.blend'), compress=True)

if __name__ == '__main__': tout(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
