# 아이템 그림을 진짜 32×32 도트로 바꾼다: 칸마다 32×32로 줄이고 색을 줄인 뒤 4배(128px)로 키운다.
# 사용: python3 tools/pixelate.py 파일.webp 칸수 출력.webp [색수]
import sys
from PIL import Image
def pixelate_cell(cell, colors=20, grid=32):
    cell=cell.convert('RGBA')
    small=cell.resize((grid,grid),Image.BOX)
    a=small.getchannel('A').point(lambda v:255 if v>110 else 0)
    rgb=Image.new('RGB',small.size,(0,0,0)); rgb.paste(small.convert('RGB'),mask=a)
    q=rgb.quantize(colors=colors,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA')
    q.putalpha(a)
    return q
def convert(src,n,dst,colors=20,grid=32,scale=4):
    im=Image.open(src).convert('RGBA'); c=im.size[0]/n; cell=grid*scale
    out=Image.new('RGBA',(n*cell,n*cell),(0,0,0,0))
    for y in range(n):
        for x in range(n):
            sm=pixelate_cell(im.crop((round(x*c),round(y*c),round((x+1)*c),round((y+1)*c))),colors,grid)
            out.paste(sm.resize((cell,cell),Image.NEAREST),(x*cell,y*cell))
    out.save(dst,lossless=True); return out
if __name__=='__main__':
    convert(sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]) if len(sys.argv)>4 else 20)
