# Normaliza cada foto a un lienzo común (1000x1400): perspectiva por 4 esquinas + ajuste fino (TPS).
# Uso: desde una carpeta de trabajo, `python3 warp.py` → out_<slug>.png y warp_sheet.jpg. Datos: $DATOS (corners.json, orig/).
import cv2, numpy as np, json, sys
import os
DATOS = os.environ.get('DATOS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'datos-nini'))
from PIL import Image, ImageDraw
CW, CH = 1000, 1400
RIM_Y, BOT_Y = 520, 1139
RX0, RX1 = 70, 930
BW = 0.73 * (RX1 - RX0); BX0, BX1 = 500 - BW / 2, 500 + BW / 2
# RL, RR = puntas del borde (pestaña); BR, BL = esquinas del fondo del vaso. inv = foto al revés.
P = json.load(open(os.path.join(DATOS, 'corners.json')))
def canon(inv):
    if not inv: return np.float32([[RX0, RIM_Y], [RX1, RIM_Y], [BX1, BOT_Y], [BX0, BOT_Y]])
    return np.float32([[RX0, BOT_Y], [RX1, BOT_Y], [BX1, RIM_Y], [BX0, RIM_Y]])
def outline(inv, margin):
    # silueta del empaque: pestaña + vaso con esquinas redondeadas
    m = np.zeros((CH, CW), np.uint8)
    rim_t = 38
    if not inv:
        poly = [(RX0, RIM_Y), (RX1, RIM_Y), (RX1, RIM_Y + rim_t), (RX1 - 55, RIM_Y + rim_t + 20), (BX1, BOT_Y), (BX0, BOT_Y), (RX0 + 55, RIM_Y + rim_t + 20), (RX0, RIM_Y + rim_t)]
    else:
        poly = [(RX0, BOT_Y), (RX1, BOT_Y), (RX1, BOT_Y - rim_t), (RX1 - 55, BOT_Y - rim_t - 20), (BX1, RIM_Y), (BX0, RIM_Y), (RX0 + 55, BOT_Y - rim_t - 20), (RX0, BOT_Y - rim_t)]
    cv2.fillPoly(m, [np.int32(poly)], 255)
    if margin > 0: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * margin + 1,) * 2))
    return m
def bleed(rgb, mask):
    # rellena el color bajo lo transparente con el de los píxeles opacos vecinos (sin bordes oscuros)
    rgb = rgb.astype(np.float32); m = mask.astype(np.float32)
    out = rgb * m[..., None]; done = m > 0.5; acc = out.copy(); wt = m.copy()
    s = 1.5
    while not done.all() and s < 600:
        A = cv2.GaussianBlur(rgb * m[..., None], (0, 0), s); B = cv2.GaussianBlur(m, (0, 0), s)
        ok = (B > 1e-4) & ~done
        out[ok] = A[ok] / B[ok][:, None]; done |= ok; s *= 2
    return np.clip(out, 0, 255).astype(np.uint8)
def tps_fit(dst, src, lam=1e-3):
    dst=np.float64(dst); src=np.float64(src); n=len(dst)
    def U(r2): 
        with np.errstate(divide='ignore', invalid='ignore'): v=r2*np.log(r2)
        return np.nan_to_num(v)
    D=((dst[:,None,:]-dst[None,:,:])**2).sum(-1); K=U(D)+lam*np.eye(n)
    Pm=np.hstack([np.ones((n,1)),dst]); L=np.zeros((n+3,n+3)); L[:n,:n]=K; L[:n,n:]=Pm; L[n:,:n]=Pm.T
    Y=np.zeros((n+3,2)); Y[:n]=src
    W=np.linalg.solve(L,Y)
    def f(pts):
        out=np.zeros((len(pts),2))
        for i in range(0,len(pts),200000):
            p=pts[i:i+200000]; d=((p[:,None,:]-dst[None,:,:])**2).sum(-1)
            out[i:i+200000]=U(d)@W[:n]+W[n]+p@W[n+1:]
        return out
    return f
def anchors(inv):
    a=[]
    for x in (0,CW-1):
        for y in (0,CH-1): a.append((x,y))
    c=canon(inv)
    for i in range(4):
        p,q=c[i],c[(i+1)%4]
        for t in (0,0.5): a.append(tuple(p+(q-p)*t))
    for y in (RIM_Y-200,): a.append((500,y))
    return a
def transplant(w, slug, inv, tr):
    im=Image.open(os.path.join(DATOS, 'orig', f"{tr.get('from',slug)}.webp")).convert('RGBA')
    x0,x1,y0,y1=tr['rect']; st=im.crop((x0,y0,x1,y1))
    if tr.get('angle'): st=st.rotate(tr['angle'],resample=Image.BICUBIC,expand=True)
    bb=st.getbbox(); st=st.crop(bb)
    k=(RX1-RX0)/tr['srcRim']; wdt,h=int(st.width*k),int(st.height*k)
    st=st.resize((wdt,h),Image.LANCZOS)
    if not inv: top=RIM_Y+12-h
    else: top=BOT_Y-12
    base=Image.fromarray(w); lay=Image.new('RGBA',base.size,(0,0,0,0)); lay.paste(st,(500-wdt//2,top))
    out=Image.alpha_composite(lay,base) if False else Image.alpha_composite(base,lay)
    # el vaso va encima del extremo del palito que entra en él
    body=np.array(base); o=np.array(out)
    m=body[...,3:4].astype(np.float32)/255
    o=(body*m+o*(1-m)).astype(np.uint8); o[...,3]=np.maximum(body[...,3],np.array(lay)[...,3])
    return o
def run(slug, d):
    im = np.array(Image.open(os.path.join(DATOS, 'orig', f'{slug}.webp')).convert('RGBA'))
    inv = d.get('inv', False)
    Hm = cv2.getPerspectiveTransform(np.float32(d['pts']), canon(inv))
    w = cv2.warpPerspective(im, Hm, (CW, CH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    pairs=list(d.get('tps',[]))
    if d.get('lid'):
        L=np.float64(d['lid'])
        for x in range(150,860,25):
            y=np.interp(x,L[:,0],L[:,1]); pairs.append([[x,y],[x,RIM_Y+40]])
    if d.get('autobottom'):
        al=w[...,3]
        for x in range(int(BX0)+30,int(BX1)-29,25):
            ys=np.nonzero(al[:,x]>128)[0]; pairs.append([[x,float(ys.max())],[x,BOT_Y]])
    if pairs:
        dst=[q for p,q in pairs]+anchors(inv); src=[p for p,q in pairs]+anchors(inv)
        f=tps_fit(dst,src)
        yy,xx=np.mgrid[0:CH,0:CW]; m=f(np.stack([xx.ravel(),yy.ravel()],1).astype(np.float64))
        w=cv2.remap(w,m[:,0].reshape(CH,CW).astype(np.float32),m[:,1].reshape(CH,CW).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    if d.get('clip'):
        al = w[..., 3]; cl = cv2.morphologyEx(al, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
        cl = np.maximum(cl, cv2.erode(outline(inv, 0), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))))
        solid = cv2.erode((al > 230).astype(np.uint8), np.ones((3, 3), np.uint8))
        bl = bleed(w[..., :3], solid); fill = solid == 0
        w[..., :3][fill] = bl[fill]; w[..., 3] = cl
    a = w[..., 3].astype(np.float32)
    body = outline(inv, d.get('margin', 60)).astype(np.float32) / 255
    region = np.zeros((CH, CW), np.float32)
    if not inv: region[RIM_Y:, :] = 1
    else: region[:BOT_Y, :] = 1
    # Palito: fuera de la zona del vaso solo se conserva la franja del palito
    if d.get('clip'):
        keep = body * region
    else:
        keep = np.maximum(body * region, 1 - region)
    keep = cv2.GaussianBlur(keep, (0, 0), 1.2)
    w[..., 3] = np.clip(a * keep, 0, 255).astype(np.uint8)
    if d.get('transplant'): w = transplant(w, slug, inv, d['transplant'])
    return w
if __name__ == '__main__':
    tiles = []
    for slug, d in P.items():
        w = run(slug, d)
        Image.fromarray(w).save(f'out_{slug}.png')
        bg = Image.new('RGBA', (CW, CH), (30, 30, 45, 255)); bg.alpha_composite(Image.fromarray(w)); dr = ImageDraw.Draw(bg)
        c = canon(d.get('inv', False)); dr.polygon([tuple(p) for p in c], outline=(0, 255, 255, 255), width=3)
        dr.text((20, 20), slug, fill=(255, 255, 0, 255))
        t = bg.convert('RGB'); t.thumbnail((300, 420)); tiles.append(t)
    sheet = Image.new('RGB', (300 * 6, 420 * 2), 'gray')
    for i, t in enumerate(tiles): sheet.paste(t, ((i % 6) * 300, (i // 6) * 420))
    sheet.save('warp_sheet.jpg', quality=88)
