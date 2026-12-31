# Dibuja el atlas de rótulos de la combi (texturas/rotulos.png y .json). Requiere Pillow.
import json,os
from PIL import Image,ImageDraw,ImageFont
AQ=os.path.dirname(os.path.abspath(__file__));os.makedirs(AQ+'/texturas',exist_ok=True)
F='/System/Library/Fonts/Supplemental/Impact.ttf';W=2048
VERDE,TINTA,ROJO,AMBAR,BLANCO='#0f7a5a','#2b2430','#e0322f','#ffc46b','#fffdf6'
def rot(lineas,color,px,esp=1.12):
    f=ImageFont.truetype(F,px);w=max(f.getbbox(l)[2] for l in lineas)+16;h=int(px*esp*len(lineas))+16
    im=Image.new('RGBA',(w,h),color+'00');d=ImageDraw.Draw(im)
    for i,l in enumerate(lineas):d.text((w/2,8+px*esp*(i+.5)),l,font=f,fill=color,anchor='mm')
    return im
def placa():
    im=Image.new('RGBA',(360,190),BLANCO);d=ImageDraw.Draw(im)
    d.rectangle((0,0,360,42),fill=VERDE);d.text((180,21),'CHIAPAS',font=ImageFont.truetype(F,32),fill=BLANCO,anchor='mm')
    d.text((180,115),'POZ-0L',font=ImageFont.truetype(F,104),fill=TINTA,anchor='mm');return im
R={'colectivo_b':rot(['COLECTIVO'],BLANCO,220),'colectivo_n':rot(['COLECTIVO'],TINTA,220),'r48':rot(['R-48'],TINTA,190),
'num':rot(['48'],TINTA,260),'cuidado':rot(['¡PRECAUCIÓN! PARADAS CONTINUAS'],ROJO,110),'centro':rot(['CENTRO'],AMBAR,190),
'l1':rot(['5a NORTE','CRUZ ROJA','CALVARIO','SAN ROQUE'],AMBAR,100),'l2':rot(['ISSSTE','UNACH','PREPA 2 Y 7','M. CENTRO'],AMBAR,100),'placa':placa()}
at=Image.new('RGBA',(W,W),(255,255,255,0));x=y=fila=0;J={}
for k,im in sorted(R.items(),key=lambda q:-q[1].height):
    if x+im.width>W:x=0;y+=fila+12;fila=0
    at.paste(im,(x,y));J[k]=dict(u0=x/W,u1=(x+im.width)/W,v0=1-(y+im.height)/W,v1=1-y/W,asp=im.width/im.height);x+=im.width+12;fila=max(fila,im.height)
H=1024 if y+fila<=1024 else W
if H==1024:
    at=at.crop((0,0,W,1024))
    for r in J.values():r['v0']=1-(1-r['v0'])*2;r['v1']=1-(1-r['v1'])*2
at.save(AQ+'/texturas/rotulos.png',optimize=True);json.dump(J,open(AQ+'/texturas/rotulos.json','w'),indent=1);print(at.size)
# números editables: el juego arma con esta tira el número del techo y el R-## (celdas de 100x176: 0-9, R, -)
def tira(t,px=200):
    f=ImageFont.truetype(F,px);im=Image.new('RGBA',(100*len(t),176),(255,255,255,0));d=ImageDraw.Draw(im)
    for i,c in enumerate(t):d.text((100*i+50,88 if c!='-' else 100),c,font=f,fill='#ffffff',anchor='mm')
    return im
tira('0123456789R-').save(AQ+'/texturas/digitos.png',optimize=True)
def fijo(t,n,w,h):
    f=ImageFont.truetype(F,int(h*1.08));im=Image.new('RGBA',(w,h),TINTA+'00');ImageDraw.Draw(im).text((w/2,h/2),t,font=f,fill=TINTA,anchor='mm');im.save(AQ+'/texturas/'+n)
fijo('48','numero.png',512,352);fijo('R-48','ruta.png',512,176)
