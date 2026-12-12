# Variantes de placas para que la imagen diga lo mismo que el texto, sin enseñar de más.
# Uso: python arte/placas/componer.py public/assets
#  - pabellon-oscuro: el pabellón cuando se va la luz (casi negro: lo que no se ve asusta más).
#  - ventana-oscura: el patio con el farol apagado.
#  - monitor-*: el mismo monitor de recepción mostrando otras cámaras.
#  - pizarra-nunca / pizarra-0600: la pizarra con tiza. El nombre queda ilegible; lo dice la etiqueta del juego.
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

root = sys.argv[1] + "/sanatorio/"
rng = np.random.default_rng(11)
load = lambda name: np.asarray(Image.open(root + name + ".webp").convert("RGB")).astype(np.float32)
def save(arr, name):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(root + name + ".webp", "WEBP", quality=82)
    print(name)
def grain(arr, amount):
    return arr + rng.normal(0, amount, arr.shape[:2] + (1,))
def vignette(h, w, strength):
    yy, xx = np.mgrid[0:h, 0:w]
    return (1 - strength * (((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2))[..., None].clip(0, 1)

# ── Pabellón a oscuras: queda la silueta de las camas y una ventana lejana.
img = load("pabellon")
lum = img.mean(2, keepdims=True)
cool = lum * np.array([.78, .95, 1.0])
dark = (cool / 255) ** 1.6 * 255 * .8
save(grain(dark * vignette(*img.shape[:2], .75), 5), "pabellon-oscuro")

# ── Patio con el farol apagado: la luz cálida desaparece y todo queda frío.
img = load("ventana")
h, w = img.shape[:2]
lum = img.mean(2, keepdims=True)
cool = lum * np.array([.7, .9, 1.0])
yy, xx = np.mgrid[0:h, 0:w]
lamp = np.exp(-(((xx - 390) / 260) ** 2 + ((yy - 300) / 300) ** 2))[..., None]
floor = np.exp(-(((xx - 380) / 300) ** 2 + ((yy - 820) / 200) ** 2))[..., None]
out = cool * .55 * (1 - .75 * lamp) * (1 - .6 * floor)
save(grain(out * vignette(h, w, .55), 5), "ventana-oscura")

# ── Monitor: otra cámara dentro del tubo, en fósforo verde.
base = load("monitor")
H, W = base.shape[:2]
x0, y0, x1, y1 = 258, 208, 852, 680
mask = np.zeros((H, W), np.float32)
cv2.rectangle(mask, (x0 + 40, y0 + 40), (x1 - 40, y1 - 40), 1, -1)
mask = cv2.GaussianBlur(cv2.dilate(mask, np.ones((70, 70), np.uint8)), (0, 0), 9)[..., None]
glare = np.exp(-(((xx[:H, :W] - 380) / 260) ** 2 + ((yy[:H, :W] - 290) / 140) ** 2))[..., None] if (H, W) == (h, w) else 0
def screen(src, name, blob=None, off=False):
    if off:
        # Vidrio negro: solo dos reflejos borrosos, uno a la altura de tu cara y otro más abajo.
        content = np.full((y1 - y0, x1 - x0, 3), 6.0)
        yy2, xx2 = np.mgrid[0:y1 - y0, 0:x1 - x0]
        for bx, by, bw, bh, k in [(250, 210, 80, 105, 15), (380, 330, 45, 60, 10)]:
            content += (k * np.exp(-(((xx2 - bx) / bw) ** 2 + ((yy2 - by) / bh) ** 2)))[..., None] * np.array([.8, 1, 1])
    else:
        im = Image.open(root + src + ".webp").convert("L").resize((x1 - x0, y1 - y0), Image.LANCZOS)
        g = np.asarray(im.filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32)
        if blob:
            # Una mancha sin forma clara: el jugador decide qué es.
            bx, by, bw, bh = blob
            yy2, xx2 = np.mgrid[0:g.shape[0], 0:g.shape[1]]
            m = np.exp(-(((xx2 - bx) / bw) ** 2 + ((yy2 - by) / bh) ** 4))
            g = g * (1 - .82 * m)
        g = (g / 255) ** 1.15
        content = np.stack([g * 120, g * 235, g * 185], -1)
        content[::3] *= .72
        content += rng.normal(0, 9, content.shape[:2] + (1,))
    full = base.copy()
    full[y0:y1, x0:x1] = content
    out = base * (1 - mask) + full * mask + 26 * glare * mask
    save(grain(out, 3), name)
screen("recepcion", "monitor-escritorio", blob=(300, 330, 70, 120))
screen("pasillo", "monitor-pasillo")
screen("gato-cama-04", "monitor-gato")
screen("almohada-04", "monitor-almohada")
screen(None, "monitor-negro", off=True)

# ── Pizarra con tiza azul.
font = ImageFont.truetype("C:/Windows/Fonts/Inkfree.ttf", 58)
def chalk(lines, name):
    board = Image.open(root + "pizarra.webp").convert("RGB")
    layer = Image.new("L", board.size, 0)
    d = ImageDraw.Draw(layer)
    for text, (x, y), kind in lines:
        if kind == "garabato":
            # El nombre se escribió y alguien pasó la mano encima: se adivina que hubo letras.
            smudge = Image.new("L", board.size, 0)
            ImageDraw.Draw(smudge).text((x, y), text, font=font, fill=255)
            smudge = np.asarray(smudge.filter(ImageFilter.GaussianBlur(4))).astype(np.float32)
            smudge = cv2.filter2D(smudge, -1, np.ones((1, 31), np.float32) / 31)  # pasada de borrador
            smudge = Image.fromarray(np.clip(smudge * 1.6, 0, 255).astype(np.uint8))
            smudge = Image.fromarray(np.asarray(smudge) * .75).convert("L").transform(board.size, Image.AFFINE, (1, 0, -14, 0, 1, 3))
            layer = Image.fromarray(np.maximum(np.asarray(layer), np.asarray(smudge)).astype(np.uint8))
            d = ImageDraw.Draw(layer)
        elif kind == "borrado":
            d.text((x, y), text, font=font, fill=70)
        else:
            d.text((x, y), text, font=font, fill=235)
    a = np.asarray(layer.filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255
    grit = cv2.GaussianBlur(rng.random(a.shape).astype(np.float32), (0, 0), .7)
    a *= np.clip((grit - .32) * 2.4, .15, 1)
    smear = cv2.GaussianBlur(a, (0, 0), 6) * .35
    a = np.clip(a + smear, 0, 1)[..., None]
    color = np.array([200, 222, 238], np.float32)
    out = np.asarray(board).astype(np.float32) * (1 - a * .85) + color * a * .85
    save(grain(out, 2), name)
chalk([("CELADOR:", (370, 392), "tiza"), ("Lucía Pons", (630, 392), "garabato"), ("ALTA: NUNCA", (370, 462), "tiza")], "pizarra-nunca")
chalk([("CELADOR:", (370, 392), "tiza"), ("Lucía Pons", (630, 392), "garabato"), ("NUNCA", (520, 462), "borrado"), ("ALTA: 06:00", (370, 462), "tiza")], "pizarra-0600")
