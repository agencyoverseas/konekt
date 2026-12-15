# Refait le mot du logo fourni (KONECKT -> KONEKT) et le sous-titre. Usage : python3 design/brand/make-emblem.py "RENCONTRES D'AFFAIRES" sortie.png
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, sys
src='design/brand/logo-source.png'
im=Image.open(src).convert('RGBA')
a=np.array(im)
H,W=a.shape[:2]
cx,cy=624,598
yy,xx=np.mgrid[0:H,0:W]
d=np.hypot(xx-cx,yy-cy)
mask=(yy>=728)&(yy<=912)
a[mask]=0
base=Image.fromarray(a)

def text_layer(txt,font,fill_top,fill_bot,shear=0.0,size=(W,260)):
    lay=Image.new('L',size,0)
    dr=ImageDraw.Draw(lay)
    dr.text((size[0]//2,size[1]//2),txt,font=font,fill=255,anchor='mm')
    if shear:
        lay=lay.transform(size,Image.AFFINE,(1,shear,-shear*size[1]/2,0,1,0),resample=Image.BICUBIC)
    grad=Image.new('RGBA',size)
    g=np.zeros((size[1],size[0],4),np.uint8)
    for i in range(size[1]):
        t=i/size[1]
        g[i,:,:3]=[int(fill_top[k]*(1-t)+fill_bot[k]*t) for k in range(3)]
    g[:,:,3]=np.array(lay)
    return Image.fromarray(g)

LIME=(166,230,40); LIME2=(110,190,20)
SIL=(255,255,255); SIL2=(170,174,178)
f=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-BlackItalic.otf',150)
# word: KONEK silver + T lime
word='KONEK'
tmp=ImageDraw.Draw(Image.new('L',(10,10)))
w1=tmp.textlength(word,font=f); w2=tmp.textlength('T',font=f)
total=w1+w2
L=Image.new('RGBA',(W,260))
silver=text_layer(word,f,SIL,SIL2,size=(int(w1)+60,260))
lime=text_layer('T',f,LIME,LIME2,size=(int(w2)+60,260))
x0=int(cx-total/2)
L.alpha_composite(silver,(x0-30,0))
L.alpha_composite(lime,(int(x0+w1)-30,0))
bb=L.getbbox(); word_img=L.crop(bb); tw_=840; th_=word_img.height
word_img=word_img.resize((tw_,int(th_*1.0)),Image.LANCZOS)
L=Image.new('RGBA',(W,260)); L.alpha_composite(word_img,(int(cx-tw_/2), 130-th_//2))
# shadow
sh=Image.new('RGBA',L.size,(0,0,0,0)); sa=np.array(L)[:,:,3]
shn=np.zeros((260,W,4),np.uint8); shn[:,:,3]=(sa*0.7).astype(np.uint8)
sh=Image.fromarray(shn).filter(ImageFilter.GaussianBlur(4))
out=base.copy()
ty=785-130
out.alpha_composite(sh,(4,ty+5)); out.alpha_composite(L,(0,ty))
# tagline
tag=sys.argv[1] if len(sys.argv)>1 else "RENCONTRES D'AFFAIRES"
ft=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',40)
dr=ImageDraw.Draw(out)
spaced=' '.join(tag).replace('   ','  ')
# letter spacing manual
def draw_spaced(dr,center,y,txt,font,track,fill):
    widths=[dr.textlength(c,font=font) for c in txt]
    tw=sum(widths)+track*(len(txt)-1)
    x=center-tw/2
    for c,wc in zip(txt,widths):
        dr.text((x,y),c,font=font,fill=fill,anchor='lm'); x+=wc+track
    return tw
tw=draw_spaced(dr,cx,878,tag,ft,7,(235,235,235,255))
gap=22
dr.rounded_rectangle((cx-tw/2-gap-70,875,cx-tw/2-gap,881),3,fill=LIME+(255,))
dr.rounded_rectangle((cx+tw/2+gap,875,cx+tw/2+gap+70,881),3,fill=LIME+(255,))
out.save(sys.argv[2] if len(sys.argv)>2 else '/tmp/logo/emblem.png')
