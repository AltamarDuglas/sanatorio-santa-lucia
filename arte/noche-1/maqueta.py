"""Maqueta canónica del primer puesto. Coordenadas en metros: X, altura, fondo."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
ASSETS = ROOT/'public'/'assets'
LAST_DEPTH = None
FACES = []
CAMS = [((-1.28,1.55,-3.62),(-.36,1.32,1.7),68),
        ((-.8,1.57,-.39),(.08,1.30,7),57),
        ((1.72,2.10,5.3),(-.65,1.54,-.22),68)]
def face(points, color, material="metal"):
    FACES.append((np.array(points,float),np.array(color,float),material))

def box(x,y,z,w,h,d,color,mat="metal"):
    a=x+w;b=y+h;c=z+d
    for quad in [[(x,y,z),(x,b,z),(a,b,z),(a,y,z)],[(a,y,c),(a,b,c),(x,b,c),(x,y,c)],
                 [(x,y,c),(x,b,c),(x,b,z),(x,y,z)],[(a,y,z),(a,b,z),(a,b,c),(a,y,c)],
                 [(x,b,z),(x,b,c),(a,b,c),(a,b,z)],[(x,y,c),(x,y,z),(a,y,z),(a,y,c)]]:
        face(quad,color,mat)

def tapered(x,z,y,h,r1,r2,color,mat="metal",n=8):
    ring=lambda r,v:[(x+r*np.cos(i*2*np.pi/n),v,z+r*np.sin(i*2*np.pi/n)) for i in range(n)]
    lo,hi=ring(r1,y),ring(r2,y+h)
    for i in range(n):face([lo[i-1],lo[i],hi[i],hi[i-1]],color,mat)
    if r2>0:face(hi,color,mat)

def wall(x,y,z,w,h,d):
    box(x,y,z,w,h,d,(120,118,95),"stone")
    if y<.01:
        box(x-.012,y,z-.012,w+.024,min(h,1.03),d+.024,(53,85,75),"paint")
        box(x-.02,1.02,z-.02,w+.04,.05,d+.04,(54,57,47))

def build():
    wood=(100,67,42); iron=(63,73,69); black=(43,43,39); brass=(145,118,66)
    box(-3.8,-.16,-5,7.6,.15,5,(100,103,91),"tile")
    box(-3.83,-.19,0,7.66,.18,9,(76,83,80),"paving")
    wall(-3.83,0,-5,.18,3.55,5);wall(3.65,0,-5,.18,3.55,5);wall(-3.8,0,-5,7.6,3.55,.16)
    wall(-3.8,0,-.09,1.13,3.55,.18);wall(-2.67,0,-.09,3.47,.91,.18)
    wall(.8,0,-.09,.57,3.55,.18);wall(2.62,0,-.09,1.18,3.55,.18)
    wall(-2.67,2.62,-.09,3.47,.93,.18);wall(1.37,2.53,-.09,1.25,1.02,.18)
    box(-4,3.53,-5,8,.2,5.55,(59,67,61),"stone")
    for x in [-2.66,-1.42,.73]:box(x,.90,-.13,.065,1.74,.26,iron)
    for y in [.91,2.25,2.58]:box(-2.69,y,-.14,3.5,.055,.28,iron)
    box(-2.77,.84,-.24,3.66,.09,.48,wood,"wood")
    box(1.38,0,-.025,1.22,2.51,.09,(58,78,67),"paint")
    box(1.54,1.23,.074,.9,.94,.02,(49,71,72),"glass")
    box(2.4,.99,.085,.13,.06,.09,brass);box(1.39,-.01,.12,1.23,.04,.35,(138,128,101),"stone")
    # Visera y moldura de ladrillo del sanatorio.
    box(-3.88,2.69,-.14,7.76,.10,.34,(77,78,65),"stone")
    for x in np.arange(-3.67,3.6,.38):
        box(x,3.27,.085,.355,.14,.045,(97,83,68),"stone")
    box(2.78,1.4,.13,.42,.55,.024,(103,108,89))
    box(2.81,1.45,.157,.36,.43,.015,(162,150,117),"paper")
    box(-1.95,2.82,.10,2.2,.42,.05,(133,134,109),"sign")
    # Patio, verja y dos pilares de piedra.
    for x in [-3.83,3.65]:wall(x,0,.1,.18,2.12,8.75)
    for x,w in [(-3.81,2.86),(1.09,2.71)]:wall(x,0,8.45,w,2.43,.28)
    for x in [-1.14,1.05]:
        box(x,0,8.32,.26,2.7,.42,(112,112,91),"stone")
        box(x-.06,2.67,8.26,.38,.12,.54,(104,108,95))
    for x in np.arange(-.88,1.04,.19):
        box(x,0,8.52,.043,2.24,.045,iron);tapered(x+.022,8.54,2.24,.12,.045,0,iron, n=4)
    for y in [.32,1.68,2.16]:box(-.9,y,8.51,1.98,.07,.07,iron)
    # Charcos localizados y rejilla del drenaje.
    for px,pz,r in [(-1.8,2.5,.54),(.75,4.1,.38),(-.13,6.8,.43)]:
        ring=[(px+r*np.cos(t),.004,pz+.45*r*np.sin(t)) for t in np.arange(8)*np.pi/4]
        face(ring,(86,102,108),"puddle")
    box(1.93,.004,1.48,.57,.025,.32,black)
    for x in np.arange(1.95,2.5,.07):box(x,.031,1.49,.03,.013,.30,iron)
    # Farol cálido y bajante junto a la ventana.
    box(-1.51,2.07,8.04,.32,.42,.26,(249,197,109),"lamp")
    box(-1.58,2.46,8,.46,.09,.37,black)
    for x in [-1.5,-1.22]:box(x,2.06,8.03,.035,.44,.035,black)
    for x in [-3.04,3.15]:box(x,0,.16,.12,3.5,.14,(97,71,46),"rust")
    # Muebles compartidos por las tres cámaras.
    box(-2.55,.76,-2.59,2.91,.13,.95,wood,"wood")
    for x in [-2.48,.19]:
        for z in [-2.52,-1.76]:box(x,0,z,.10,.76,.10,black)
    box(-2.44,.21,-2.47,.63,.53,.73,wood,"wood")
    box(-2.28,.50,-2.50,.29,.04,.04,brass)
    box(-2.45,.90,-2.29,.62,.57,.48,(73,76,64))
    box(-2.40,.97,-2.303,.51,.38,.02,(85,135,122),"crt")
    box(-2.37,.90,-2.49,.56,.05,.18,black)
    box(-1.58,.90,-2.20,.40,.23,.19,(58,67,61),"radio")
    box(-1.52,1.12,-2.13,.017,.36,.017,iron)
    box(-1.22,1.065,-2.216,.024,.02,.02,(234,172,96),"lamp")
    box(-.39,.90,-2.25,.40,.10,.28,(132,48,39))
    box(-.43,1.00,-2.16,.47,.09,.13,(148,47,33))
    for dx in range(3):
        for dz in range(3):
            box(-.32+dx*.047,1.004,-2.242+dz*.032,.031,.012,.023,(203,169,120))
    for x in [-.42,-.056]:box(x,1.048,-2.18,.084,.095,.16,(142,48,37))
    box(-1.02,.893,-2.45,.47,.025,.38,(173,159,122),"paper")
    box(-1.59,.46,-3.62,.64,.115,.59,(82,69,48),"wood")
    box(-1.59,.55,-3.65,.64,.53,.07,(87,80,55),"wood")
    for x in [-1.53,-1.05]:
        for z in [-3.56,-3.15]:box(x,0,z,.055,.46,.055,iron)
    box(-.20,.90,-1.80,.17,.04,.16,brass)
    box(-.14,.94,-1.76,.035,.42,.035,brass)
    tapered(-.12,-1.73,1.28,.18,.21,.085,(174,132,69))
    # Salida hacia el pasillo y archivo en la pared posterior.
    box(-.05,0,-4.82,1.15,2.44,.05,(60,69,59),"wood")
    box(1.61,0,-4.7,1.12,1.55,.62,(82,85,73))
    for y in [.25,.69,1.14]:box(1.77,y,-4.06,.76,.09,.025,iron)
    for i in range(6):
        x=-3+i*1.32
        wall(x,0,11.3,1.32,3.5,.18)
        box(x+.24,1.15,11.25,.68,1.33,.04,(39,49,51),"glass")

def visitor(z,con_hoja=True,x=-.31):
    for dx in [-.095,.095]:box(x+dx-.05,.02,z-.06,.10,.63,.15,(38,40,41))
    tapered(x,z,.48,.98,.29,.22,(116,115,91),n=6)
    tapered(x,z,1.46,.28,.18,.10,(50,54,50),n=6)
    if con_hoja:box(x+.15,.88,z-.21,.22,.29,.02,(211,193,145),"paper")

def unit(v):return v/np.linalg.norm(v)
LIGHTS=[((-.12,1.27,-1.73),(1,.72,.38),2.6),((-2,1.33,-2.63),(.28,.60,.60),.68),
        ((-1.38,2.20,7.87),(1,.69,.36),5.5),((2.28,2.9,.75),(.76,.83,.82),4.0)]
def render(camera):
    pos,target,fov=camera
    pos=np.array(pos);forward=unit(np.array(target)-pos);right=unit(np.cross([0,1,0],forward));up=np.cross(forward,right)
    W,H=360,260; foc=W/2/np.tan(np.deg2rad(fov)/2)
    frame=np.zeros((H,W,3))+[23,32,39];depth=np.full((H,W),1e5)
    for pts,col,mat in FACES:
        n=unit(np.cross(pts[1]-pts[0],pts[2]-pts[0]))
        if np.dot(n,pos-pts[0])<0:n=-n
        # Recorte contra el plano cercano.
        poly=[]
        for a,b in zip(pts,np.roll(pts,-1,axis=0)):
            da,db=(a-pos)@forward,(b-pos)@forward
            if da>=.045:poly.append(a)
            if (da>=.045)!=(db>=.045):poly.append(a+(b-a)*((.045-da)/(db-da)))
        if len(poly)<3:continue
        p=np.array(poly);v=p-pos;ds=v@forward
        xy=np.column_stack((W/2+foc*(v@right)/ds,H/2-foc*(v@up)/ds))
        for j in range(1,len(p)-1):
            ix=[0,j,j+1];a,b,c=xy[ix]
            lo=np.maximum(np.floor(xy[ix].min(0)).astype(int),[0,0]);hi=np.minimum(np.ceil(xy[ix].max(0)).astype(int),[W-1,H-1])
            if np.any(hi<lo):continue
            x0,y0=lo;x1,y1=hi
            yy,xx=np.mgrid[y0:y1+1,x0:x1+1];dx=xx+.5-a[0];dy=yy+.5-a[1]
            ab=b-a;ac=c-a;det=ab[0]*ac[1]-ab[1]*ac[0]
            if abs(det)<1e-8:continue
            u=(dx*ac[1]-dy*ac[0])/det;v2=(ab[0]*dy-ab[1]*dx)/det;w=1-u-v2
            iz=w/ds[0]+u/ds[j]+v2/ds[j+1]
            dd=1/np.maximum(iz,1e-9);buf=depth[y0:y1+1,x0:x1+1]
            mask=(u>=0)&(v2>=0)&(w>=0)&(dd<buf)
            if not mask.any():continue
            buf[mask]=dd[mask]
            q=(np.stack([w[mask],u[mask],v2[mask]],1)/ds[ix])@p[ix]*dd[mask,None]
            X,Y,Z=q.T
            tone=np.tile([.32,.37,.40],(len(q),1))
            for lp,lc,power in LIGHTS:
                delta=np.array(lp)-q;dist=(delta**2).sum(1)
                diffuse=np.maximum(0,delta@n/np.sqrt(dist+.001))
                tone+=np.outer((.25+.75*diffuse)*power/(.85+dist),lc)
            grain=np.sin(np.floor(X*31)*19.37+np.floor(Y*31)*11.4+np.floor(Z*31)*7.8)
            pat=1+.055*grain
            if mat in ('paint','stone'):
                pat+=.08*np.sin(X*4+np.cos(Z*6)+Y*1.2)+.065*np.sin(X*14+Z*8+Y*.8)
                pat-=.22*np.exp(-Y*2)
            if mat in ('tile','paving'):
                tile=.51 if mat=='tile' else .73
                pat*=np.where(((X%tile)<.025)|((Z%tile)<.02),.53,1)
                pat+=.09*np.sin(np.floor(X/tile)*15+np.floor(Z/tile)*4)
                if mat=='paving':pat+=.30*np.maximum(0,np.cos(Z*5+np.sin(X*7)))**8
            if mat=="puddle":pat+=.28*np.sin(36*Z+np.sin(9*X))
            if mat=='wood':pat+=.11*np.sin(Z*65+Y*58+np.sin(X*4))
            if mat=='paper':pat*=np.where((Z*32%1<.10)&(n[1]>.8),.65,1)
            if mat=='radio':pat*=np.where(X*75%1<.43,.55,1)
            if mat=='crt':tone[:]=[.6,.82,.77];pat+=.15*np.sin(Y*122)+.08*np.cos(X*37+Y*11)
            if mat=='lamp':tone[:]=1.2
            if mat=='sign' and n[2]>.7:
                label=np.asarray(SIGN);tx=np.clip(((X+1.95)/2.2*160).astype(int),0,159);ty=np.clip(((3.24-Y)/.42*30).astype(int),0,29)
                pat*=label[ty,159-tx]/255.
            frame[y0:y1+1,x0:x1+1][mask]=col*tone*pat[:,None]
    global LAST_DEPTH
    LAST_DEPTH=depth
    yy,xx=np.mgrid[:H,:W];frame*=np.clip(1.09-.18*((xx-W/2)/(W/2))**2-.10*((yy-H/2)/(H/2))**2,.68,1)[:,:,None]
    dither=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]
    return Image.fromarray(np.uint8(np.clip(np.floor((frame+dither[:,:,None]*.37)/6)*6,0,255)))
def font(size,bold=False):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf",size)
SIGN=Image.new("L",(160,30),225)
ImageDraw.Draw(SIGN).text((80,15),"RECEPCIÓN",font=font(20,True),anchor="mm",fill=48)

def floorplan():
    im=Image.new("RGB",(510,285),"#1e292a");d=ImageDraw.Draw(im)
    def pt(x,z):return (int(173+x*17),int(178-z*17))
    def rect(x,z,X,Z,fill,edge=None):
        a,b=pt(x,Z),pt(X,z)
        d.rectangle([a,b],fill,edge,width=2)
    rect(-3.8,-5,3.8,8.6,"#354244","#989b88")
    rect(-3.7,-4.9,3.7,-.09,"#4a4840")
    d.line([pt(-3.8,0),pt(3.8,0)],fill="#c2b897",width=3)
    d.line([pt(-2.67,0),pt(.8,0)],fill="#9cd3c7",width=4)
    d.line([pt(1.37,0),pt(2.62,0)],fill="#c7945a",width=4)
    d.line([pt(-.92,8.5),pt(1.06,8.5)],fill="#c7945a",width=4)
    rect(-2.55,-2.59,.36,-1.64,"#a48865")
    rect(-1.59,-3.62,-.95,-3.03,"#c0aa81")
    for k,(pos,target,_) in enumerate(CAMS):
        a,b=pt(pos[0],pos[2]),pt(target[0],target[2])
        vx,vy=b[0]-a[0],b[1]-a[1];length=(vx*vx+vy*vy)**.5
        vx,vy=vx/length,vy/length
        d.polygon([a,(a[0]+vx*22-vy*6,a[1]+vy*22+vx*6),(a[0]+vx*22+vy*6,a[1]+vy*22-vx*6)],fill="#7da69e")
        d.ellipse([a[0]-7,a[1]-7,a[0]+7,a[1]+7],fill="#e2d5ab")
        d.text(a,str(k+1),anchor="mm",fill="#171e1e",font=font(11,True))
    for z,label in [(8.5,"Reja de entrada"),(3,"Patio"),(0,"Puerta al patio"),(-2.1,"Escritorio"),(-4.25,"Recepción")]:
        _,y=pt(0,z)
        d.line([(242,y),(259,y)],fill="#8b9484")
        d.text((266,y),label,anchor="lm",fill="#ddd7bd",font=font(15))
    d.text((15,16),"PLANTA BAJA",fill="#aab7a8",font=font(12,True))
    return im

# ── Lluvia, farola y reja ───────────────────────────────
LAMPARA_REJA=(249,197,109)
def proyectar(camera,pt):
    pos,target,fov=camera
    pos=np.array(pos);forward=unit(np.array(target)-pos);right=unit(np.cross([0,1,0],forward));up=np.cross(forward,right)
    W,H=360,260;foc=W/2/np.tan(np.deg2rad(fov)/2);v=np.array(pt)-pos;ds=v@forward
    return W/2+foc*(v@right)/ds,H/2-foc*(v@up)/ds

def lluvia(im,camera,seed,paraguas=None,densidad=620,fuera=.75):
    """Gotas solo fuera de la ventana. paraguas=(x,z,radio,alto): la lluvia se parte sobre algo que no se ve."""
    rng=np.random.default_rng(seed);capa=Image.new("RGBA",im.size,(0,0,0,0));d=ImageDraw.Draw(capa)
    domo=None
    if paraguas:
        px,pz,r,h=paraguas
        cx,cy=proyectar(camera,(px,h,pz));ex,_=proyectar(camera,(px+r,h,pz));_,gy=proyectar(camera,(px,0,pz));_,ty=proyectar(camera,(px,h+r*.55,pz))
        domo=(cx,cy,abs(ex-cx),cy-ty,gy)
    for _ in range(densidad):
        x=rng.uniform(-20,380);y=rng.uniform(-10,262);n=rng.uniform(5,11);a=int(rng.uniform(55,105))
        x2,y2=x+n*.22,y+n
        if domo:
            cx,cy,rx,ry,gy=domo;k=(x2-cx)/rx
            if abs(k)<1:
                tope=cy-ry*np.sqrt(1-k*k)
                if tope<y2 and y<gy:
                    if y>=tope:continue
                    x2,y2=x+(tope-y)*.22,tope
                    for s in (-1,1):d.line([(x2,y2),(x2+s*rng.uniform(1.5,3),y2-rng.uniform(1,2.5))],fill=(205,214,206,a+40))
        d.line([(x,y),(x2,y2)],fill=(176,190,188,a))
    if domo:
        # Las gotas que revientan dibujan el contorno de lo que está ahí parado.
        cx,cy,rx,ry,gy=domo
        for _ in range(int(densidad*.07)):
            k=rng.uniform(-.97,.97);x2=cx+k*rx;y2=cy-ry*np.sqrt(1-k*k);n=rng.uniform(5,10);a=int(rng.uniform(80,130))
            d.line([(x2-n*.22,y2-n),(x2,y2)],fill=(176,190,188,a))
            for s in (-1,1):d.line([(x2,y2),(x2+s*rng.uniform(1.5,3.5),y2-rng.uniform(1,3))],fill=(214,222,212,a+50))
    mascara=Image.fromarray(np.uint8((LAST_DEPTH>fuera)*255))
    alfa=Image.fromarray(np.uint8(np.asarray(capa)[:,:,3]*(np.asarray(mascara)/255.)))
    capa.putalpha(alfa)
    return Image.alpha_composite(im.convert("RGBA"),capa).convert("RGB")

def farola_apagada():
    """Apaga el farol de la reja: sin luz cálida y sin brillo propio."""
    for i,(pts,col,mat) in enumerate(FACES):
        if mat=="lamp" and tuple(col)==LAMPARA_REJA:FACES[i]=(pts,np.array((58,60,55),float),"metal")
    del LIGHTS[2]

def huella(x,z,izquierda):
    ring=[(x+.1*np.cos(t)+(.015 if izquierda else -.015)*np.sin(t),.006,z+.2*np.sin(t)) for t in np.arange(10)*np.pi/5]
    face(ring,(22,25,23),"metal")

def suelo_seco(x,z,r):
    ring=[(x+r*np.cos(t),.005,z+.8*r*np.sin(t)) for t in np.arange(12)*np.pi/6]
    face(ring,(64,70,66),"metal")

def escenas_reja_y_farola():
    total=len(FACES);luces=list(LIGHTS)
    def limpiar():
        del FACES[total:];FACES[:total]=base;LIGHTS[:]=luces
    base=list(FACES)
    calle=lambda:box(-3.83,-.19,9,7.66,.18,2.3,(62,67,64),"paving")
    pics={}
    # n1_4: desde la ventana solo se ve algo blanco entre los barrotes.
    box(-.3,.95,8.49,.2,.27,.012,(214,200,160),"paper")
    pics['n1-4']=render(CAMS[1]);limpiar()
    # n1_reja: en la reja, el hombre recoge la hoja mojada.
    cam=((.3,1.55,4.7),(-.3,1.25,9.4),50)
    calle();visitor(8.92)
    pics['n1-reja']=lluvia(render(cam),cam,11);limpiar()
    # Le abre: el hombre ya está en la puerta de recepción.
    calle();visitor(.62,x=1.98)
    pics['n1-reja-l']=lluvia(render(CAMS[2]),CAMS[2],12);limpiar()
    # No le abre: la acera vacía y la hoja dentro del patio.
    calle();box(-.44,.012,5.72,.26,.011,.34,(192,182,150),"paper")
    pics['n1-reja-r']=lluvia(render(CAMS[1]),CAMS[1],13);limpiar()
    # g_farola: la luz de la reja muere; la lluvia se parte sobre algo que no se ve.
    calle();farola_apagada();suelo_seco(-.15,2.9,.33)
    hueco=(-.15,2.9,.36,1.12)
    pics['g-farola']=lluvia(render(CAMS[1]),CAMS[1],21,paraguas=hueco,densidad=1700);limpiar()
    # Luz de emergencia: patio vacío y dos huellas hundidas junto a la reja.
    calle();farola_apagada();LIGHTS.append(((1.9,2.6,.55),(.80,.92,1.0),26.0))
    huella(-.5,7.55,True);huella(-.22,7.5,False)
    pics['g-farola-l']=lluvia(render(CAMS[1]),CAMS[1],22);limpiar()
    # Quedarse a oscuras escuchando: más lejos de la ventana, el hueco sigue ahí.
    calle();farola_apagada();suelo_seco(-.15,2.9,.33)
    cam=((-1.05,1.42,-1.25),(-.1,1.25,7),60)
    pics['g-farola-r']=lluvia(render(cam),cam,23,paraguas=hueco,densidad=1700,fuera=1.25);limpiar()
    return pics

def make():
    build()
    # Celular personal al lado del registro. El teléfono rojo es una línea interna.
    box(-1.12,.896,-2.40,.16,.021,.26,(49,52,49))
    box(-1.105,.918,-2.38,.13,.004,.20,(98,126,116),"crt")
    chair,window,yard=[render(cam) for cam in CAMS]
    radio=render(((-1.23,1.32,-3.11),(-1.37,1.05,-2.14),55))
    phone=render(((-.86,1.45,-2.98),(-1.04,.92,-2.29),38))
    
    total=len(FACES);visitor(8.87);arrival=render(CAMS[0]);
    # La reja sigue cerrada. El único cambio dentro del patio es la hoja.
    del FACES[total:]
    visitor(8.87,con_hoja=False)
    box(-.44,.012,5.72,.26,.011,.34,(192,182,150),"paper")
    inside=render(CAMS[1])
    del FACES[total:]
    extra=escenas_reja_y_farola()
    for name,pic in {'intro-1':chair,'n1-0':radio,'n1-0-l':radio,'n1-0-r':chair,
        'n1-4':arrival,'n1-4-l':window,'n1-4-r':inside,
        'g-madre':phone,'g-madre-l':phone,'g-madre-r':phone,**extra}.items():
        pic.save(ASSETS/('escena-'+name+'.webp'),lossless=True)
    sheet=Image.new("RGB",(1120,1200),"#121b1c");d=ImageDraw.Draw(sheet)
    d.text((38,24),"SANTA LUCÍA   /   NOCHE 1",font=font(19,True),fill="#b4b496")
    d.text((36,54),"Recepción y patio",font=font(40,True),fill="#ede6cc")
    tiles=[(floorplan(),"Plano de cámaras"),(chair,"1   Desde la silla del guardia"),(window,"2   Junto a la ventana"),(yard,"3   Desde el patio hacia recepción"),(chair,"Antes del ruido en la reja"),(arrival,"Después del ruido en la reja")]
    for i,(im,label) in enumerate(tiles):
        x=38+(i%2)*536;y=127+(i//2)*350
        d.text((x,y),label,font=font(18,True),fill="#dedbc3")
        w,h=510,302
        sheet.paste(im.resize((w,h),Image.Resampling.NEAREST),(x,y+30))
    sheet.save(OUT/'recepcion-y-patio.png')
if __name__=="__main__":make()

