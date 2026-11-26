"""Generates every app icon (favicons, apple-touch, PWA 'any' + 'maskable') for A4 Maker.
Run:  python3 scripts/generate-icons.py      (needs Pillow + numpy)
Design: navy->green gradient, a white A4 sheet with two stacked photo frames, gold "A4" badge.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SS = 4  # supersampling

def gradient(size, c1, c2):
    y, x = np.mgrid[0:size, 0:size]
    t = (x + y) / (2.0 * (size - 1))
    t = t[..., None]
    a = np.array(c1, dtype=float); b = np.array(c2, dtype=float)
    arr = (a + (b - a) * t).astype("uint8")
    return Image.fromarray(arr, "RGB").convert("RGBA")

def render(size, *, rounded, scale):
    S = size * SS
    k = S / 512.0

    def P(v):  # point/length in 512-space -> pixels, content scaled around centre
        return (256 + (v - 256) * scale) * k
    def L(v):  # pure length
        return v * scale * k

    img = gradient(S, (4, 38, 62), (22, 163, 74))
    if rounded:
        m = Image.new("L", (S, S), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(112 * k), fill=255)
        img.putalpha(m)
    d = ImageDraw.Draw(img)

    # soft shadow under the sheet
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle(
        [P(143), P(104), P(369), P(424)], radius=L(18), fill=(0, 0, 0, 70))
    from PIL import ImageFilter
    sh = sh.filter(ImageFilter.GaussianBlur(L(10)))
    img = Image.alpha_composite(img, sh)
    d = ImageDraw.Draw(img)

    # A4 sheet (white) with folded top-right corner
    x0, y0, x1, y1, fold = 143, 96, 369, 416, 56
    d.rounded_rectangle([P(x0), P(y0), P(x1), P(y1)], radius=L(18), fill=(255, 255, 255, 255))
    d.polygon([(P(x1 - fold), P(y0)), (P(x1), P(y0 + fold)), (P(x1 - fold), P(y0 + fold))],
              fill=(203, 228, 214, 255))
    # clip the sharp corner left by the fold
    d.polygon([(P(x1 - fold), P(y0)), (P(x1 + 2), P(y0 - 2)), (P(x1 + 2), P(y0 + fold))],
              fill=(0, 0, 0, 0))
    # re-cut the corner properly: paint gradient-less transparent triangle is messy, so overlay bg-coloured triangle
    corner = gradient(S, (4, 38, 62), (22, 163, 74)).crop((int(P(x1 - fold)), int(P(y0 - 3)), int(P(x1 + 3)), int(P(y0 + fold))))
    tri = Image.new("L", corner.size, 0)
    ox, oy = int(P(x1 - fold)), int(P(y0 - 3))
    ImageDraw.Draw(tri).polygon(
        [(P(x1 - fold) - ox, P(y0 - 3) - oy), (P(x1 + 3) - ox, P(y0 - 3) - oy), (P(x1 + 3) - ox, P(y0 + fold) - oy)],
        fill=255)
    if rounded:  # keep transparency intact when icon is rounded (corner is far from the edge, so bg is opaque)
        pass
    img.paste(corner, (ox, oy), tri)
    d = ImageDraw.Draw(img)
    d.polygon([(P(x1 - fold), P(y0)), (P(x1), P(y0 + fold)), (P(x1 - fold), P(y0 + fold))],
              fill=(203, 228, 214, 255))

    # two photo frames
    def frame(fx0, fy0, fx1, fy1):
        w, h = L(fx1 - fx0), L(fy1 - fy0)
        layer = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rectangle([0, 0, w, h], fill=(214, 238, 224, 255))
        ld.ellipse([w * 0.16, h * 0.16, w * 0.16 + h * 0.2, h * 0.16 + h * 0.2], fill=(244, 197, 66, 255))
        ld.polygon([(0, h), (0, h * 0.78), (w * 0.28, h * 0.46), (w * 0.5, h * 0.72),
                    (w * 0.68, h * 0.5), (w, h * 0.8), (w, h)], fill=(22, 163, 74, 255))
        ld.polygon([(w * 0.5, h * 0.72), (w * 0.68, h * 0.5), (w, h * 0.8), (w, h), (w * 0.62, h)],
                   fill=(21, 128, 61, 255))
        mask = Image.new("L", layer.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, layer.size[0] - 1, layer.size[1] - 1],
                                                radius=int(L(12)), fill=255)
        img.paste(layer, (int(P(fx0)), int(P(fy0))), mask)
    frame(171, 156, 341, 252)
    frame(171, 268, 341, 364)

    # gold "A4" badge
    d = ImageDraw.Draw(img)
    cx, cy, r = 352, 398, 58
    d.ellipse([P(cx - r - 6), P(cy - r - 6), P(cx + r + 6), P(cy + r + 6)], fill=(4, 38, 62, 255))
    d.ellipse([P(cx - r), P(cy - r), P(cx + r), P(cy + r)], fill=(244, 197, 66, 255))
    font = ImageFont.truetype(FONT, int(L(54)))
    d.text((P(cx), P(cy) + L(2)), "A4", font=font, fill=(4, 38, 62, 255), anchor="mm")

    return img.resize((size, size), Image.LANCZOS)

def save(name, size, **kw):
    render(size, **kw).save(os.path.join(OUT, name))
    print("wrote", name)

save("android-chrome-512x512.png", 512, rounded=True, scale=0.94)
save("android-chrome-192x192.png", 192, rounded=True, scale=0.94)
save("maskable-512x512.png", 512, rounded=False, scale=0.78)
save("maskable-192x192.png", 192, rounded=False, scale=0.78)
save("apple-touch-icon.png", 180, rounded=False, scale=0.9)
save("favicon-32x32.png", 32, rounded=True, scale=1.0)
save("favicon-16x16.png", 16, rounded=True, scale=1.0)
ico = render(256, rounded=True, scale=1.0)
ico.save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print("wrote favicon.ico")
