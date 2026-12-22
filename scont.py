import cv2,numpy as np,os
from PIL import Image,ImageOps,ImageFilter
S={'209.webp':'fresco','213.png':'stagionato'}
for f,n in S.items():
    im=ImageOps.exif_transpose(Image.open('/home/claude/orig/'+f)).convert('RGB'); im.thumbnail((1800,1800),Image.LANCZOS); a=np.array(im); h,w=a.shape[:2]; m=None
    if os.path.exists('/root/.u2net/isnet-general-use.onnx') and os.path.getsize('/root/.u2net/isnet-general-use.onnx')>1e7:
        from rembg import remove,new_session
        m=np.array(remove(im,session=new_session('isnet-general-use'),only_mask=True))
    if m is None: print('niente modello'); continue
    im.save(f'{n}.png'); Image.fromarray(m).save(f'{n}_m.png'); o=im.convert('RGBA'); o.putalpha(Image.fromarray(m)); bg=Image.new('RGBA',im.size,(230,60,200,255)); bg.alpha_composite(o); bg.convert('RGB').resize((w//2,h//2)).save(f'{n}_t.png'); print(n,w,h)
