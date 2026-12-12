# 목장 동물 도트 스프라이트(4×3칸, 칸마다 32×32 도트를 8배로 = 256px).
# 칸 순서: 0~7 걷기(아래·위·왼쪽·오른쪽 × 2걸음), 8~11 멈춤(아래·위·왼쪽·오른쪽, 고개 숙여 풀 뜯기).
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import importlib.util
_spec=importlib.util.spec_from_file_location('pi_lib',os.path.join(os.path.dirname(__file__),'pixel_icons.py'))
sys.argv=[sys.argv[0]]
from pixel_icons import Ic, hx, sh
from PIL import Image

def quad(view, step, graze, body, belly, head, ear, leg, size=1.0, horns=None, snout=None, tail=None, long_ear=False, curly=False, low=0):
    i=Ic(); s=size; by=19+low; g=2 if graze else 0
    if view=='side':
        # 다리
        for k,(x,ph) in enumerate(((11,0),(14,1),(20,0),(23,1))):
            off = (1 if (step+ph)%2 else -1) if step is not None else 0
            i.ln([(x,by+3),(x+off,28)],leg,2)
        i.el(17,by,9*s,5.5*s,body); i.el(17,by+2,7*s,2.5*s,belly)
        hx_,hy=8,by-6+g*2
        i.el(hx_,hy,4.5*s,4*s,head)
        if snout: i.el(hx_-3,hy+2,2.5,2,snout); i.px(hx_-4,hy+2,sh(snout,.6))
        if long_ear: i.ln([(hx_+1,hy-3),(hx_+3,hy-10)],ear,2); i.ln([(hx_+3,hy-3),(hx_+5,hy-9)],sh(ear,.9),2)
        else: i.el(hx_+3,hy-3,2,1.5,ear)
        if horns: i.ln([(hx_+1,hy-4),(hx_+4,hy-7),(hx_+6,hy-6)],horns,1)
        if tail=='curl': i.ln([(26,by-2),(28,by-4),(27,by-5)],sh(body,.8),1)
        elif tail=='puff': i.el(26,by-1,2,2,(255,255,255,255))
        elif tail: i.ln([(26,by-1),(28,by-3)],tail,2)
        i.px(hx_-2,hy-1,hx('#1a1a1a'))
        if curly:
            for x,y in ((13,by-3),(17,by-4),(21,by-3),(15,by),(19,by)): i.px(x,y,sh(body,1.2))
    elif view=='front':
        for x in (12,20):
            off=(1 if step==1 else 0) if step is not None else 0
            i.ln([(x,by+2),(x,27-off)],leg,2)
        i.el(16,by,8*s,6*s,body)
        hy=by-6+g*2
        i.el(16,hy,5*s,4.5*s,head)
        if long_ear: i.ln([(13,hy-3),(12,hy-11)],ear,2); i.ln([(19,hy-3),(20,hy-11)],ear,2)
        else: i.el(11,hy-3,2,1.5,ear); i.el(21,hy-3,2,1.5,ear)
        if horns: i.ln([(13,hy-4),(11,hy-8)],horns,1); i.ln([(19,hy-4),(21,hy-8)],horns,1)
        if snout: i.el(16,hy+2,2.5,1.8,snout); i.px(15,hy+2,sh(snout,.6)); i.px(17,hy+2,sh(snout,.6))
        i.px(14,hy-1,hx('#1a1a1a')); i.px(18,hy-1,hx('#1a1a1a'))
    else:  # back
        for x in (12,20):
            off=(1 if step==1 else 0) if step is not None else 0
            i.ln([(x,by+2),(x,27-off)],leg,2)
        i.el(16,by,8*s,6.5*s,body)
        hy=by-7
        i.el(16,hy,4.5*s,4*s,sh(head,.95))
        if long_ear: i.ln([(13,hy-3),(12,hy-11)],ear,2); i.ln([(19,hy-3),(20,hy-11)],ear,2)
        else: i.el(11,hy-2,2,1.5,ear); i.el(21,hy-2,2,1.5,ear)
        if horns: i.ln([(13,hy-4),(11,hy-8)],horns,1); i.ln([(19,hy-4),(21,hy-8)],horns,1)
        if tail=='curl': i.ln([(16,by+3),(17,by+1),(16,by)],sh(body,.8),1)
        elif tail=='puff': i.el(16,by+3,2,2,(255,255,255,255))
        elif tail: i.ln([(16,by+4),(16,by+6)],tail,2)
    i.shade(); i.outline(); return i

def duck(view, step, graze):
    i=Ic(); W=hx('#f4f1e6'); O=hx('#f0a030'); by=20
    if view=='side':
        foot=(1 if step else -1) if step is not None else 0
        i.ln([(14,by+4),(14+foot,27)],O,2); i.ln([(18,by+4),(18-foot,27)],O,2)
        i.el(17,by,8,5,W); i.po([(23,by-2),(28,by-5),(26,by+1)],W)
        hy=by-7+(4 if graze else 0); i.ln([(11,by-2),(10,hy+2)],W,3); i.el(10,hy,3.5,3.5,W)
        i.po([(7,hy),(3,hy+1),(7,hy+2)],O); i.px(9,hy-1,hx('#1a1a1a'))
        i.ln([(14,by-1),(21,by+1)],sh(W,.88))
    elif view=='front':
        i.ln([(14,by+4),(14,27)],O,2); i.ln([(18,by+4),(18,27)],O,2)
        i.el(16,by,7,5.5,W); hy=by-7+(4 if graze else 0); i.el(16,hy,3.5,3.5,W)
        i.el(16,hy+2,2,1.2,O); i.px(15,hy-1,hx('#1a1a1a')); i.px(17,hy-1,hx('#1a1a1a'))
    else:
        i.ln([(14,by+4),(14,27)],O,2); i.ln([(18,by+4),(18,27)],O,2)
        i.el(16,by,7,6,W); i.el(16,by-7,3.5,3.5,W); i.po([(14,by+4),(18,by+4),(16,by+7)],W)
    i.shade(); i.outline(); return i

KINDS={
 'rabbit': lambda v,st,g: quad(v,st,g,hx('#e8ddd0'),hx('#fbf6ee'),hx('#e8ddd0'),hx('#e8c4c4'),hx('#d8cbbb'),.85,tail='puff',long_ear=True,low=4),
 'goat':   lambda v,st,g: quad(v,st,g,hx('#d8cdb8'),hx('#efe6d4'),hx('#d8cdb8'),hx('#c8b8a0'),hx('#8a7a62'),1.0,horns=hx('#8a7a6a'),tail=hx('#c8b8a0')),
 'pig':    lambda v,st,g: quad(v,st,g,hx('#f0b2ae'),hx('#f6cac6'),hx('#f0b2ae'),hx('#e09a96'),hx('#d0928e'),1.0,snout=hx('#e49490'),tail='curl'),
 'duck':   duck,
}
def sheet(kind, out):
    S=8; cell=32*S; im=Image.new('RGBA',(4*cell,3*cell),(0,0,0,0)); f=KINDS[kind]
    views=['front','back','side','side']
    frames=[]
    for d in range(4):
        for st in (0,1): frames.append((views[d],st,False,d==3))
    for d in range(4): frames.append((views[d],None,True,d==3))
    for k,(v,st,g,flip) in enumerate(frames):
        ic=f(v,st,g).im
        if flip: ic=ic.transpose(Image.FLIP_LEFT_RIGHT)
        im.paste(ic.resize((cell,cell),Image.NEAREST),((k%4)*cell,(k//4)*cell))
    im.save(out,lossless=True)
if __name__=='__main__':
    for k in KINDS: sheet(k,f'assets/{k}.webp'); print('ok',k)
