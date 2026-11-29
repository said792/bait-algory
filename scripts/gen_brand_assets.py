#!/usr/bin/env python3
# gen_brand_assets.py — توليد كل أصول العلامة "الامين لصناعة النجف" من التصميم المعتمد
# المصدر: الأيقونة التكيفية الجديدة (الامين) — تُنتج:
#   1) لوجو الهيدر والموقع (public/logo.png) — دائري بخلفية كحلية
#   2) أيقونات التشغيل المسطحة ic_launcher.png بكل الكثافات
#   3) أيقونات الدائرة ic_launcher_round.png بكل الكثافات
#   4) الأيقونة التكيفية foreground بكل الكثافات مع هامش أمان
#   5) favicon.ico
from PIL import Image, ImageDraw
from collections import Counter
import os

SRC = '/home/z/my-project/android/app/res/mipmap-xxxhdpi/ic_launcher_foreground.png'
RES = '/home/z/my-project/android/app/res'
PUB = '/home/z/my-project/app/public'
FAV = '/home/z/my-project/app/app/favicon.ico'

art = Image.open(SRC).convert('RGBA')
assert art.size == (432, 432), art.size

# --- استخراج لون الخلفية الكحلي السائد في التصميم ---
px = art.load()
cnt = Counter()
for y in range(0, 432, 4):
    for x in range(0, 432, 4):
        r, g, b, a = px[x, y]
        if a > 200:
            cnt[(r, g, b)] += 1
NAVY = cnt.most_common(1)[0][0]
print('اللون الكحلي المستخرج:', '#%02X%02X%02X' % NAVY)

def on_navy(size, art_ratio):
    """كانفس مربع بخلفية كحلية والتصميم في المنتصف بنسبة art_ratio من الضلع"""
    c = Image.new('RGBA', (size, size), NAVY + (255,))
    s = int(size * art_ratio)
    a = art.resize((s, s), Image.LANCZOS)
    c.paste(a, ((size - s) // 2, (size - s) // 2), a)
    return c

def circular(img):
    m = Image.new('L', img.size, 0)
    d = ImageDraw.Draw(m)
    d.ellipse((0, 0, img.size[0] - 1, img.size[1] - 1), fill=255)
    out = img.copy()
    out.putalpha(m)
    return out

# --- 1) لوجو الموقع public/logo.png (دائري 512px — التصميم كله ظاهر داخل الدائرة) ---
logo = circular(on_navy(512, 0.86))
logo.save(os.path.join(PUB, 'logo.png'))
print('logo.png ✔')

# --- 2+3) أيقونات التشغيل ---
DENS = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for dens, sz in DENS.items():
    d = os.path.join(RES, 'mipmap-' + dens)
    os.makedirs(d, exist_ok=True)
    flat = on_navy(sz, 1.0)            # مملوءة بالكامل
    flat.save(os.path.join(d, 'ic_launcher.png'))
    circular(flat).save(os.path.join(d, 'ic_launcher_round.png'))
    print(f'ic_launcher {dens} ({sz}px) ✔')

# --- 4) foreground التكيفي بكل الكثافات (72% → منطقة الأمان 66dp محفوظة) ---
FG = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
for dens, sz in FG.items():
    d = os.path.join(RES, 'mipmap-' + dens)
    on_navy(sz, 0.72).save(os.path.join(d, 'ic_launcher_foreground.png'))
    print(f'foreground {dens} ({sz}px) ✔')

# --- 5) favicon.ico ---
fav = circular(on_navy(64, 0.90)).resize((64, 64), Image.LANCZOS)
fav.save(FAV, format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])
print('favicon.ico ✔')

print('\nتم توليد كل الأصول بالتصميم الجديد (الامين لصناعة النجف)')
