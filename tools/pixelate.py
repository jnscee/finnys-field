# 아이템 그림을 진짜 32×32 도트로 바꾼다(외곽선 유지).
#  1) 칸을 32×32 블록으로 나눠 평균색을 구하되, 블록 안에 진한 선이 충분히 있으면 그 선 색을 쓴다.
#  2) 색 수를 줄인다.
#  3) 실루엣 둘레에 1도트 진한 외곽선을 다시 두른다.
#  4) 4배(128px)로 키운다.
# 사용: python3 tools/pixelate.py 원본.webp 칸수 출력.webp [색수]
import sys
import numpy as np
from PIL import Image
OUT=np.array([58,36,24])
def pixelate_cell(cell, colors=20, grid=32):
    a=np.asarray(cell.convert('RGBA').resize((grid*8,grid*8),Image.LANCZOS)).astype(float)
    b=a.reshape(grid,8,grid,8,4).transpose(0,2,1,3,4).reshape(grid,grid,64,4)
    alpha=b[...,3]; solid=alpha>128
    cover=solid.mean(-1)
    lum=b[...,:3]@[.299,.587,.114]
    res=np.zeros((grid,grid,4))
    for y in range(grid):
        for x in range(grid):
            s=solid[y,x]
            if cover[y,x]<.45: continue
            px=b[y,x][s]; L=lum[y,x][s]
            dark=L<np.percentile(lum[solid],18) if solid.any() else L<0
            if dark.mean()>.28:                      # 선이 지나가는 블록은 선 색으로
                c=px[dark][:,:3].mean(0)
            else:
                c=px[~dark][:,:3].mean(0) if (~dark).any() else px[:,:3].mean(0)
            res[y,x,:3]=c; res[y,x,3]=255
    im=Image.fromarray(res.astype(np.uint8),'RGBA')
    m=res[...,3]>0
    q=Image.fromarray(res[...,:3].astype(np.uint8)).quantize(colors=colors,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    q=np.asarray(q).copy()
    # 실루엣 가장자리 = 외곽선
    pad=np.pad(m,1)
    edge=m & ~(pad[:-2,1:-1]&pad[2:,1:-1]&pad[1:-1,:-2]&pad[1:-1,2:])
    q[edge]=(q[edge]*.12+OUT*.88).astype(np.uint8)
    out=np.zeros((grid,grid,4),np.uint8); out[...,:3]=q; out[...,3]=m*255
    return Image.fromarray(out,'RGBA')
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
