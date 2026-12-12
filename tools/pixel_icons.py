# 도트 아이콘 생성기: 32×32 픽셀을 4배로 키워 한 장의 시트(assets/pixel-icons.webp)로 만든다.
# 실제 그림 시트가 올라오면 content.js가 그쪽을 우선한다. 실행: python3 tools/pixel_icons.py
from PIL import Image, ImageDraw
import math, sys, json

N = 32
def hx(s): s=s.lstrip('#'); return tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
def sh(c,f):  # f<1 어둡게, f>1 밝게
    if f<1: return tuple(int(v*f) for v in c[:3])+(255,)
    return tuple(int(v+(255-v)*(f-1)) for v in c[:3])+(255,)

class Ic:
    def __init__(s): s.im=Image.new('RGBA',(N,N),(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    def el(s,cx,cy,rx,ry,c): s.d.ellipse([round(cx-rx),round(cy-ry),round(cx+rx)-1,round(cy+ry)-1],fill=c)
    def rc(s,x0,y0,x1,y1,c): s.d.rectangle([x0,y0,x1,y1],fill=c)
    def po(s,pts,c): s.d.polygon(pts,fill=c)
    def px(s,x,y,c):
        x,y=int(round(x)),int(round(y))
        if 0<=x<N and 0<=y<N: s.im.putpixel((x,y),c)
    def ln(s,pts,c,w=1): s.d.line(pts,fill=c,width=w)
    # 그림자: 불투명 영역의 오른쪽 아래 가장자리를 어둡게, 왼쪽 위를 밝게
    def shade(s):
        a=s.im.load(); src=s.im.copy().load()
        for y in range(N):
            for x in range(N):
                c=src[x,y]
                if c[3]==0: continue
                br=(x+1<N and src[x+1,y][3]==0) or (y+1<N and src[x,y+1][3]==0)
                tl=(x>0 and src[x-1,y][3]==0) or (y>0 and src[x,y-1][3]==0)
                if br: a[x,y]=sh(c,.78)
                elif tl: a[x,y]=sh(c,1.18)
        return s
    def outline(s):
        a=s.im.load(); src=s.im.copy().load()
        for y in range(N):
            for x in range(N):
                if src[x,y][3]: continue
                nb=[src[x+dx,y+dy] for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+dx<N and 0<=y+dy<N and src[x+dx,y+dy][3]]
                if nb:
                    c=nb[0]; d=sh(c,.38); w=hx('#3a2418')
                    a[x,y]=tuple((d[i]+w[i])//2 for i in range(3))+(255,)
        return s

W=hx('#fbf4e4'); CREAM=hx('#f2e2bd'); CRUST=hx('#d9a055'); CRUSTD=hx('#b9783a'); STEAM=hx('#ffffff')
LEAF=hx('#5fa046'); LEAFD=hx('#3f7a32'); STEM=hx('#7a5a32')

# ─── 그릇·접시 같은 바탕 ───
def bowl(liquid, bowlc=hx('#e9e0cf'), band=hx('#5d86b5'), garn=()):
    i=Ic()
    i.el(16,15,13,5,sh(bowlc,.85))                 # 안쪽 벽
    i.po([(3,15),(29,15),(25,25),(7,25)],bowlc)    # 몸통
    i.el(16,25,9,2,bowlc)
    i.rc(5,19,27,20,band)                          # 띠 장식
    i.el(16,15,11,3.6,liquid)                      # 국물
    i.el(13,14,4,1.2,sh(liquid,1.25))
    for x,y,c in garn: i.px(x,y,c); i.px(x+1,y,c)
    i.shade()
    i.el(16,15,11,3.6,liquid); i.el(13,14,4,1.2,sh(liquid,1.25))
    for x,y,c in garn: i.px(x,y,c); i.px(x+1,y,c)
    return i

def plate(i=None, rim=W):
    i=i or Ic()
    i.el(16,22,14,6,sh(rim,.9)); i.el(16,21.5,14,5.5,rim); i.el(16,21.5,10,3.6,sh(rim,.95))
    return i

def fish_on(i,body,belly,y=18,x=16,length=20,fried=False):
    i.el(x-2,y,length/2-2,4.2,body)
    i.po([(x+length/2-4,y),(x+length/2+3,y-5),(x+length/2+3,y+5)],sh(body,.9))
    i.el(x-2,y+1.5,length/2-4,1.8,belly)
    if fried:
        for k in range(-7,5,3): i.px(x+k,y-2,sh(body,1.3)); i.px(x+k+1,y+1,sh(body,.8))
    else:
        i.px(x-length/2+3,y-1,hx('#222222')); i.ln([(x-length/2+6,y-3),(x-length/2+6,y+2)],sh(body,.75))

def pie_base(filling, lattice=True, crumble=False, lid=False):
    i=Ic()
    i.el(16,22,14,6,CRUSTD); i.rc(2,17,29,22,CRUSTD); i.el(16,17,14,5.5,CRUST)
    i.el(16,17,11,4,filling)
    if lattice:
        for k in (-6,0,6): i.ln([(16+k-3,13),(16+k+3,21)],CRUST,2)
        for k in (-6,0,6): i.ln([(16+k+3,13),(16+k-3,21)],sh(CRUST,1.1),1)
    if crumble:
        for (x,y) in [(9,15),(13,14),(18,15),(22,16),(11,18),(16,18),(20,19),(14,16),(24,18)]: i.el(x,y,1.6,1.2,hx('#e6c07a'))
    i.ln([(4,18),(28,18)],sh(CRUST,.9))
    i.shade()
    if lattice:
        i.el(16,17,11,4,filling); i.el(13,16,3,1,sh(filling,1.4))
        for x in (10,16,22): i.ln([(x,13),(x,21)],hx('#f0cf8a'),2)
        for y in (15,19): i.ln([(6,y),(26,y)],hx('#f0cf8a'),1)
    if lid:
        i.el(16,17,11,4,hx('#e2b265'))
        for x in (12,16,20): i.ln([(x,15),(x+1,19)],CRUSTD)
        i.el(12,15,3,1,hx('#f2d08a'))
    return i

def jar(contents, lid=hx('#c85a3c'), label=W, crystals=False):
    i=Ic()
    i.rc(8,9,24,28,hx('#dfeef0')); i.el(16,28,8,2,hx('#dfeef0'))
    i.rc(9,12,23,27,contents); i.el(16,27,7,2,contents)
    if crystals:
        for x,y in [(11,14),(15,16),(19,14),(13,20),(18,21),(21,18),(11,24),(16,25)]: i.px(x,y,sh(contents,1.5))
    i.rc(7,5,25,9,lid); i.rc(8,4,24,5,sh(lid,1.2))
    i.rc(10,17,22,22,label); i.ln([(12,19),(20,19)],sh(lid,.9)); i.ln([(13,21),(19,21)],hx('#9a8a70'))
    i.shade(); i.rc(10,13,11,25,hx('#ffffff')); i.rc(10,13,10,25,sh(hx('#ffffff'),1))
    return i

def teacup(tea, cup=W, band=hx('#6aa06a')):
    i=Ic()
    i.el(16,26,13,3.5,sh(cup,.9))                         # 받침
    i.po([(5,12),(25,12),(22,24),(8,24)],cup)
    i.ln([(25,15),(28,15),(28,20),(24,21)],cup,2)
    i.rc(6,15,24,16,band)
    i.el(15,12,10,3,tea); i.el(12,11.5,3,1,sh(tea,1.3))
    i.shade(); i.el(15,12,10,3,tea); i.el(12,11.5,3,1,sh(tea,1.3))
    for y,x in ((5,12),(4,13),(6,17),(5,18),(3,17)): i.px(x,y,hx('#e8e8e8'))
    return i

def pudding(body, top=hx('#f2e2bd'), drip=True):
    i=plate()
    i.el(16,16,9,8,body); i.rc(7,16,25,21,body); i.el(16,21,9,2.5,body)
    if drip:
        i.el(16,10,7,3,top)
        for x,h in ((10,4),(14,6),(19,5),(22,3)): i.rc(x,10,x+1,10+h,top)
    i.px(16,7,hx('#2f6d2a')); i.px(17,7,hx('#c22d2d'))
    i.shade(); return i

def sandwich():
    i=plate()
    i.po([(4,18),(28,18),(16,8)],hx('#f3e6c4'))
    i.ln([(5,19),(27,19)],hx('#8bc46a'),2); i.ln([(6,21),(26,21)],hx('#f3e6c4'),2)
    for x in (8,13,18,23): i.px(x,19,hx('#cfe9b8'))
    i.shade(); return i

# ─── 채소·과일 ───
def leaves(i,x,y,n=3,c=LEAF,spread=4):
    for k in range(n):
        a=-math.pi/2+(k-(n-1)/2)*.6
        i.ln([(x,y),(x+math.cos(a)*spread,y+math.sin(a)*spread*1.6)],c,2)

def root(body, tip=None, w=5):
    i=Ic(); leaves(i,16,9,4,LEAF,4)
    i.po([(16-w,10),(16+w,10),(17,28),(15,28)],body); i.el(16,11,w,2.5,body)
    for y in (15,19,23): i.px(14,y,sh(body,.8)); i.px(18,y+1,sh(body,.8))
    i.shade(); return i

def round_fruit(c, leaf=True, crease=False, blush=None, rx=10, ry=10, cy=18):
    i=Ic(); i.el(16,cy,rx,ry,c)
    if blush: i.el(19,cy+3,5,4,blush)
    if crease: i.ln([(16,cy-ry+2),(14,cy+3)],sh(c,.8))
    i.shade(); i.el(12,cy-4,2.5,2,sh(c,1.45))
    i.ln([(16,cy-ry),(17,cy-ry-3)],STEM,2)
    if leaf: i.el(21,cy-ry-1,4,2,LEAF); i.ln([(18,cy-ry-1),(24,cy-ry-1)],LEAFD)
    return i

def sapling(fruitc):
    i=Ic()
    i.po([(9,22),(23,22),(21,29),(11,29)],hx('#b8874d'))        # 뿌리 감싼 삼베
    i.ln([(10,24),(22,24)],hx('#8f6436')); i.el(16,22,7,2,hx('#6b4a2a'))
    i.ln([(16,22),(16,8)],STEM,2); i.ln([(16,14),(11,10)],STEM); i.ln([(16,12),(21,8)],STEM)
    for x,y in ((10,9),(21,7),(16,6),(13,13),(20,12)): i.el(x,y,3,2,LEAF)
    i.el(12,16,2,2,fruitc); i.el(20,15,2,2,fruitc)
    i.shade(); return i

def cherry():
    i=Ic(); c=hx('#c8243a')
    i.ln([(11,19),(17,6)],STEM,1); i.ln([(21,20),(17,6)],STEM,1)
    i.el(11,22,6,6,c); i.el(21,23,6,6,sh(c,.9))
    i.el(20,6,4,2,LEAF)
    i.shade(); i.px(9,20,sh(c,1.6)); i.px(19,21,sh(c,1.6)); return i

def leafy(c, frill=True):
    i=Ic()
    for k,(x,y,r) in enumerate([(10,16,8),(22,16,8),(16,12,8),(16,20,9)]): i.el(x,y,r,r*.9,sh(c,1-.06*k))
    if frill:
        for a in range(0,360,30):
            x=16+math.cos(math.radians(a))*12; y=16+math.sin(math.radians(a))*10; i.el(x,y,2,2,c)
    i.ln([(16,26),(16,12)],sh(c,1.45)); i.ln([(16,20),(10,14)],sh(c,1.45)); i.ln([(16,20),(22,14)],sh(c,1.45))
    i.shade(); return i

def cabbage(c):
    i=Ic(); i.el(16,17,12,11,c)
    for r in (9,6,3): i.el(16,17,r+1,r,sh(c,1.1 if r%2 else .9))
    i.ln([(6,14),(12,20)],sh(c,1.4)); i.ln([(26,14),(20,20)],sh(c,1.4))
    i.shade(); return i

def pods():
    i=Ic(); c=hx('#5aa83f')
    for k,dx in enumerate((-7,0,7)):
        i.ln([(16+dx-2,6),(16+dx+2,27)],sh(c,1-.08*k),4)
        for y in (11,16,21): i.px(16+dx,y,sh(c,1.35))
    i.shade(); return i

def asparagus():
    i=Ic(); c=hx('#7fb24a')
    for k,dx in enumerate((-6,-2,2,6)):
        i.ln([(16+dx,7+k%2*2),(16+dx//2,28)],c,3)
        i.el(16+dx,7+k%2*2,2,2.4,hx('#8a5aa0'))
    i.rc(9,20,23,22,hx('#c84a3a'))
    i.shade(); return i

def long_veg(c, crook=False, dots=False):
    i=Ic()
    if crook:
        i.el(19,20,7,8,c); i.ln([(18,14),(12,7),(9,7)],c,5); i.el(8,7,2,2,hx('#5a7a32'))
    else:
        i.po([(4,21),(11,28),(28,11),(21,4)],c); i.el(7.5,24.5,5,5,c); i.el(24.5,7.5,5,5,c); i.el(26,6,1.5,1.5,hx('#b9c86a'))
    if dots:
        for x,y in ((10,21),(14,18),(18,14),(21,11),(13,22),(19,17),(9,18),(22,14)): i.px(x,y,sh(c,1.5))
    i.shade()
    if dots: i.ln([(9,19),(19,9)],sh(c,1.35))
    return i

def artichoke():
    i=Ic(); c=hx('#7aa862'); d=hx('#4e7a40')
    i.rc(14,25,18,29,hx('#6a8a4a'))
    i.el(16,16,11,10,c)
    i.shade()
    # 비늘: 아래 줄부터 겹쳐 그린 뾰족한 잎, 테두리를 진하게
    for y,ks,w in ((22,(-6,0,6),4),(17,(-8,-3,2,7),4),(12,(-5,0,5),4),(8,(-2,2),3)):
        for k in ks:
            x=16+k+(1 if y==17 else 0)
            i.po([(x-w,y+3),(x+w,y+3),(x,y-3)],sh(c,1.08))
            i.ln([(x-w,y+3),(x,y-3),(x+w,y+3)],d)
            i.px(x,y-3,hx('#9a5a8a')); i.px(x,y-2,hx('#b87aa8'))
    return i

def broccoli():
    i=Ic(); c=hx('#3f8a3a')
    i.po([(13,16),(19,16),(18,28),(14,28)],hx('#8cbf5a'))
    for x,y,r in ((10,13,5),(16,9,6),(22,13,5),(13,16,4),(19,16,4)): i.el(x,y,r,r,c)
    i.shade()
    for x,y in ((9,11),(15,7),(21,11),(17,10),(12,14)): i.px(x,y,sh(c,1.5))
    return i

def radish():
    i=Ic(); c=hx('#d8394a'); leaves(i,16,11,3,LEAF,4)
    i.ln([(16,25),(17,30)],W,2); i.el(16,18,9,8,c)
    i.shade(); i.el(12,15,2.5,2,sh(c,1.45)); i.el(16,25,3,1.5,sh(W,.95)); return i

def fig():
    i=Ic(); c=hx('#6a3b6e')
    i.el(16,20,9,8,c); i.po([(10,17),(22,17),(17,8),(15,8)],c)
    i.ln([(16,8),(16,5)],hx('#6b8a3a'),2)
    i.shade(); i.el(12,17,2,2,sh(c,1.5)); return i

# ─── 접시 위 요리 ───
def pile(colors, base=W, n=9, seed=1):
    i=plate(rim=base); import random; r=random.Random(seed)
    for k in range(n):
        c=colors[k%len(colors)]; i.el(9+r.random()*14,13+r.random()*7,3,2.4,c)
    i.shade(); return i

def omelet(speck):
    i=plate(); y=hx('#f4cf4a')
    i.el(16,18,11,5,y); i.rc(5,18,27,19,y)
    for x,yy in ((10,16),(14,15),(19,17),(22,16),(16,18)): i.px(x,yy,speck)
    i.shade(); return i

def steak():
    i=plate(); c=hx('#f08a5a')
    i.el(16,18,10,5,c)
    for k in (-5,0,5): i.ln([(16+k-1,14),(16+k+2,22)],hx('#fbd2bc'))
    i.el(22,15,2.5,2,hx('#f2e270')); i.el(9,16,2,1.5,LEAF)
    i.shade(); return i

def fritters():
    i=plate(); c=hx('#e0a63a')
    for x,y in ((10,18),(17,16),(22,20),(14,21)): i.el(x,y,5,3.5,c); i.el(x,y-1,3,1.5,sh(c,1.25))
    i.shade(); return i

def fish_plate(body, belly, fried=False, garnish=hx('#f2e270'), board=False):
    i=Ic()
    if board: i.rc(3,14,29,26,hx('#a8743f')); i.ln([(3,20),(29,20)],hx('#8f5f30'))
    else: plate(i)
    fish_on(i,body,belly,18,16,20,fried)
    if garnish and not board: i.el(9,22,2,1.5,garnish); i.px(23,23,LEAF); i.px(24,22,LEAF)
    i.shade(); return i

def fish_and_chips():
    i=Ic()
    i.po([(4,12),(28,12),(24,28),(8,28)],hx('#f3ead2'))      # 신문지 꼬깔
    i.ln([(6,16),(26,16)],hx('#a89a80')); i.ln([(7,20),(25,20)],hx('#a89a80'))
    for x in (8,11,14,17,20,23): i.rc(x,4+(x%3),x+1,13,hx('#f2c14a'))
    i.el(16,11,7,3,hx('#d6922e'))
    i.shade(); return i

def kedgeree():
    i=pile([hx('#f0c85a'),hx('#e8b84a'),hx('#f4d878')],n=12,seed=3)
    for x in (12,20): i.el(x,16,3,2.5,W); i.el(x,16,1.5,1.2,hx('#f4b830'))
    i.px(16,14,LEAF); i.px(9,18,LEAF); return i

def ramekin(top, base=hx('#f0ebe0'), band=hx('#c85a5a')):
    i=Ic(); i.rc(7,14,25,26,base); i.el(16,26,9,2,base); i.rc(7,17,25,18,band)
    i.el(16,14,9,3,top); i.el(16,13,6,1.5,hx('#f6e48a'))
    i.shade(); return i

def trifle(layers):
    i=Ic()
    i.po([(7,6),(25,6),(21,20),(11,20)],hx('#e4f0f2'))
    ys=[6,10,13,16]
    for (y0,c) in zip(ys,layers): i.po([(7+(y0-6)*.3,y0),(25-(y0-6)*.3,y0),(25-(y0+4-6)*.3,min(y0+4,20)),(7+(y0+4-6)*.3,min(y0+4,20))],c)
    i.ln([(16,20),(16,26)],hx('#e4f0f2'),2); i.el(16,27,6,1.5,hx('#e4f0f2'))
    i.el(16,5,5,2,W); i.el(16,3,1.5,1.5,hx('#c22d3a'))
    i.shade(); return i

def honey_cake():
    i=plate(); c=hx('#e3b25a')
    i.po([(6,20),(26,20),(26,13),(10,9)],c); i.po([(10,9),(26,13),(22,9)],sh(c,1.2))
    for y in (15,17): i.ln([(7,y),(26,y)],hx('#a8662a'))
    for x,h in ((12,3),(17,5),(22,3)): i.rc(x,11,x+1,11+h,hx('#f0a820'))
    i.shade(); return i

def bread_loaf():
    i=Ic(); c=hx('#c98a42')
    i.el(16,18,12,7,c); i.rc(4,18,28,24,c)
    for x in (10,16,22): i.ln([(x-2,14),(x+2,19)],sh(c,1.35),2)
    i.el(25,10,2,3,hx('#7a9a3a')); i.ln([(24,8),(26,14)],hx('#d9b860'))
    i.shade(); return i

def radish_butter():
    i=plate(); r=hx('#d8394a')
    for x in (11,17): i.el(x,17,4,4,r); i.el(x,20,2,1,W)
    i.rc(19,17,26,21,hx('#f4e08a')); i.px(9,13,LEAF); i.px(10,12,LEAF); i.px(16,13,LEAF)
    i.shade(); return i

def dip():
    i=bowl(hx('#e6dfb0'),bowlc=hx('#d8c8a8'),band=hx('#8a6a4a'))
    i.ln([(22,12),(27,5)],hx('#d6a050'),3); i.ln([(9,12),(5,6)],hx('#d6a050'),3)
    i.px(16,14,LEAF); i.px(18,15,LEAF); return i

def seeds_bowl():
    i=bowl(hx('#5a4a3a'),bowlc=hx('#c9a06a'),band=hx('#8a6a4a'),garn=[(x,y,hx('#e8dcc0')) for x,y in ((10,14),(14,15),(18,13),(21,15),(15,13),(12,16),(19,16))])
    return i

def violet_sugar():
    i=plate(rim=hx('#f4eef8'))
    for x,y in ((10,17),(16,15),(22,18),(14,20),(19,20)):
        for dx,dy in ((-2,0),(2,0),(0,-2),(0,2)): i.el(x+dx,y+dy,1.6,1.6,hx('#9a6ac8'))
        i.px(x,y,hx('#f4e06a'))
    i.shade()
    for x,y in ((9,15),(17,13),(23,16),(13,19)): i.px(x,y,W)
    return i

def jellied_eel():
    i=bowl(hx('#c8d0b0'),bowlc=hx('#e9e0cf'),band=hx('#5d86b5'))
    for x in (11,16,21): i.rc(x-2,12,x+1,15,hx('#9aa88a')); i.px(x-1,13,hx('#e8f0e0'))
    return i

def ratatouille():
    return pile([hx('#d8402a'),hx('#f2c02a'),hx('#6a3a7a'),hx('#5aa040')],n=11,seed=5)

# ─── 화면용 아이콘 ───
def ui_clock():
    i=Ic(); i.el(16,17,12,12,hx('#e0b04a')); i.el(16,17,10,10,W)
    for a in range(0,360,90):
        i.px(round(16+math.cos(math.radians(a))*8),round(17+math.sin(math.radians(a))*8),hx('#7a5a3a'))
    i.ln([(16,17),(16,10)],hx('#3a2a1a'),2); i.ln([(16,17),(21,17)],hx('#3a2a1a'),2)
    i.rc(14,3,18,5,hx('#e0b04a')); i.outline(); return i
def ui_check():
    i=Ic(); i.el(16,16,13,13,hx('#6aa84f')); i.ln([(9,16),(14,21),(23,10)],W,4); i.shade(); i.outline(); return i
def ui_cross():
    i=Ic(); i.el(16,16,13,13,hx('#d0574e')); i.ln([(10,10),(22,22)],W,4); i.ln([(22,10),(10,22)],W,4); i.shade(); i.outline(); return i
def ui_question():
    i=Ic(); i.rc(4,4,27,27,hx('#d9ccad')); i.rc(6,6,25,25,hx('#e6dcc2'))
    i.ln([(11,11),(13,8),(19,8),(21,11),(21,13),(16,17),(16,20)],hx('#7a6c4f'),3); i.rc(15,23,17,25,hx('#7a6c4f'))
    i.outline(); return i
def ui_book():
    i=Ic(); i.rc(5,5,27,27,hx('#8a3a3a')); i.rc(8,7,26,25,hx('#f4ead2')); i.rc(5,5,8,27,hx('#6a2a2a'))
    for y in (11,14,17,20): i.ln([(11,y),(23,y)],hx('#b8a888'))
    i.rc(19,3,21,10,hx('#e0b04a')); i.shade(); i.outline(); return i
def ui_cutlery():
    i=Ic(); i.el(16,17,12,12,W); i.el(16,17,8,8,sh(W,.92))
    i.ln([(5,4),(5,28)],hx('#9aa0a8'),2); i.ln([(3,4),(3,10)],hx('#9aa0a8')); i.ln([(7,4),(7,10)],hx('#9aa0a8'))
    i.ln([(27,4),(27,28)],hx('#9aa0a8'),2); i.el(27,8,2,4,hx('#9aa0a8'))
    i.shade(); i.outline(); return i
def ui_energy():
    i=Ic(); i.po([(18,3),(8,18),(15,18),(12,29),(24,13),(17,13),(21,3)],hx('#f2c02a')); i.shade(); i.outline(); return i
def ui_heart():
    i=Ic(); c=hx('#e0525a'); i.el(11,12,6,6,c); i.el(21,12,6,6,c); i.po([(5,14),(27,14),(16,27)],c); i.shade(); i.px(9,10,W); i.px(10,9,W); i.outline(); return i

ICONS = {
 # 작물·과일·묘목
 'parsnip': lambda: root(hx('#f0e2b0')),
 'kale': lambda: leafy(hx('#3f7a42')),
 'green_bean': pods,
 'asparagus': asparagus,
 'radish': radish,
 'red_cabbage': lambda: cabbage(hx('#7a3a7a')),
 'summer_squash': lambda: long_veg(hx('#f0c83a'),crook=True),
 'cucumber': lambda: long_veg(hx('#4a8a3a'),dots=True),
 'artichoke': artichoke,
 'broccoli': broccoli,
 'cherry': cherry,
 'apricot': lambda: round_fruit(hx('#f2a23a'),blush=hx('#f08a3a')),
 'peach': lambda: round_fruit(hx('#f7b08a'),crease=True,blush=hx('#ee7a6a')),
 'plum': lambda: round_fruit(hx('#6a3a8a'),rx=9,ry=10),
 'fig': fig,
 'cherry_sapling': lambda: sapling(hx('#c8243a')), 'apricot_sapling': lambda: sapling(hx('#f2a23a')),
 'peach_sapling': lambda: sapling(hx('#f7a08a')), 'plum_sapling': lambda: sapling(hx('#6a3a8a')),
 'fig_sapling': lambda: sapling(hx('#6a3b6e')),
 # 생선 요리
 'fish_soup': lambda: bowl(hx('#e8d8a8'),garn=[(11,14,hx('#f0f0e8')),(18,15,hx('#f0f0e8')),(14,13,LEAF),(20,13,hx('#e08a3a'))]),
 'fish_cake': lambda: fritters(),
 'carp_stew': lambda: bowl(hx('#b8642a'),bowlc=hx('#9a5a30'),band=hx('#6a3a1a'),garn=[(11,14,hx('#e8d8c0')),(17,15,hx('#e8d8c0')),(14,13,LEAF),(21,14,hx('#e0a03a'))]),
 'loach_soup': lambda: bowl(hx('#9a7a3a'),bowlc=hx('#5a4a3a'),band=hx('#8a6a4a'),garn=[(11,14,hx('#4a5a3a')),(16,13,LEAF),(20,15,hx('#4a5a3a'))]),
 'fish_and_chips': fish_and_chips,
 'fish_chowder': lambda: bowl(hx('#f2ead2'),garn=[(11,14,hx('#f0c050')),(16,15,hx('#f0a0a0')),(20,13,LEAF)]),
 'kedgeree': kedgeree,
 'trout_meuniere': lambda: fish_plate(hx('#c89a5a'),hx('#f0d8a8')),
 'smoked_trout': lambda: fish_plate(hx('#a8622a'),hx('#d89050'),board=True),
 'catfish_fry': lambda: fish_plate(hx('#d8963a'),hx('#f0c060'),fried=True),
 'jellied_eel': jellied_eel,
 'eel_pie': lambda: pie_base(hx('#a8743a'),lattice=False,lid=True),
 'grilled_sweetfish': lambda: fish_plate(hx('#9aa8a0'),hx('#e8e0c8')),
 'salmon_steak': steak,
 'fried_smelt': lambda: (lambda i:(fish_on(i,hx('#d8963a'),hx('#f0c060'),14,15,14,True),i.shade(),i)[2])(plate()),
 'crayfish_bisque': lambda: bowl(hx('#e07a4a'),garn=[(12,14,hx('#f4e8d0')),(18,13,LEAF),(20,15,hx('#f4e8d0'))]),
 'char_meuniere': lambda: fish_plate(hx('#c8783a'),hx('#f0b888')),
 'potted_shrimp': lambda: ramekin(hx('#f0a07a')),
 # 식사·채소 요리
 'ratatouille': ratatouille,
 'buttered_sprouts': lambda: pile([hx('#6aa84a'),hx('#8ac85a'),hx('#f4e08a')],n=10,seed=7),
 'spring_salad': lambda: pile([hx('#7ac04a'),hx('#e8708a'),hx('#f4e06a'),hx('#5aa040')],n=12,seed=9),
 'wheat_porridge': lambda: bowl(hx('#efe0b8'),bowlc=hx('#c9a06a'),band=hx('#8a6a4a'),garn=[(15,14,hx('#e0a03a')),(18,15,hx('#c8243a'))]),
 'roasted_seeds': seeds_bowl,
 'truffle_omelet': lambda: omelet(hx('#2a2a2a')),
 'bracken_saute': lambda: pile([hx('#5a8a3a'),hx('#7aa84a'),hx('#4a7030')],n=11,seed=11),
 'roast_parsnip': lambda: pile([hx('#e8c070'),hx('#d8a050'),hx('#f0d898')],n=8,seed=13),
 'kale_soup': lambda: bowl(hx('#e8dcb0'),garn=[(11,14,hx('#3f7a42')),(15,13,hx('#3f7a42')),(19,15,hx('#e8c070')),(21,13,hx('#3f7a42'))]),
 'green_bean_saute': lambda: (lambda i:([i.ln([(8+k*3,14+(k%2)),(12+k*3,21-(k%2))],hx('#5aa83f'),2) for k in range(5)],i.shade(),i)[2])(plate()),
 'radish_butter': radish_butter,
 'red_cabbage_braise': lambda: bowl(hx('#8a3a6a'),garn=[(11,14,hx('#c87aa8')),(16,13,hx('#c87aa8')),(20,15,hx('#c87aa8'))]),
 'squash_fritters': fritters,
 'artichoke_dip': dip,
 'broccoli_soup': lambda: bowl(hx('#8ab85a'),garn=[(12,14,W),(18,13,hx('#3f8a3a')),(20,15,W)]),
 'asparagus_soup': lambda: bowl(hx('#b8d07a'),garn=[(12,14,W),(17,13,hx('#7fb24a')),(20,15,hx('#8a5aa0'))]),
 'cucumber_sandwich': sandwich,
 'hop_bread': bread_loaf,
 # 디저트·저장식
 'cranberry_sauce': lambda: jar(hx('#b8203a')),
 'apricot_jam': lambda: jar(hx('#f2a23a'),lid=hx('#5a8a4a')),
 'violet_sugar': violet_sugar,
 'raspberry_trifle': lambda: trifle([hx('#f4e8d0'),hx('#e04a6a'),hx('#f4d88a'),hx('#c83a5a')]),
 'mint_tea': lambda: teacup(hx('#a8c86a')),
 'blackberry_crumble': lambda: pie_base(hx('#4a2a5a'),lattice=False,crumble=True),
 'honey_cake': honey_cake,
 'cherry_pie': lambda: pie_base(hx('#b8203a')),
 'peach_melba': lambda: trifle([hx('#f7c0a0'),hx('#f4ecd8'),hx('#e04a6a'),hx('#f7b08a')]),
 'plum_pudding': lambda: pudding(hx('#5a3020')),
 'fig_pudding': lambda: pudding(hx('#6a3b4e'),top=hx('#e8c890')),
 # 화면 아이콘
 'ui_clock': ui_clock, 'ui_check': ui_check, 'ui_cross': ui_cross, 'ui_question': ui_question,
 'ui_book': ui_book, 'ui_cutlery': ui_cutlery, 'ui_energy': ui_energy, 'ui_heart': ui_heart,
}


# ─── 무기 ───
def w_rake():
    i=Ic(); i.ln([(6,27),(22,9)],hx('#a8743f'),3)
    i.po([(17,6),(28,6),(29,9),(18,9)],hx('#9aa0a8'))
    for x in (18,21,24,27): i.ln([(x,9),(x+1,14)],hx('#7a8088'),1)
    i.shade(); return i
def w_club():
    i=Ic(); c=hx('#9a6a3a')
    i.ln([(7,27),(14,19)],hx('#7a5230'),3); i.po([(12,18),(17,13),(28,4),(30,8),(20,21)],c)
    for x,y in ((20,12),(24,9),(22,15)): i.px(x,y,sh(c,.7))
    i.shade(); return i
def w_spade():
    i=Ic(); i.ln([(9,24),(20,8)],hx('#a8743f'),3); i.ln([(7,26),(10,29)],hx('#a8743f'),3)
    i.po([(18,10),(26,3),(30,7),(23,14)],hx('#a8b0b8')); i.ln([(19,10),(24,5)],hx('#d8e0e8'))
    i.shade(); return i
def w_pestle():
    i=Ic(); c=hx('#a8a098')
    i.ln([(8,25),(20,12)],c,6); i.el(22,10,6,6,c); i.el(7,26,3,3,c)
    for x,y in ((14,18),(19,13),(23,8)): i.px(x,y,sh(c,.75))
    i.shade(); return i
def w_cane():
    i=Ic(); i.ln([(9,29),(21,8)],hx('#2a2a2a'),2)
    i.el(22,6,4,4,hx('#e0b04a')); i.px(22,6,hx('#7a2a3a')); i.px(21,5,hx('#fff0a0'))
    i.ln([(8,29),(10,29)],hx('#c0a050'),2)
    i.shade(); return i
ICONS.update({'w_rake':w_rake,'w_club':w_club,'w_spade':w_spade,'w_pestle':w_pestle,'w_cane':w_cane})

# ─── 새 목장 산물 ───
def egg(c, spots=None):
    i=Ic(); i.el(16,17,8,10,c)
    if spots:
        for x,y in ((13,13),(18,16),(14,20),(19,22)): i.px(x,y,spots)
    i.shade(); i.el(13,12,2,3,sh(c,1.3)); return i
def feather():
    i=Ic(); c=hx('#f4f1e6')
    i.po([(8,26),(20,6),(25,9),(12,27)],c); i.ln([(7,28),(23,7)],hx('#c8b898'),1)
    for k in range(4): i.ln([(13+k*3,19-k*3),(17+k*3,20-k*3)],sh(c,.9))
    i.shade(); return i
def fluff(c, tie=None):
    i=Ic()
    for x,y,r in ((12,18,6),(20,17,6),(16,13,6),(16,21,6),(10,13,4),(23,13,4)): i.el(x,y,r,r*.9,c)
    if tie: i.rc(13,24,19,26,tie)
    i.shade()
    for x,y in ((13,15),(18,12),(21,19)): i.px(x,y,sh(c,1.1))
    return i
def bottle(milk, cap):
    i=Ic(); i.rc(11,10,21,27,hx('#e6f0f4')); i.rc(12,14,20,26,milk); i.rc(13,5,19,10,hx('#e6f0f4'))
    i.rc(12,3,20,6,cap); i.rc(12,18,20,22,hx('#f4e8c8')); i.shade(); i.rc(13,13,13,25,hx('#ffffff')); return i
def cheese(c):
    i=Ic(); i.po([(5,22),(27,22),(27,14),(12,8)],c); i.po([(12,8),(27,14),(22,9)],sh(c,1.15))
    for x,y in ((10,18),(16,16),(21,19),(24,15)): i.el(x,y,1.5,1.2,sh(c,.8))
    i.shade(); return i
ICONS.update({'duck_egg':lambda: egg(hx('#d8e8e0'),hx('#a8c0b4')),'duck_feather':feather,'rabbit_wool':lambda: fluff(hx('#f6f2ec')),
  'rabbit_foot':lambda: fluff(hx('#e8ddd0'),hx('#c8243a')),'goat_milk':lambda: bottle(hx('#fbf8f0'),hx('#8a7a62')),
  'large_goat_milk':lambda: bottle(hx('#fff6e0'),hx('#e0b04a')),'goat_cheese':lambda: cheese(hx('#f4eedd'))})

# ─── 새 물고기 · 통발 ───
def fish(body, belly, fin, L=11, H=5, spots=None, stripes=None, whisker=False):
    i=Ic(); cx=15
    i.po([(cx+L-2,16),(cx+L+5,16-H-1),(cx+L+5,16+H+1)],fin)          # 꼬리
    i.po([(cx-2,16-H),(cx+4,16-H-4),(cx+7,16-H)],fin)                # 등지느러미
    i.el(cx,16,L,H,body); i.el(cx-1,17.5,L-2,H*.45,belly)
    if stripes:
        for k in range(-L+4,L-2,4): i.ln([(cx+k,16-H+1),(cx+k+1,16+H-2)],stripes)
    if spots:
        for k in range(-L+5,L-3,3): i.px(cx+k,15-(k%2),spots)
    i.shade(); i.px(cx-L+3,15,hx('#1a1a1a')); i.px(cx-L+3,14,hx('#ffffff'))
    if whisker: i.ln([(cx-L+1,18),(cx-L-3,21)],hx('#3a2a1a'))
    return i
def snail():
    i=Ic(); c=hx('#5a6a4a'); i.po([(8,24),(14,8),(20,24)],c)
    for y in (12,16,20): i.ln([(10+(y-12)//3,y),(18-(y-12)//3,y+1)],sh(c,1.35))
    i.shade(); return i
def mussel():
    i=Ic(); c=hx('#3a3e58'); i.el(16,16,10,6,c); i.ln([(7,16),(25,15)],sh(c,1.6)); i.el(13,13,4,1.5,sh(c,1.4)); i.shade(); return i
def trap():
    i=Ic(); w=hx('#a8743f')
    i.rc(6,10,26,26,hx('#c9a06a')); 
    for x in range(8,26,4): i.ln([(x,10),(x,26)],w)
    for y in range(12,26,4): i.ln([(6,y),(26,y)],w)
    i.el(16,10,10,3,hx('#8a5a30')); i.ln([(16,2),(16,8)],hx('#d8c8a0'),1)
    i.shade(); return i
ICONS.update({
 'tench': lambda: fish(hx('#5e7a3a'),hx('#c8b860'),hx('#4a5e2c'),10,6),
 'bream': lambda: fish(hx('#b8a070'),hx('#e8dcb8'),hx('#8a7650'),9,7),
 'pike': lambda: fish(hx('#6a8a4a'),hx('#e0e0b0'),hx('#4a6a3a'),13,4,spots=hx('#e8e0a0')),
 'grayling': lambda: fish(hx('#8a90a0'),hx('#dcdce8'),hx('#a05a8a'),11,4,spots=hx('#3a3a4a')),
 'minnow': lambda: fish(hx('#a0a890'),hx('#e8e8d8'),hx('#7a8a70'),7,3),
 'sea_trout': lambda: fish(hx('#9aa8b8'),hx('#eef0f4'),hx('#6a7a8a'),12,5,spots=hx('#2a2a3a')),
 'sturgeon': lambda: fish(hx('#6a6a62'),hx('#c8c8b8'),hx('#4a4a44'),13,4,stripes=hx('#8a8a7a'),whisker=True),
 'rainbow_trout': lambda: fish(hx('#8aa070'),hx('#f0c8c8'),hx('#6a7a5a'),11,5,stripes=hx('#e07a8a')),
 'burbot': lambda: fish(hx('#7a6a3a'),hx('#c8b888'),hx('#5a4a2a'),13,4,spots=hx('#4a3a1a'),whisker=True),
 'chub': lambda: fish(hx('#7a8a8a'),hx('#e0e0d0'),hx('#c87a4a'),10,5),
 'snail': snail, 'mussel': mussel, 'fish_trap': trap})

ids=list(ICONS); n=math.ceil(math.sqrt(len(ids))); S=4; cell=N*S
sheet=Image.new('RGBA',(n*cell,n*cell),(0,0,0,0))
for k,id in enumerate(ids):
    ic=ICONS[id]()
    if not id.startswith('ui_'): ic.outline()
    sheet.paste(ic.im.resize((cell,cell),Image.NEAREST),((k%n)*cell,(k//n)*cell))
sheet.save('assets/pixel-icons.webp',lossless=True)
if '--preview' in sys.argv:
    bg=Image.new('RGBA',sheet.size,(250,244,228,255)); bg.alpha_composite(sheet); bg.save('/tmp/pixel-icons-preview.png')
print(n, ' '.join(ids))
