# Uso: python arte/placas/armonizar.py public/assets [placa.webp ...]
# Lleva fotos antiguas sin personas al lenguaje de las placas: 4:3, paleta verde grisácea, grano de compacta.
import sys, glob, numpy as np, cv2
from PIL import Image, ImageFilter
root = sys.argv[1]
plates = [p for p in glob.glob(root+"/sanatorio/*.webp") if "final" not in p and "celular" not in p and "copia" not in p]
def lab(img): return cv2.cvtColor(np.asarray(img.convert("RGB")), cv2.COLOR_RGB2LAB).astype(np.float32)
stats = np.array([[lab(Image.open(p)).reshape(-1,3).mean(0), lab(Image.open(p)).reshape(-1,3).std(0)] for p in plates])
tm, ts = stats[:,0].mean(0), stats[:,1].mean(0)
rng = np.random.default_rng(7)
def run(src, dst, crop=(0.5,0.5), strength=.8):
    im = Image.open(root+"/"+src).convert("RGB")
    w,h = im.size; tw = w; th = int(w*3/4)
    if th > h: th = h; tw = int(h*4/3)
    cx, cy = crop
    x = int((w-tw)*cx); y = int((h-th)*cy)
    im = im.crop((x,y,x+tw,y+th)).resize((960,720), Image.LANCZOS)
    a = lab(im); m, s = a.reshape(-1,3).mean(0), a.reshape(-1,3).std(0)
    t = (a-m)/np.maximum(s,1)*ts+tm
    a = a*(1-strength)+t*strength
    out = cv2.cvtColor(np.clip(a,0,255).astype(np.uint8), cv2.COLOR_LAB2RGB).astype(np.float32)
    yy, xx = np.mgrid[0:720,0:960]
    v = 1-.38*(((xx-480)/480)**2+((yy-360)/360)**2)
    out *= v[...,None]
    out += rng.normal(0,6.5,(720,960,1))
    img = Image.fromarray(np.clip(out,0,255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2,60,2))
    img.save(root+"/sanatorio/"+dst, "WEBP", quality=82)
    print(dst)
jobs = {
 "escena-n2-sabana.webp":("pulsera.webp",(0.5,0.6)),
 "escena-g-gato-monitor.webp":("gato-cama-04.webp",(0.5,0.6)),
 "escena-g-gato-monitor-r.webp":("almohada-04.webp",(0.5,0.6)),
 "escena-g-gato-bufa.webp":("gato-sotano.webp",(0.5,0.5)),
 "escena-g-cafe.webp":("vaso-agua.webp",(0.5,0.6)),
 "escena-g-cafe-r.webp":("lavamanos.webp",(0.5,0.5)),
 "escena-g-silla.webp":("silla-pasillo.webp",(0.5,0.6)),
 "escena-g-canica-r.webp":("canica.webp",(0.5,0.7)),
 "escena-g-walkie.webp":("walkie.webp",(0.5,0.6)),
 "escena-g-voz.webp":("escalera.webp",(0.5,0.5)),
 "escena-g-portazos.webp":("ala-este.webp",(0.5,0.5)),
 "escena-g-fichar-r.webp":("reloj-fichar.webp",(0.5,0.4)),
 "escena-g-nada-r.webp":("boletin.webp",(0.5,0.3)),
 "escena-g-espejo-l.webp":("espejo-roto.webp",(0.5,0.6)),
 "escena-n2-cama.webp":("cama-pasillo.webp",(0.5,0.6)),
 "escena-n2-tubos.webp":("fluorescentes.webp",(0.5,0.4)),
 "escena-n2-gotera.webp":("gotera.webp",(0.5,0.6)),
 "escena-n2-vera.webp":("nota-vera.webp",(0.5,0.4)),
 # pizarra.webp salió de escena-n2-11.webp con la tiza borrada a mano (rectángulo de pizarra con polvo de borrador).
 "escena-n2-4.webp":("cama-04-gato.webp",(0.5,0.6)),
}
only = sys.argv[2:]
for src,(dst,c) in jobs.items():
    if not only or dst in only: run(src,dst,c)
