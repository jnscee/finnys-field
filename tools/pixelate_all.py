# 게임의 아이템 그림을 전부 32×32 도트로 바꾼다. 원본은 git 기록(46c8191)에 있다.
# 사용: python3 tools/pixelate_all.py   (원본에서 다시 만들려면 먼저 git checkout 46c8191 -- assets/<파일>)
import glob, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from pixelate import pixelate_cell
A='assets/'; CELL=128
def sheet(name, cols, rows, only=None, colors=24):
    im=Image.open(A+name).convert('RGBA'); cw=im.size[0]/cols; ch=im.size[1]/rows
    out=Image.new('RGBA',(cols*CELL,rows*CELL),(0,0,0,0))
    for r in range(rows):
        for c in range(cols):
            cell=im.crop((round(c*cw),round(r*ch),round((c+1)*cw),round((r+1)*ch)))
            k=r*cols+c
            if only is None or k in only: cell=pixelate_cell(cell,colors).resize((CELL,CELL),Image.NEAREST)
            else: cell=cell.resize((CELL,CELL),Image.LANCZOS)
            out.paste(cell,(c*CELL,r*CELL))
    out.save(A+name,lossless=True); print('ok',name,out.size)
for name,(c,r) in {'kitchen-goods.webp':(5,5),'kitchen-goods-2.webp':(6,6),'garden-goods.webp':(6,6),'orchard-goods-2.webp':(4,4),
                   'orchard-items.webp':(2,2),'estate-goods.webp':(3,3),'tools-items.webp':(4,3)}.items(): sheet(name,c,r)
for f in sorted(glob.glob(A+'crop-*.webp'))+[A+'white-strawberry.webp']: sheet(os.path.basename(f),2,2,only={0,1})
for f in sorted(glob.glob(A+'item-*.webp')): sheet(os.path.basename(f),1,1)
