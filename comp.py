import numpy as np,json,zipfile,glob,io,os
from PIL import Image,ImageOps,ImageFilter,ImageDraw,ImageEnhance
D='/home/claude/b3/out/img/'; W,H=1200,1500; I=json.load(open('/home/claude/b3/m/img.json'))
if not os.path.exists('box_m.png'):
    from rembg import remove,new_session
    L=[l.split(' ',1)[1].rsplit(' (',1)[0] for l in open('/home/claude/t/cs/list.txt')]
    for z in sorted(glob.glob('/mnt/user-data/uploads/*uploads*.zip')):
        z=zipfile.ZipFile(z)
        if L[181] in z.namelist(): im=Image.open(io.BytesIO(z.read(L[181]))).convert('RGB'); im.save('box.png'); remove(im,session=new_session('isnet-general-use'),only_mask=True).save('box_m.png'); break
def taglio(n):
    im=Image.open(n+'.png').convert('RGB'); m=np.array(Image.open(n+'_m.png').convert('L')).astype(np.float32)
    import cv2
    k,lab,st,_=cv2.connectedComponentsWithStats((m>90).astype(np.uint8),8); big=np.zeros_like(m,np.uint8)
    for i in range(1,k):
        if st[i,4]>st[1:,4].max()*.25: big[lab==i]=1
    big=cv2.dilate(big,np.ones((5,5))); m=np.where(big>0,m,0); m=np.clip((m-60)*255/170,0,255); m=cv2.erode(m,np.ones((3,3))); m=cv2.GaussianBlur(m,(0,0),.8)
    ys,xs=np.where(m>40); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); c=im.convert('RGBA'); c.putalpha(Image.fromarray(m.astype(np.uint8))); return c.crop(b)
def comp(nome,src,col,larg=.8,alt=.8,luce=1.0,cy=.52,basi=None):
    bg=Image.new('RGB',(W,H),col); g=Image.new('L',(W,H),0); ImageDraw.Draw(g).ellipse((-W*.15,-H*.1,W*1.15,H*.95),fill=70); g=g.filter(ImageFilter.GaussianBlur(260)); bg=Image.composite(Image.new('RGB',(W,H),'#ffffff'),bg,g.point(lambda v:int(v*.32)))
    o=taglio(src); s=min(W*larg/o.width,H*alt/o.height); o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS)
    if luce!=1: a=o.getchannel('A'); o=ImageEnhance.Brightness(o.convert('RGB')).enhance(luce).convert('RGBA'); o.putalpha(a)
    x=(W-o.width)//2; y=round(H*cy-o.height/2); sh=Image.new('L',(W,H),0); d=ImageDraw.Draw(sh)
    for a,b,q in (basi or [(0,1,1)]): d.ellipse((x+o.width*a-14,y+o.height*q-o.height*.07,x+o.width*b+14,y+o.height*q+o.height*.014),fill=190)
    sh=sh.filter(ImageFilter.GaussianBlur(26)); s2=Image.new('L',(W,H),0); s2.paste(o.getchannel('A'),(x+10,y+22)); s2=s2.filter(ImageFilter.GaussianBlur(38)).point(lambda v:int(v*.28)); 
    nero=Image.new('RGB',(W,H),'#0c0f07'); bg=Image.composite(nero,bg,s2); bg=Image.composite(nero,bg,sh.point(lambda v:int(v*.75))); bg.paste(o,(x,y),o); salva(nome,bg)
def salva(nome,bg):
    for w in(300,600,900): bg.resize((w,round(w*H/W)),Image.LANCZOS).save(f'{D}{nome}-{w}.webp',quality=80,method=6)
    c=bg.resize((1,1),Image.BOX).getpixel((0,0)); I[nome]=dict(w=W,h=H,ws=[300,600,900],c='#%02x%02x%02x'%c); foto.append(bg.resize((300,375)))
foto=[]
comp('c-due','due','#C7D2A8',.8,.84,1.06,.5,[(0,.48,.89),(.48,1,1)])
comp('c-b500','b500','#C7D2A8',.6,.72,1.06,.53); comp('c-b750','b750','#C7D2A8',.6,.82,1.06,.5)
comp('c-latta','latta','#F1D32A',.6,.76); comp('c-bag','box','#F1D32A',.7,.72)
comp('c-fresco','fresco','#566630',.9,.8,1.1,.5,[(.02,.6,.98)]); comp('c-stagionato','stagionato','#2A351F',.9,.8,1.08,.5,[(.05,.6,.99)])
comp('c-miele05','miele05','#C9861A',.62,.6,1.04,.53); comp('c-miele1','miele1','#C9861A',.62,.72,1.04,.52)
comp('c-lenticchie','lent','#C7D2A8',.56,.72)
n=ImageOps.exif_transpose(Image.open('/home/claude/orig/218.jpg')).convert('RGB'); w,h=n.size; y0=round(h*.17); n=n.crop((0,y0,w,min(h,y0+round(w*1.25)))); n=n.crop((0,0,round(n.height*.8),n.height)).resize((W,H),Image.LANCZOS); salva('c-noci',ImageEnhance.Brightness(n).enhance(1.12))
json.dump(I,open('/home/claude/b3/m/img.json','w'),indent=0)
o=Image.new('RGB',(6*306,2*381),'#fff'); [o.paste(f,((i%6)*306,(i//6)*381)) for i,f in enumerate(foto)]; o.save('t3.png')
