#!/usr/bin/env python3
"""PatiKozmos teslim görselleri.

Kaynak: design-kit/assets/*.png (özgün dosyalar değiştirilmez).
Çıktı:  public/images/<ad>-<genişlik>.{avif,webp} + saydam olanlar için tek .png, opaklar için .jpg yedeği.
Saydamlık korunur; yalnızca tamamen saydam kenar boşlukları (manifest'teki görünür alan + pay) kırpılır.

Kullanım:  python3 scripts/build-images.py
Gerekli:  Pillow (AVIF desteğiyle)
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'design-kit', 'assets')
OUT = os.path.join(ROOT, 'public', 'images')
MANIFEST = json.load(open(os.path.join(ROOT, 'design-kit', 'asset-manifest.json'), encoding='utf-8'))
BOUNDS = {a['key']: a.get('visibleBoundsAlpha16') for a in MANIFEST['assets']}

# ad: (genişlikler, kenar payı px — None ise kırpma yok)
JOBS = {
    'hero-pets-together': ([640, 960, 1280, 1536], 14),
    'ribbon-mint-back': ([900, 1400, 2172], 8),
    'ribbon-ivory-front': ([900, 1400, 2172], 10),
    'ribbon-footer': ([900, 1400, 2172], 10),
    'product-bowl': ([240, 480, 900], 26),
    'product-feather-wand': ([240, 480, 900], 26),
    'product-collar': ([240, 480, 900], 26),
    'product-bed': ([240, 480, 900], 26),
    'scene-bowl': ([480, 800, 1200, 1448], None),
    'scene-feather-wand': ([480, 800, 1200, 1448], None),
    'scene-bed': ([480, 800, 1200, 1448], None),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for name, (widths, pad) in JOBS.items():
        im = Image.open(os.path.join(SRC, name + '.png'))
        alpha = im.mode == 'RGBA'
        b = BOUNDS.get(name)
        if alpha and pad is not None and b:
            x0, y0, x1, y1 = b
            im = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
        widths = sorted({min(w, im.width) for w in widths})
        for w in widths:
            h = round(im.height * w / im.width)
            r = im.resize((w, h), Image.LANCZOS) if w != im.width else im
            r.save(os.path.join(OUT, f'{name}-{w}.webp'), 'WEBP', quality=84, method=6)
            r.save(os.path.join(OUT, f'{name}-{w}.avif'), 'AVIF', quality=62, speed=4)
        fb = widths[len(widths) // 2]
        fh = round(im.height * fb / im.width)
        r = im.resize((fb, fh), Image.LANCZOS) if fb != im.width else im
        if alpha:
            r.save(os.path.join(OUT, f'{name}-{fb}.png'), 'PNG', optimize=True)
        else:
            r.convert('RGB').save(os.path.join(OUT, f'{name}-{fb}.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
        meta[name] = {'width': im.width, 'height': im.height, 'widths': widths, 'fallback': fb, 'alpha': alpha}
        print(name, im.size, widths)
    print(json.dumps(meta, ensure_ascii=False))


if __name__ == '__main__':
    main()
