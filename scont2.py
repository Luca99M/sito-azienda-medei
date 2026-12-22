import numpy as np,zipfile,glob,io
from PIL import Image,ImageOps
from rembg import remove,new_session
s=new_session('isnet-general-use'); Z=[zipfile.ZipFile(z) for z in sorted(glob.glob('/mnt/user-data/uploads/*uploads*.zip'))]
def ap(n):
    for z in Z:
        if n in z.namelist(): return ImageOps.exif_transpose(Image.open(io.BytesIO(z.read(n)))).convert('RGB')
L={'miele05':'uploads/2025/01/Miele-piccolo.png','miele1':'uploads/2025/01/Miele-grande.png','lent':'uploads/2025/01/Lenticchia.png','due':'uploads/2025/01/2-bottiglie-da.png','b750':'uploads/2025/01/Bottiglia-750.png','b500':'uploads/2025/01/bottiglia-500.png','latta':'uploads/2025/01/Latta-piccola.png','latte':'uploads/2025/01/Latta-grande-da-5L-e-3L.png','bag':'uploads/2025/01/Latte-e-bag-in-box.png','noci':'uploads/2025/01/Noci.png','wa104':'uploads/2025/01/IMG-20250112-WA0104.jpg','wa105':'uploads/2025/01/IMG-20250112-WA0105.jpg','wa66':'uploads/2025/01/IMG-20250112-WA00662.png','i8804':'uploads/2023/12/IMG_8804.jpg','mp':'uploads/2025/08/MIELEPICCOLO.webp','mg':'uploads/2025/01/miele-grande-shop.webp'}
o=Image.new('RGB',(8*240,4*245),'#888')
for i,(k,n) in enumerate(L.items()):
    im=ap(n)
    if im is None: print('no',n); continue
    im.thumbnail((1500,1500),Image.LANCZOS); m=remove(im,session=s,only_mask=True); im.save(k+'.png'); m.save(k+'_m.png'); c=im.convert('RGBA'); c.putalpha(m)
    t=im.copy(); t.thumbnail((236,240)); y=(i//8)*2*245; o.paste(t,((i%8)*240,y)); c.thumbnail((236,240)); o.paste(c,((i%8)*240,y+245),c); print(k,im.size)
o.save('t2.png')
