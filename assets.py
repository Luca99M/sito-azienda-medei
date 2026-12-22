import cv2,numpy as np,os,json,subprocess
from PIL import Image,ImageOps,ImageFilter
import potrace
O='/home/claude/orig/'; S='/home/claude/sito-azienda-medei/img/'; OUT='/home/claude/b3/out/'; os.makedirs(OUT+'img',exist_ok=True); os.makedirs(OUT+'video',exist_ok=True)
# logo
im=Image.open(O+'298.jpg').convert('L').resize((1024,1024),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)); m=np.array(im)<205
d=''; f=lambda p:f'{p.x/10.24:.1f} {p.y/10.24:.1f}'
for c in potrace.Bitmap(m).trace(turdsize=80,alphamax=0.9,opttolerance=0.8):
    d+='M'+f(c.start_point)
    for s in c.segments: d+=(f'L{f(s.c)}L{f(s.end_point)}' if s.is_corner else f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}')
    d+='Z'
open('m/logo.txt','w').write(d); print('logo',len(d))
# olivo: togli la fascia di nuvole
A=cv2.imread('m/alpha.png',0); g=cv2.cvtColor(cv2.imread(O+'117.jpg'),cv2.COLOR_BGR2GRAY); h,w=A.shape
yy,xx=np.mgrid[0:h,0:w]; X=xx/w;Y=yy/h
A[(Y<.60)&(g>88)]=0; A[(X>.69)&(X<.90)&(Y<.665)]=0   # Trevi resta nello sfondo
A[(X<.10)&(Y<.70)&(g>80)]=0
_,lab,st,_=cv2.connectedComponentsWithStats((A>60).astype(np.uint8),8); k=cv2.dilate((lab==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((9,9))); A=np.where(k>0,A,0).astype(np.uint8)
rgb=np.array(Image.open(O+'117.jpg').convert('RGB')).astype(int); fg=Image.fromarray(np.dstack([np.clip(rgb*np.where(Y<.6,.86,1)[...,None],0,255).astype(np.uint8),A]),'RGBA')
info={}
def save(name,im,ws,q=74,alpha=False):
    if not alpha: im=im.convert('RGB')
    W,H=im.size; got=[]
    for x in ws:
        if x>W: x=W
        if x in got: continue
        r=im.resize((x,round(H*x/W)),Image.LANCZOS); r.save(f'{OUT}img/{name}-{x}.webp',quality=q,method=5); got.append(x)
    c=im.convert('RGB').resize((1,1),Image.BOX).getpixel((0,0)); info[name]=dict(w=W,h=H,ws=got,c='#%02x%02x%02x'%c)
def op(p,box=None):
    i=ImageOps.exif_transpose(Image.open(p)); 
    if box: W,H=i.size; i=i.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)))
    return i
BIG=[480,800,1200,1800,2400]; MID=[400,700,1100,1500]; SM=[300,600,900]
save('olivo-trevi',op(O+'117.jpg'),[1100,2048],76); save('olivo-primo-piano',fg,[1100,2048],70,True)
T=[('raccolta-olive','109.jpg',None,BIG),('olivi-neve','126.webp',None,MID),('fioritura','130.jpeg',None,BIG),('fieno-trevi','51.jpg',None,BIG),('gregge-chiesa','79.jpg',None,BIG),
('gregge-noceto','36.jpg',None,MID),('noceto-autunno','116.jpg',None,BIG),('pecorino-valle','60.jpeg',(0,.12,1,.97),MID),('casaro-mani','53.jpg',(0,.47,1,.765),MID),('stagionatura','131.jpg',None,MID),
('stalla','129.jpeg',None,MID),('famiglia','122.jpg',None,BIG),('frantoio-olive','64.jpg',None,[400,800]),('torre-olivata','136.jpg',None,BIG),('oliveto-tramonto','32.jpeg',None,MID),
('mare-nebbia','123.jpg',None,BIG),('papaveri','151.jpg',None,MID),('legna-catasta','175.png',None,[400,831]),('legna-sega','176.png',None,[400,815]),('colline','104.jpg',None,BIG),('olivo-cornice','66.jpg',None,[400,700,1080])]
for n,p,b,ws in T: save(n,op(O+p,b),ws)
def find(sub):
    import zipfile,glob,io
    for z in sorted(glob.glob('/mnt/user-data/uploads/*uploads*.zip')):
        z=zipfile.ZipFile(z)
        if sub in z.namelist(): return Image.open(io.BytesIO(z.read(sub)))
L=[l.split(' ',1)[1].rsplit(' (',1)[0] for l in open('/home/claude/t/cs/list.txt')]
for n,i in [('p-olio-bottiglia',296),('p-olio-due',180),('p-olio-gamma',295),('p-olio-lattina',221),('p-olio-lattina-5',220),('p-olio-bag',181),('p-fresco',210),('p-stagionato',211),('p-miele-05',225),('p-miele-1',224),('p-noci',228),('p-lenticchie',223),('p-miele-quadro',293),('p-formaggio-quadro',292)]:
    save(n,find(L[i]),SM,78)
save('ricotta',Image.open(S+'ricotta-di-pecora-1-1.webp'),[400,900]); save('nocino',Image.open(S+'squirrel-7217915-1280.webp'),[400,900])
# etichetta forma: ritaglio tondo
w=op(O+'93.png').convert('RGB'); W,H=w.size; cx,cy,r=W*.5,H*.5,W*.43
info['_w']=[W,H]; w.save('/home/claude/t/w.png')
# og
o=op(O+'117.jpg',(0,.05,1,.837)).convert('RGB').resize((1200,630),Image.LANCZOS); o.save(OUT+'img/condivisione.jpg',quality=84)
json.dump(info,open('m/img.json','w'),indent=0)
print(sum(os.path.getsize(OUT+'img/'+f) for f in os.listdir(OUT+'img'))/1e6,'MB',len(os.listdir(OUT+'img')))
t=np.array(fg); k=t[...,3:]/255.; Image.fromarray((t[...,:3]*k+np.array([230,60,60])*(1-k)).astype(np.uint8)).resize((1024,684)).save('/home/claude/t/olivo_t.jpg')
