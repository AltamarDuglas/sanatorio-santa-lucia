"""Maqueta canónica del Sanatorio Santa Lucía. Coordenadas en metros: X, altura, fondo."""
from pathlib import Path
import argparse
import json
from math import cos, sin, pi
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
FACES = []
HANDSET = []
CAMS = [((-1.28,1.55,-3.62),(-.36,1.32,1.7),68),
        ((-.8,1.57,-.39),(.08,1.30,7),57)]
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
    wall(-3.83,0,-5,.18,3.55,5);wall(3.65,0,-5,.18,3.55,5);wall(-3.8,0,-5,3.75,3.55,.16);wall(1.10,0,-5,2.70,3.55,.16);wall(-.05,2.44,-5,1.15,1.11,.16)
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
    box(1.93,.004,.55,.57,.025,.32,black)
    for x in np.arange(1.95,2.5,.07):box(x,.031,.56,.03,.013,.30,iron)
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
    first_handset=len(FACES)
    box(-.43,1.00,-2.16,.47,.09,.13,(148,47,33))
    HANDSET.extend(FACES[first_handset:])
    for dx in range(3):
        for dz in range(3):
            box(-.32+dx*.047,1.004,-2.242+dz*.032,.031,.012,.023,(203,169,120))
    first_caps=len(FACES)
    for x in [-.42,-.056]:box(x,1.048,-2.18,.084,.095,.16,(142,48,37))
    HANDSET.extend(FACES[first_caps:])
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

def unit(v):return v/np.linalg.norm(v)
LIGHTS=[((-.12,1.27,-1.73),(1,.72,.38),2.6),((-2,1.33,-2.63),(.28,.60,.60),.68),
        ((-1.38,2.20,7.87),(1,.69,.36),5.5),((2.28,2.9,.75),(.76,.83,.82),4.0)]
def render(camera):
    pos,target,fov=camera
    pos=np.array(pos);forward=unit(np.array(target)-pos);right=unit(np.cross([0,1,0],forward));up=np.cross(forward,right)
    W,H=600,434; foc=W/2/np.tan(np.deg2rad(fov)/2)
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
                pat-=.22*np.exp(-np.maximum(Y,0)*2)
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
    yy,xx=np.mgrid[:H,:W];frame*=np.clip(1.09-.18*((xx-W/2)/(W/2))**2-.10*((yy-H/2)/(H/2))**2,.68,1)[:,:,None]
    dither=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]
    return Image.fromarray(np.uint8(np.clip(np.floor((frame+dither[:,:,None]*.37)/6)*6,0,255)))
def font(size,bold=False):
    return ImageFont.truetype("arialbd.ttf" if bold else "arial.ttf",size)
SIGN=Image.new("L",(160,30),225)
ImageDraw.Draw(SIGN).text((80,15),"RECEPCIÓN",font=font(20,True),anchor="mm",fill=48)

# Plantas conectadas por el corredor posterior y el núcleo de escaleras.
ZONES = {
    "Recepción": (-3.8,-5,3.8,0,0),
    "Patio": (-3.8,0,3.8,8.7,0),
    "Corredor": (-1.25,-17,1.25,-5,0),
    "Aseo": (1.25,-9.7,4.8,-5.4,0),
    "Montacamas": (-4.8,-16.8,-1.25,-13.25,0),
    "Taquillas": (-6,-13,-1.25,-7,0),
    "Archivo": (1.25,-17,7,-10,0),
    "Capilla": (7,-18,16,-8,0),
    "Escalera": (-1.25,-24,1.25,-17,0),
    "Pabellón": (-5.8,-29,5.8,-6,3.6),
    "Calderas": (-7,-24,-1.25,-16,-2.7),
    "Sector B": (1.25,-27,8.4,-15,-5.4),
}

def space(name, doors=(), height=3.2):
    x,z,X,Z,y=ZONES[name]
    box(x,y-.14,z,X-x,.14,Z-z,(105,106,94),"tile")
    for side,start,end in [("west",z,Z),("east",z,Z),("north",x,X),("south",x,X)]:
        def segment(a,b,bottom,tall):
            if b-a<.005:
                return
            if side in ("west","east"):
                box(x if side=="west" else X-.12,bottom,a,.12,tall,b-a,(103,113,99),"paint")
            else:
                box(a,bottom,z if side=="north" else Z-.12,b-a,tall,.12,(103,113,99),"paint")
        cursor=start
        for edge,a,b in sorted(doors,key=lambda opening:opening[1]):
            if edge==side:
                segment(cursor,a,y,height)
                segment(a,b,y+2.23,height-2.23)
                cursor=b
        segment(cursor,end,y,height)

def furniture(x,y,z,w,d):
    box(x,y+.78,z,w,.1,d,(98,72,52),"wood")
    for px in (x+.06,x+w-.12):
        for pz in (z+.06,z+d-.12):
            box(px,y,pz,.06,.78,.06,(65,72,68))

def bed(x,y,z,transverse=False):
    first_face=len(FACES)
    iron=(69,78,70)
    for px in (x,x+.88):
        for pz in (z,z+1.85):
            box(px,y,pz,.045,.76,.045,iron)
    for pz in (z,z+1.85):
        box(x,y+.73,pz,.92,.045,.045,iron)
        for px in np.arange(x+.13,x+.84,.14):
            box(px,y+.30,pz,.025,.43,.025,iron)
    box(x,y+.38,z,.92,.075,1.89,iron)
    box(x+.04,y+.45,z+.045,.84,.14,1.80,(170,168,147),"paper")
    box(x+.16,y+.59,z+.13,.60,.095,.32,(188,184,158),"paper")

    if transverse:
        for pts,_,_ in FACES[first_face:]:
            px=pts[:,0].copy()-x
            pts[:,0]=x+pts[:,2]-z
            pts[:,2]=z+px

def extension():
    space("Corredor",(("south",-.05,1.1),("north",-1.12,1.12),("west",-10.5,-9.3),
                      ("west",-16.1,-14.6),("east",-14.6,-13.3),("east",-8.9,-7.9)))
    space("Aseo",(("west",-8.9,-7.9),))
    space("Montacamas",(("east",-16.1,-14.6),))
    space("Taquillas",(("east",-10.5,-9.3),))
    space("Archivo",(("west",-14.6,-13.3),("east",-13.1,-11.8)))
    space("Capilla",(("west",-13.1,-11.8),))
    space("Pabellón",(("north",-1.12,1.12),))
    space("Calderas",(("east",-23.34,-22.16),))
    space("Sector B",(("west",-20.4,-19.2),))
    # Controles del corredor, aseo y cabina del montacamas.
    box(1.06,1.04,-11.6,.12,.57,.46,(65,82,75))
    for i in range(5):
        box(1.035,1.18,-11.53+i*.068,.041,.075,.045,(129,133,113))
    box(4.14,.74,-8.99,.48,.18,.84,(160,161,142),"tile")
    box(4.62,1.07,-9.09,.036,.85,1.04,(102,123,114),"glass")
    tapered(4.47,-8.55,.91,.08,.034,.034,(147,139,118),n=6)
    box(-4.61,0,-16.43,1.8,.11,2.36,(108,112,95))
    box(-4.54,0,-16.38,.11,2.31,2.25,(77,89,83))
    for z in (-16.42,-14.17):
        box(-4.54,0,z,1.7,2.31,.085,(77,89,83))
    box(-2.89,0,-16.39,.07,2.31,.57,(117,123,111))
    box(-2.89,0,-14.69,.07,2.31,.55,(117,123,111))
    box(-2.81,1.24,-14.37,.08,.21,.13,(57,65,60))
    # Three split flights and their landings in a common stairwell.
    box(-1.25,-.15,-19.4,2.5,.15,2.4,(98,102,89),"stone")
    box(-1.25,3.45,-29,2.5,.15,1.66,(98,102,89),"stone")
    box(-5.8,3.45,-30,11.6,.15,1.15,(98,102,89),"stone")
    box(-1.25,3.60,-30,2.5,.16,1.08,(98,102,89),"stone")
    flights=[(.02,-19.4,0,3.6,1.16,9.66),(-1.24,-19.3,0,-2.7,1.16,4.1),
             (.02,-23.4,-2.7,-5.4,1.16,-4.1)]
    for x,z,y,end,w,run in flights:
        for i in range(17):
            level=y+(end-y)*(i+1)/17
            tread=min(z-run*i/17,z-run*(i+1)/17)
            box(x,level-.19,tread,w,.19,abs(run)/17,(120,119,102),"stone")
            if i%4==0:
                box(x+.08,level,z-run*(i+1)/17,.045,.8,.045,(74,80,74))
        rail_x=x+.102
        for shift in (-.024,.024):
            face([(rail_x+shift,y+.76,z),(rail_x+shift,end+.76,z-run),
                  (rail_x+shift,end+.81,z-run),(rail_x+shift,y+.81,z)],(74,80,74))
        face([(rail_x-.024,y+.81,z),(rail_x+.024,y+.81,z),
              (rail_x+.024,end+.81,z-run),(rail_x-.024,end+.81,z-run)],(74,80,74))
    box(-1.25,-2.85,-24.0,2.5,.15,1.8,(98,102,89),"stone")
    box(-1.25,-5.55,-20.5,2.5,.15,1.6,(98,102,89),"stone")
    box(1.18,-2.19,-24,.07,2.19,4.95,(107,112,96),"paint")
    box(-1.25,-5.42,-19.17,2.5,2.70,.10,(103,111,96),"paint")
    # Pabellón con dos filas de quince y control junto a la cama 04.
    for i in range(15):
        z=-28.4+i*1.47
        for x in (-5.36,3.50):
            bed(x,3.6,z,transverse=True)
    box(-3.46,4.18,-23.81,.017,.10,.22,(140,119,71))
    furniture(-1.14,3.6,-24.2,2.25,.72)
    box(-.83,4.48,-24.12,.53,.45,.36,(66,73,63))
    box(-.79,4.54,-23.757,.45,.31,.013,(92,135,121),"crt")
    box(-5.57,4.72,-23.4,.05,1.05,2.14,(57,76,69),"paint")
    for i in range(7):
        x=-5.65+i*.61
        box(x,0,-12.65,.56,2.11,.52,(67,89,87),"paint")
        box(x+.41,1.03,-12.12,.035,.13,.04,(153,134,90))
    # Archivo y nave de la capilla.
    for x in (1.58,3.18,4.79):
        for z in (-16.67,-14.33):
            for y in (.29,.86,1.43,2.0):
                box(x,y,z,1.27,.055,.64,(78,85,79))
                for i in range(3):
                    box(x+.07+i*.39,y+.055,z+.08,.33,.31,.45,(131,109,74),"paper")
    furniture(5.35,0,-15.6,1.19,.71)
    for z in (-15,-13.6,-12.2,-10.8):
        for x in (7.68,12.26):
            furniture(x,-.36,z,2.55,.48)
            box(x,.43,z,2.55,.45,.07,(98,72,52),"wood")
    box(10.15,0,-17.44,2.7,.88,.93,(132,122,102),"stone")
    for i in range(31):
        tapered(10.34+(i%11)*.224,-17.20+(i//11)*.18,.89,.10,.029,.027,(207,178,125),n=5)
    box(13.65,0,-17.44,1.56,1.25,.8,(81,58,46),"wood")
    for i in range(9):
        tapered(13.79+i*.145,-17.2,1.21,.51+i*.10,.06,.06,(133,122,93),n=6)
    box(7.38,0,-17.26,1.39,2.43,.79,(77,60,49),"wood")
    # Calderas, generador y acceso al sector inundado.
    furniture(-6.65,-2.70,-19.32,1.52,.62)
    tapered(-5.05,-21.94,-2.68,1.78,1.04,1.04,(80,71,59),n=10)
    box(-5.58,-2.04,-21.0,1.06,.72,.14,(58,56,50),"rust")
    box(-4.21,-2.66,-17.92,1.54,1.1,.79,(82,94,71))
    for i in range(7):
        box(-4.12+i*.18,-2.44,-17.11,.05,.51,.04,(55,66,59))
    for z in (-22.55,-21.8,-20.9):
        box(-6.89,-.44,z,5.8,.12,.12,(112,82,51),"rust")
    box(1.3,-5.38,-20.39,.11,2.23,1.18,(60,74,68),"paint")
    box(1.27,-4.03,-20.16,.13,.19,.46,(52,64,65),"glass")
    for z in (-25.1,-22.8,-20.5,-18.2):
        bed(5.21,-5.4,z)
    face([(1.39,-4.8,-26.86),(8.24,-4.8,-26.86),(8.24,-4.8,-15.14),(1.39,-4.8,-15.14)],
         (85,103,101),"puddle")

def ellipsoid(center, radii, color, material="fur"):
    x,y,z=center
    rx,ry,rz=radii
    rings=[]
    for latitude in (-pi/3,0,pi/3):
        rings.append([(x+rx*cos(latitude)*cos(i*pi/4),y+ry*sin(latitude),
                       z+rz*cos(latitude)*sin(i*pi/4)) for i in range(8)])
    for i in range(8):
        j=(i+1)%8
        face([(x,y-ry,z),rings[0][i],rings[0][j]],color,material)
        face([(x,y+ry,z),rings[2][j],rings[2][i]],color,material)
        for k in range(2):
            a,b=rings[k:k+2]
            face([a[i],a[j],b[j],b[i]],color,material)

def cat(x,y,z):
    fur=(44,45,46)
    ellipsoid((x,y+.17,z),(.234,.137,.098),fur)
    ellipsoid((x+.159,y+.251,z),(.083,.087,.081),fur)
    ellipsoid((x+.218,y+.225,z),(.05,.03,.049),fur)
    for side in (-1,1):
        for dx in (-.137,.114):
            ellipsoid((x+dx,y+.068,z+side*.059),(.062,.067,.032),fur)
        zz=z+side*.057
        pts=[(x+.121,y+.292,zz-.029),(x+.209,y+.288,zz+.024),(x+.158,y+.406,zz)]
        face(pts,fur,"fur")
        face([pts[0],pts[2],(x+.137,y+.307,zz+side*.036)],(68,51,52),"fur")
        ellipsoid((x+.211,y+.267,z+side*.053),(.016,.012,.012),(157,137,63))
    ellipsoid((x-.251,y+.11,z-.032),(.141,.036,.035),fur)
    ellipsoid((x-.347,y+.08,z-.096),(.075,.028,.054),fur)
    ellipsoid((x+.123,y+.202,z),(.038,.070,.080),(96,56,40),"leather")
    ellipsoid((x+.159,y+.151,z+.074),(.025,.027,.012),(154,123,58),"metal")

def shoe(x,y,z):
    ellipsoid((x,y+.036,z),(.088,.038,.043),(136,44,38),"leather")
    ellipsoid((x-.038,y+.061,z),(.044,.047,.04),(138,45,34),"leather")
    box(x-.073,y+.052,z-.032,.057,.012,.065,(61,37,31),"leather")
    box(x-.007,y+.069,z-.041,.017,.012,.082,(162,54,38),"leather")

DESK = CAMS[0]
WINDOW = CAMS[1]
DOOR = ((2.49,1.48,2.37),(2.13,.75,.10),70)
GATE = ((.3,1.55,6.45),(-.18,.96,8.59),58)
REGISTER = ((-.96,1.56,-3.05),(-.77,.90,-2.29),44)
RADIO = ((-1.23,1.32,-3.11),(-1.37,1.05,-2.14),46)
PHONE = ((-.58,1.38,-2.99),(-.20,.98,-2.16),44)
CAT_CAM = ((1.28,1.13,1.49),(2.45,.20,.48),58)
DRAIN = ((2.46,1.45,.08),(2.10,.02,.68),50)
THRESHOLD = ((1.77,.93,1.08),(2.13,.04,.27),49)

def reception_props():
    # Glass is omitted from the window opening to keep the patio legible in the reference.
    for z in (-1.5,-2.55,-3.60):
        box(3.01,.44,z,.54,.095,.49,(82,69,48),"wood")
        box(3.49,.51,z,.065,.43,.49,(87,80,55),"wood")
        for x in (3.03,3.46):
            for dz in (.03,.39):
                box(x,0,z+dz,.055,.44,.055,(63,73,69))
    box(1.42,.005,.10,1.11,.013,.44,(81,68,53),"tile")
    box(1.78,.025,.42,.86,.017,.08,(98,82,64),"wood")
    tapered(2.84,.30,0,.055,.16,.22,(158,164,144),n=10)
    tapered(2.84,.30,.055,.007,.17,.17,(70,105,95),n=10)
    box(-.91,.921,-2.38,.22,.008,.29,(192,180,139),"paper")
    box(-.76,.934,-2.40,.013,.013,.19,(46,65,67))
    tapered(.12,-2.17,.90,.095,.05,.065,(166,157,133),n=8)

def cameras():
    return {
        "recepcion": (DESK,None),
        "radio": (RADIO,None),
        "monitor": (((-1.92,1.36,-3.26),(-2.12,1.20,-2.29),53),None),
        "gato": (CAT_CAM,"cat"),
        "ventana": (WINDOW,None),
        "reja-papel": (WINDOW,"paper-in-gate"),
        "reja-cerca": (GATE,"paper-on-street"),
        "desague": (DRAIN,"leaves"),
        "zapato": (THRESHOLD,"shoe"),
        "telefono": (PHONE,None),
        "registro": (REGISTER,None),
        "papel-alfeizar": (DESK,"paper-on-sill"),
        "desague-limpio": (DRAIN,None),
        "zapato-cajon": (((-2.30,1.23,-3.69),(-2.12,.57,-2.79),50),"shoe-in-drawer"),
        "telefono-descolgado": (PHONE,"off-hook"),
        "libro-rojo": (DESK,"red-book"),
        "termo-calderas": (((-5.10,-1.18,-18.13),(-5.79,-1.73,-19.02),53),"thermos"),
        "amanecer": (WINDOW,"dawn"),
        "puerta-patio": (DOOR,None),
        "pasillo": (((.69,1.62,-6.18),(.02,1.39,-16.8),67),None),
        "taquillas": (((-1.53,1.66,-9.67),(-4.74,1.48,-12.22),66),None),
        "aseo": (((2.13,1.60,-7.71),(4.33,1.18,-8.65),60),None),
        "montacamas": (((.49,1.64,-15.17),(-3.78,1.23,-15.3),63),None),
        "tablero-electrico": (((-.32,1.58,-11.03),(1.11,1.32,-11.38),43),None),
        "pabellon": (((-.06,5.22,-27.93),(1.0,4.64,-9.0),70),None),
        "cama-04": (((-.98,5.10,-25.05),(-4.34,4.23,-23.6),59),None),
        "archivo": (((1.60,1.60,-13.61),(6.9,1.34,-12.43),64),None),
        "capilla": (((8.05,1.61,-11.85),(11.62,1.28,-17.13),69),None),
        "calderas": (((-1.72,-1.10,-22.76),(-4.8,-1.43,-20.4),71),None),
        "sector-b": (((2.65,-3.71,-22.75),(6.8,-4.54,-22.8),66),None),
        "escalera-sector-b": (((.57,-1.17,-23.70),(.54,-4.63,-19.8),60),None),
    }

def scene_props(state):
    if state=="cat":
        cat(2.30,.034,.55)
    if state=="paper-in-gate":
        box(-.39,.74,8.49,.20,.25,.012,(211,199,172),"paper")
    if state=="paper-on-street":
        box(-.42,.012,8.91,.25,.011,.34,(200,188,164),"paper")
    if state=="leaves":
        for i in range(14):
            x=1.98+(i%5)*.102
            z=.54+(i//5)*.104
            face([(x,.048,z),(x+.082,.066,z+.026),(x+.043,.052,z+.09)],(111,82,52),"wood")
    if state=="shoe":
        shoe(2.12,.027,.285)


    if state=="paper-on-sill":
        box(-.65,.932,-.21,.26,.009,.18,(201,187,156),"paper")
    if state=="shoe-in-drawer":
        box(-2.42,.47,-3.01,.57,.025,.56,(90,65,45),"wood")
        for x in (-2.42,-1.89):
            box(x,.495,-3.01,.041,.13,.56,(97,64,40),"wood")
        box(-2.42,.495,-3.01,.57,.13,.054,(101,73,51),"wood")
        box(-2.36,.498,-2.93,.43,.022,.34,(169,153,116),"paper")
        shoe(-2.12,.523,-2.79)
    if state=="off-hook":
        moved={id(item) for item in HANDSET}
        FACES[:]=[item for item in FACES if id(item) not in moved]
        for pts,color,mat in HANDSET:
            face(pts+np.array([.06,-.098,-.23]),color,mat)
    if state=="red-book":
        box(-1.00,.944,-2.48,.45,.072,.37,(107,36,34),"leather")
        box(-.966,.957,-2.488,.404,.042,.011,(165,145,105),"paper")
    if state=="thermos":
        tapered(-5.83,-19.01,-1.82,.31,.078,.073,(115,112,95),n=10)
        tapered(-5.83,-19.01,-1.51,.07,.073,.059,(52,62,55),n=10)

def export_obj(path, faces):
    with path.open("w",encoding="utf-8") as stream:
        stream.write("# Santa Lucia — metros, Y arriba\n")
        index=1
        for pts,color,_ in faces:
            rgb=" ".join(f"{v/255:.4f}" for v in color)
            for x,y,z in pts:
                stream.write(f"v {x:.5f} {y:.5f} {z:.5f} {rgb}\n")
            stream.write("f "+" ".join(str(index+i) for i in range(len(pts)))+"\n")
            index+=len(pts)

def floorplan():
    sheet=Image.new("RGB",(960,690),"#1e292a")
    draw=ImageDraw.Draw(sheet)
    labels={"Recepción":(-78,-2),"Corredor":(-91,13),"Taquillas":(-66,-17),
            "Montacamas":(-64,12),"Aseo":(29,-13),"Archivo":(12,47),"Escalera":(51,15)}
    stair_extents=[(-24,-17),(-30,-19.4),(-24,-19.3),(-20.5,-18.9)]
    for index,(title,rooms) in enumerate([
        ("Planta baja",("Recepción","Patio","Corredor","Aseo","Montacamas","Taquillas","Archivo","Capilla","Escalera")),
        ("Planta alta",("Pabellón","Escalera")),
        ("Nivel −1",("Calderas","Escalera")),
        ("Nivel −2",("Sector B","Escalera")),
    ]):
        col,row=index%2,index//2
        left,top=col*480,row*345
        origin_y=(88,57,13,10)[index]
        def point(x,z):return left+202+x*7.8,top+origin_y-z*7.8
        draw.text((left+28,top+16),title,fill="#dedbc3",font=font(23,True))
        for name in rooms:
            x,z,X,Z,_=ZONES[name]
            if name=="Escalera":
                z,Z=stair_extents[index]
            box=(point(x,Z),point(X,z))
            draw.rectangle(box,fill="#4c6862" if name=="Escalera" else "#394c48",outline="#a5baae",width=2)
            px,py=point((x+X)/2,(z+Z)/2)
            if name in labels:
                dx,dy=labels[name]
                if name=="Escalera" and index==3:
                    dx,dy=-38,15
                draw.line([(px,py),(px+dx,py+dy)],fill="#a5baae")
                draw.text((px+dx+(4 if dx>0 else -4),py+dy),name,
                          anchor="lm" if dx>0 else "rm",fill="#ede6cc",font=font(15))
            else:
                draw.text((px,py-23 if name=="Pabellón" else py),name,anchor="mm",fill="#ede6cc",font=font(15))
        if index==0:
            for a,b in [((-.05,-5),(1.1,-5)),((-1.25,-10.5),(-1.25,-9.3)),
                        ((-1.25,-16.1),(-1.25,-14.6)),((1.25,-8.9),(1.25,-7.9)),
                        ((1.25,-14.6),(1.25,-13.3)),((7,-13.1),(7,-11.8)),
                        ((1.37,0),(2.62,0)),((-.92,8.7),(1.06,8.7))]:
                draw.line([point(*a),point(*b)],fill="#daa372",width=5)
        draw.line([(left+18,top+329),(left+462,top+329)],fill="#4c6862",width=1)
    sheet.save(OUT/"plano.png")

def make(only=()):
    FACES.clear()
    HANDSET.clear()
    build()
    reception_props()
    extension()
    box(-3.83,-.19,8.72,7.66,.18,2.58,(62,67,64),"paving")
    references=OUT/"camaras"
    references.mkdir(exist_ok=True)
    manifest=cameras()
    model=list(FACES)
    for name,(camera,state) in manifest.items():
        if only and name not in only:
            continue
        scene_props(state)
        local_lights=list(LIGHTS)
        if state=="dawn":
            LIGHTS.append(((2,5,6),(.81,.89,1),25.0))
        if name in {"sector-b","calderas","pabellon","archivo","capilla","pasillo","taquillas",
                    "termo-calderas","aseo","montacamas","tablero-electrico","cama-04","escalera-sector-b"}:
            pos,target,_=camera
            LIGHTS.append(((target[0],pos[1]+.8,target[2]),(.86,.83,.63),12.0))
        render(camera).save(references/f"{name}.png")
        LIGHTS[:]=local_lights
        FACES[:]=model
    if only:
        return
    floorplan()
    export_obj(OUT/"sanatorio.obj",model)
    cat(0,0,0)
    export_obj(OUT/"lazaro.obj",FACES[len(model):])
    FACES[:]=model
    (OUT/"camaras.json").write_text(json.dumps(
        {"unidades":"m","ejes":["x","altura","fondo"],"zonas":ZONES,
         "camaras":{name:{"posicion":camera[0],"mira":camera[1],"fovHorizontal":camera[2],"estado":state}
                    for name,(camera,state) in manifest.items()}},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    sheet=Image.new("RGB",(1254,((len(manifest)+5)//6)*170+55),"#1e292a")
    draw=ImageDraw.Draw(sheet)
    draw.text((15,13),"SANATORIO SANTA LUCÍA / CÁMARAS",font=font(21,True),fill="#dedbc3")
    for i,name in enumerate(manifest):
        x=8+i%6*208
        y=54+i//6*170
        with Image.open(references/f"{name}.png") as im:
            sheet.paste(im.resize((200,144)),(x,y))
        draw.text((x,y+147),name,font=font(13),fill="#dedbc3")
    sheet.save(OUT/"recepcion-y-patio.png")

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cameras",nargs="*",help="renderizar solo estas cámaras")
    make(parser.parse_args().cameras)
