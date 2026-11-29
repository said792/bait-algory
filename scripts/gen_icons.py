#!/usr/bin/env python3
# gen_icons.py — توليد أيقونات التطبيق من الشعار لكل الكثافات
from PIL import Image, ImageDraw, ImageOps
import os

SRC = "/home/z/my-project/app/public/logo.png"
RES = "/home/z/my-project/android/app/res"

DENSITIES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

# خلفية داكنة كحلية مع الشعار بالوسط
BG = (15, 23, 42, 255)  # #0f172a

def make_icon(size, round_mask):
    img = Image.new("RGBA", (size, size), BG)
    logo = Image.open(SRC).convert("RGBA")

    # تصغير الشعار ليأخذ 78% من المساحة
    target = int(size * 0.78)
    ratio = min(target / logo.width, target / logo.height)
    nw, nh = int(logo.width * ratio), int(logo.height * ratio)
    logo = logo.resize((nw, nh), Image.LANCZOS)

    img.paste(logo, ((size - nw) // 2, (size - nh) // 2), logo)

    if round_mask:
        mask = Image.new("L", (size, size), 0)
        d = ImageDraw.Draw(mask)
        d.ellipse((0, 0, size, size), fill=255)
        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        return out
    else:
        # زوايا مستديرة (squircle بسيط)
        mask = Image.new("L", (size, size), 0)
        d = ImageDraw.Draw(mask)
        r = int(size * 0.18)
        d.rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=255)
        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        return out

for folder, size in DENSITIES.items():
    path = os.path.join(RES, folder)
    os.makedirs(path, exist_ok=True)
    make_icon(size, False).save(os.path.join(path, "ic_launcher.png"))
    make_icon(size, True).save(os.path.join(path, "ic_launcher_round.png"))
    print(f"{folder}: {size}px OK")

print("ICONS DONE")
