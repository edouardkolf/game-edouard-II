"""Calcule toutes les images de Marion et les range en planches WebP + un index JSON.
Usage : python3 rendu.py <binaire marion> <dossier de sortie> [dossier de travail]"""
import subprocess, sys, os, json, numpy as np
from PIL import Image
import visage
BIN, OUT = sys.argv[1], sys.argv[2]; TMP = sys.argv[3] if len(sys.argv) > 3 else '/tmp/marion'
os.makedirs(TMP, exist_ok=True); os.makedirs(OUT, exist_ok=True)
for i, (o, b) in enumerate([('ouvert','sourire'), ('mi','sourire'), ('ferme','sourire'), ('ouvert','rire')]):
    visage.peindre(o, b).tofile(f'{TMP}/visage{i}.raw')
SS, INC, L, H = 3, 12, 11.5, 16.5          # suréchantillonnage, plongée caméra, cadre en unités

def image(px, az, pose, phase, vis):
    w, h = int(L*px)*SS, int(H*px)*SS
    subprocess.run([BIN, f'{TMP}/o.rgba', str(w), str(h), str(px*SS), str(az), pose, str(phase), TMP, str(vis), str(INC)], check=True)
    a = np.fromfile(f'{TMP}/o.rgba', np.uint8).reshape(h//SS, SS, w//SS, SS, 4).mean((1, 3))
    al = a[..., 3:]; a[..., :3] = np.where(al > 0, a[..., :3]*255/np.maximum(al, 1), 0)
    return a.clip(0, 255).round().astype(np.uint8)

def planche(nom, px, vues, cols):
    ims = [image(px, *v) for v in vues]
    m = np.max([i[..., 3] for i in ims], 0) > 3; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    x0, x1, y0, y1 = xs[0]-1, xs[-1]+2, ys[0]-1, ys[-1]+2; w, h = int(x1-x0), int(y1-y0); n = len(ims)
    S = np.zeros((h*((n+cols-1)//cols), w*cols, 4), np.uint8)
    for k, im in enumerate(ims): S[k//cols*h:(k//cols+1)*h, k%cols*w:(k%cols+1)*w] = im[y0:y1, x0:x1]
    Image.fromarray(S).save(f'{OUT}/{nom}.webp', quality=86, method=5, alpha_quality=92)
    # point d'ancrage : le sol sous Marion, projeté à l'écran
    sol = H*px/2 + 7.10*np.cos(np.radians(INC))*px
    print(nom, w, h, n, flush=True)
    return dict(f=f'{nom}.webp', w=w, h=h, n=n, c=cols, ax=round(float(L*px/2-x0), 1), ay=round(float(sol-y0), 1), px=px)

if __name__ == '__main__':
    seul = sys.argv[4:]                      # ex. "tour coucou" : ne recalcule que ces planches
    P = {}
    for d in range(8):
        P[f'marche{d}'] = (32, [(d*45, 'marche', k/16, 0) for k in range(16)], 8)
        P[f'repos{d}'] = (32, [(d*45, 'repos', k/4, 0) for k in range(4)] + [(d*45, 'repos', 0, 1), (d*45, 'repos', 0, 2)], 6)
    P['coucou'] = (32, [(0, 'coucou', k/10, 3) for k in range(10)], 5)
    P['tour'] = (44, [(k*10, 'coucou', .1, 3) for k in range(36)], 9)
    f = f'{OUT}/marion.json'; idx = json.load(open(f)) if seul else {}
    for nom, v in P.items():
        if not seul or nom in seul: idx[nom] = planche(nom, *v)
    json.dump(idx, open(f, 'w'), indent=1)
