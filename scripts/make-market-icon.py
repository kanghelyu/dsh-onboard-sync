from PIL import Image, ImageDraw, ImageFilter
import math, random

S = 720
OUT = 180
img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
px = img.load()
# deep forest / ink backdrop with soft teal glow
for y in range(S):
    for x in range(S):
        dx = (x - S * 0.52) / S
        dy = (y - S * 0.46) / S
        d = math.sqrt(dx * dx + dy * dy)
        t = max(0.0, 1 - d * 1.32)
        r = int(7 + 11 * t + 3 * (y / S))
        g = int(19 + 42 * t + 4 * (y / S))
        b = int(17 + 38 * t)
        px[x, y] = (r, g, b, 255)

# rounded mask
mask = Image.new('L', (S, S), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.23), fill=255)
img.putalpha(mask)

def lerp(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))

MINT = (201, 255, 122)
CYAN = (89, 216, 255)
AMBER = (255, 204, 128)

def orbit_pts(cx, cy, rx, ry, angle, n=420, p0=0.0, p1=2 * math.pi):
    ca, sa = math.cos(angle), math.sin(angle)
    pts = []
    for i in range(n + 1):
        t = p0 + (p1 - p0) * i / n
        x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    return pts

def draw_gradient_orbit(base, cx, cy, rx, ry, angle, width, opacity=1.0, p0=0.0, p1=2 * math.pi, c1=MINT, c2=CYAN, blur=0):
    pts = orbit_pts(cx, cy, rx, ry, angle, 520, p0, p1)
    layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    n = len(pts)
    for i in range(n - 1):
        t = i / max(1, n - 2)
        col = lerp(c1, c2, t)
        ld.line([pts[i], pts[i + 1]], fill=col + (int(255 * opacity),), width=width)
        r = width / 2
        ld.ellipse((pts[i][0] - r, pts[i][1] - r, pts[i][0] + r, pts[i][1] + r), fill=col + (int(255 * opacity),))
    if blur:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    base.alpha_composite(layer)

cx, cy = S * 0.5, S * 0.5
# ambient glows
glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
for rr, col in ((S * 0.40, (70, 255, 190, 55)), (S * 0.27, (140, 255, 160, 62)), (S * 0.15, (120, 225, 255, 70))):
    gd.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=col)
glow = glow.filter(ImageFilter.GaussianBlur(S * 0.085))
img.alpha_composite(glow)

# arcs (gradient lines with glow)
arc_specs = [
    (S * 0.285, S * 0.132, math.radians(-28), 112, 0.88, 0.0, 2 * math.pi),
    (S * 0.285, S * 0.132, math.radians(34), 96, 0.66, 0.0, 2 * math.pi),
]
for rx, ry, ang, w, op, p0, p1 in arc_specs:
    draw_gradient_orbit(img, cx, cy, rx, ry, ang, w + 26, op * 0.28, p0, p1, blur=17)
    draw_gradient_orbit(img, cx, cy, rx, ry, ang, w, op, p0, p1)

# small third orbit hint
draw_gradient_orbit(img, cx, cy, S * 0.40, S * 0.40, math.radians(-18), 18, 0.16, 0.2, 0.92, AMBER, MINT, blur=9)
draw_gradient_orbit(img, cx, cy, S * 0.40, S * 0.40, math.radians(-18), 6, 0.46, 0.2, 0.92, AMBER, MINT)

# pulsing core
core = Image.new('RGBA', (S, S), (0, 0, 0, 0))
cd = ImageDraw.Draw(core)
cd.ellipse((cx - 112, cy - 112, cx + 112, cy + 112), fill=(190, 255, 120, 110))
cd.ellipse((cx - 80, cy - 80, cx + 80, cy + 80), fill=(140, 245, 230, 150))
core = core.filter(ImageFilter.GaussianBlur(44))
img.alpha_composite(core)

# core disc with gradient
disc = Image.new('RGBA', (S, S), (0, 0, 0, 0))
da = ImageDraw.Draw(disc)
r = 76
for i in range(r, 0, -1):
    t = 1 - i / r
    col = lerp((214, 255, 150), (86, 213, 224), min(1, t * 1.15))
    da.ellipse((cx - i, cy - i, cx + i, cy + i), fill=col + (255,))
rim = Image.new('RGBA', (S, S), (0, 0, 0, 0))
rd = ImageDraw.Draw(rim)
rd.ellipse((cx - 104, cy - 104, cx + 104, cy + 104), outline=(201, 255, 122, 58), width=7)
rd.ellipse((cx - 122, cy - 122, cx + 122, cy + 122), outline=(89, 216, 255, 26), width=5)
rim = rim.filter(ImageFilter.GaussianBlur(2))
img.alpha_composite(rim)
img.alpha_composite(disc)
# small highlight on core
hi = Image.new('RGBA', (S, S), (0, 0, 0, 0))
hd = ImageDraw.Draw(hi)
hd.ellipse((cx - 44, cy - 52, cx + 10, cy - 8), fill=(255, 255, 230, 120))
hi = hi.filter(ImageFilter.GaussianBlur(10))
img.alpha_composite(hi)

# satellites
def sat(x, y, r, color, halo=2.9):
    lay = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    hr = int(r * halo)
    d.ellipse((x - hr, y - hr, x + hr, y + hr), fill=color + (95,))
    lay = lay.filter(ImageFilter.GaussianBlur(14))
    img.alpha_composite(lay)
    lay2 = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d2 = ImageDraw.Draw(lay2)
    d2.ellipse((x - r, y - r, x + r, y + r), fill=color + (255,))
    d2.ellipse((x - r * 0.48, y - r * 0.55, x + r * 0.12, y - r * 0.05), fill=(255, 255, 240, 120))
    img.alpha_composite(lay2)

# positions on outer orbit (rotated ellipse)
def pos(rx, ry, angle, theta):
    ca, sa = math.cos(angle), math.sin(angle)
    x, y = rx * math.cos(theta), ry * math.sin(theta)
    return cx + x * ca - y * sa, cy + x * sa + y * ca

sat(*pos(S * 0.285, S * 0.132, math.radians(-28), math.radians(160)), 22, MINT)
sat(*pos(S * 0.285, S * 0.132, math.radians(34), math.radians(-34)), 16, CYAN)
sat(*pos(S * 0.40, S * 0.40, math.radians(-18), math.radians(128)), 12, AMBER)

# subtle inner border for definition at small sizes
border = Image.new('RGBA', (S, S), (0, 0, 0, 0))
bd = ImageDraw.Draw(border)
bd.rounded_rectangle((10, 10, S - 11, S - 11), radius=int(S * 0.225), outline=(255, 255, 255, 34), width=5)
img.alpha_composite(border)

# downsample and save
final = img.resize((OUT, OUT), Image.LANCZOS)
# flatten to opaque RGB for marketplaces that drop alpha (rounded corners already filled? use full rounded on transparent? make full-square backdrop mask radius 0 to avoid checkerboard)
final.save('assets/icon-180.png', 'PNG', optimize=True)
# also a full-bleed square icon with same background for safety as 256
full = img.resize((256, 256), Image.LANCZOS)
full.save('assets/icon-256.png', 'PNG', optimize=True)
print('saved', final.size, full.size)
