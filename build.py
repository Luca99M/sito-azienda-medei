#!/usr/bin/env python3
"""Sito Azienda Medei, versione 3. Genera tutte le pagine in out/  (python3 build.py)"""
import json,os,re,html,shutil,csv
from urllib.parse import quote,quote_plus
H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/out/'; OLD='/home/claude/sito-azienda-medei/'
DOM='https://aziendamedei.com'; ANTEPRIMA='https://luca99m.github.io/sito-azienda-medei'
IMG=json.load(open(H+'/m/img.json')); LOGO=open(H+'/m/logo.txt').read()
P=json.loads(re.search(r'window\.MEDEI = (\{.*\});',open(H+'/prezzario.js',encoding='utf8').read(),re.S).group(1))
WA=P['whatsapp']; e=lambda s:html.escape(str(s),quote=True)
NONNO='https://nonno-andrea-azienda-medei.vercel.app/'
REC='https://www.google.com/maps/place/?q=place_id:ChIJaVRViU2ILhMRIanPIkEX7s4'
MAPPA='Località Coste S. Paolo, 16A, 06039 Coste PG'
PERS=[('Marco','328 405 5498','+393284055498'),('Massimo','347 411 0391','+393474110391'),('Marzio','339 683 0953','+393396830953')]
PAG={ # chiave: (percorso it, percorso en)
 'home':('','en/azienda-medei/'),'olio':('olio-trevi-umbria/','en/olive-oil-en/'),'formaggi':('pecorino-italiano/','en/cheese-pecorino/'),
 'noci':('noci-italiane/',None),'legna':('vendita-di-legna-da-ardere-a-trevi-foligno/',None),'shop':('shop/','en/shop/'),'contatti':('contatti/','en/contact/')}

class C:
    def __init__(s,k,l,path=None):
        s.k=k; s.l=l; s.path=PAG[k][0 if l=='it' else 1] if path is None else path; s.rel='../'*s.path.count('/'); s.prod=[]; s.css=''
    def t(s,it,en=None): return it if s.l=='it' or en is None else en
    def u(s,k,h=''):
        p=PAG[k][0 if s.l=='it' else 1]
        if p is None: p=PAG[k][0]
        return (s.rel+p or './')+h
def pic(c,n,alt='',sizes='100vw',cls='',lazy=True,extra=''):
    i=IMG[n]; r=c.rel+'img/'; ss=', '.join(f'{r}{n}-{w}.webp {w}w' for w in i['ws'])
    return (f'<img src="{r}{n}-{i["ws"][min(1,len(i["ws"])-1)]}.webp" srcset="{ss}" sizes="{sizes}" width="{i["w"]}" height="{i["h"]}" alt="{e(alt)}" style="background-color:{i["c"]}"'
      +(f' class="{cls}"' if cls else '')+(' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"')+extra+'>')
WASVG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 1.800a8.200 8.200 0 1 1-4.200 15.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 0 1 12 3.800Zm-3.100 4c-.200 0-.500.100-.700.400-.300.300-1 1-1 2.300s1 2.600 1.100 2.800c.100.200 1.900 3 4.700 4.100 2.300.900 2.800.700 3.300.700.500-.100 1.600-.700 1.800-1.300.200-.600.200-1.200.200-1.300l-.500-.300-1.900-.900c-.300-.100-.400-.100-.600.100l-.900 1.100c-.100.200-.300.200-.600.100-.300-.200-1.100-.400-2.100-1.300-.800-.700-1.300-1.600-1.500-1.900-.100-.300 0-.400.100-.500l.400-.500.300-.500v-.400l-.900-2.100c-.200-.500-.400-.500-.600-.500Z"/></svg>'
SVGLOGO=f'<svg class="marchio" viewBox="18 2 65 95" aria-hidden="true"><path fill-rule="evenodd" d="{LOGO}"/></svg>'
GOCCIA='<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 0C10 0 1 12 1 18.500a9 9 0 0 0 18 0C19 12 10 0 10 0Z"/></svg>'
def wa(m): return f'https://wa.me/{WA}?text={quote(m)}'
def money(c,v): return f'{v:.2f}'.replace('.',',')+' €' if c.l=='it' else f'€{v:.2f}'
def voci(g): return [x for x in P['prodotti'] if x['gruppo']==g]
def fmt(c,f): return f if c.l=='it' else f.replace(',','.')

# ------------------------------------------------------------------ prodotti
PR={
 'olio':dict(im='p-olio-gamma',n=('Olio EVO - 100% Moraiolo','EVO Oil - 100% Moraiolo'),pag='olio',
   d=("Il nostro olio extravergine di oliva Moraiolo, proveniente dagli oliveti di Trevi, offre un sapore intenso con un perfetto equilibrio tra amaro e piccante. Estratto a freddo a basse temperature, mantiene tutte le sue proprietà organolettiche.",
      "Our Moraiolo extra virgin olive oil, from the olive groves of Trevi, offers an intense flavour with a perfect balance between bitter and peppery. Cold extracted at low temperatures, it keeps all its organoleptic properties.")),
 'formaggio-fresco':dict(im='p-fresco',n=('Formaggio fresco di pecora',"Fresh sheep's milk cheese"),pag='formaggi',
   d=("Formaggio fresco umbro di pecora Lacaune, prodotto artigianalmente con latte crudo per un gusto autentico e tradizionale. Dalla mungitura alla vendita, ogni fase è gestita nella nostra azienda.",
      "Fresh Umbrian cheese from Lacaune sheep, handmade with raw milk for an authentic, traditional taste. From milking to sale, every step takes place on our farm.")),
 'formaggio-stagionato':dict(im='p-stagionato',n=('Formaggio stagionato di pecora',"Aged sheep's milk cheese"),pag='formaggi',
   d=("Maturato a temperature e umidità ottimali, sviluppa un sapore ricco e deciso, perfetto per chi apprezza prodotti dal carattere intenso. Da solo o in abbinamento.",
      "Matured at controlled temperature and humidity, it develops a rich, full flavour. Perfect on its own or in refined pairings.")),
 'miele-05':dict(im='p-miele-05',n=('Miele millefiori 0,5 kg','Wildflower honey 0.5 kg'),pag='shop',
   d=("Millefiori raccolto sulle pendici del Monte Serano: tutta la ricchezza della biodiversità umbra, dal sapore intenso e autentico.","Wildflower honey gathered on the slopes of Monte Serano, with an intense, authentic flavour.")),
 'miele-1':dict(im='p-miele-1',n=('Miele millefiori 1 kg','Wildflower honey 1 kg'),pag='shop',
   d=("Lo stesso millefiori del Monte Serano, nel vasetto grande. Al naturale o per dolci e piatti.","The same Monte Serano wildflower honey, in the large jar.")),
 'noci':dict(im='p-noci',n=('Noci umbre in guscio','Umbrian walnuts in shell'),pag='noci',
   d=("Coltivate in Umbria senza trattamenti chimici. Guscio sottile e gheriglio chiaro dal sapore intenso, da mangiare così o in dolci e piatti salati.","Grown in Umbria without chemical treatments. Thin shell and light kernel with an intense flavour.")),
 'lenticchie':dict(im='p-lenticchie',n=('Lenticchie di montagna','Mountain lentils'),pag='shop',
   d=("Piccole, saporite e autentiche, nascono sulle colline di Coste di Trevi. Sapore intenso, deciso ma equilibrato.","Small and full of flavour, grown on the hills of Coste di Trevi.")),
}
FOTO_OLIO={'0,25 L':'p-olio-due','0,5 L':'p-olio-due','0,75 L':'p-olio-due','1 L':'p-olio-due','2 L':'p-olio-lattina','3 L':'p-olio-lattina','5 L':'p-olio-bag'}
def agg(c,vid): return (f'<div class="agg" data-id="{vid}"><button type="button" class="btn" data-agg>{c.t("Aggiungi al carrello","Add to cart")}</button></div>'
    f'<noscript><a class="btn" href="{wa(c.t("Ciao, vorrei ordinare","Hello, I would like to order"))}">WhatsApp</a></noscript>')
def prezzo(c,v): return f'<p class="prezzo"><span data-prezzo="{v["id"]}">{money(c,v["prezzo"])}</span><small data-unita="{v["id"]}"></small></p>'
def formati(c):
    vs=voci('olio'); r=''
    for i,v in enumerate(vs):
        r+=(f'<label class="taglia"><input type="radio" name="olio-{c.k}" value="{v["id"]}" data-foto="{FOTO_OLIO[v["formato"]]}"{" checked" if v["formato"]=="0,75 L" else ""}>'
            f'<span><b>{fmt(c,v["formato"])}</b><i data-prezzo="{v["id"]}">{money(c,v["prezzo"])}</i></span></label>')
    return f'<fieldset class="taglie"><legend>{c.t("Scegli il formato","Choose the size")}</legend><div>{r}</div></fieldset>'
def scheda(c,g):
    p=PR[g]; c.prod.append(g); v=voci(g)[0]; i=0 if c.l=='it' else 1; n=p['n'][i]
    link=c.u(p['pag']) if p['pag'] not in(c.k,'shop') else None
    foto=pic(c,p['im'],n,'(max-width:820px) 46vw, 300px')
    if link: foto=f'<a href="{link}" tabindex="-1" aria-hidden="true">{foto}</a>'
    return (f'<article class="scheda" data-g="{g}"><div class="scheda-foto">{foto}</div><h3>{e(n)}</h3><p class="desc">{e(p["d"][i])}</p>{prezzo(c,v)}{agg(c,v["id"])}</article>')
def banco_olio(c,titolo,h='h2'):
    c.prod.append('olio'); p=PR['olio']; i=0 if c.l=='it' else 1; v=[x for x in voci('olio') if x['formato']=='0,75 L'][0]
    fs=list(dict.fromkeys(FOTO_OLIO.values())); r=''.join(pic(c,f,p['n'][i] if j==0 else '','(max-width:820px) 100vw, 46vw','on' if j==0 else '',extra=f' data-nome="{f}"') for j,f in enumerate(fs))
    return (f'<div class="banco" data-olio><div class="banco-foto">{r}</div><div class="banco-testo"><{h}>{titolo}</{h}><p>{e(p["d"][i])}</p>{formati(c)}'
      f'<div class="banco-fine"><div><p class="prezzo grande"><span data-prezzo-scelto>{money(c,v["prezzo"])}</span></p><p class="al-litro" data-litro></p></div>{agg(c,v["id"])}</div></div></div>')

# ------------------------------------------------------------------ pezzi comuni
def testata(c):
    t=c.t; voc=[('olio',t('Olio','Olive oil')),('formaggi',t('Formaggi','Cheese'))]+([('noci','Noci'),('legna','Legna')] if c.l=='it' else [])+[('shop','Shop'),('contatti',t('Contatti','Contact'))]
    li=''.join(f'<li><a href="{c.u(k)}"{" aria-current=page" if k==c.k else ""}>{n}</a></li>' for k,n in voc)
    if c.l=='it': li+=f'<li><a href="{NONNO}" rel="noopener">Nonno virtuale</a></li>'
    al=PAG[c.k][1 if c.l=='it' else 0] if c.k in PAG else None
    if al is None: al=PAG['home'][1 if c.l=='it' else 0]
    ol='en' if c.l=='it' else 'it'
    return (f'<a class="salta" href="#contenuto">{t("Vai al contenuto","Skip to content")}</a><header class="testata" id="testata"><a class="logo" href="{c.u("home")}" aria-label="Azienda Medei, home">{SVGLOGO}<span>Medei</span></a>'
      f'<nav id="menu" aria-label="{t("Menu principale","Main menu")}"><ul>{li}</ul></nav><div class="testata-fine"><a class="lingua" href="{c.rel+al or "./"}" lang="{ol}" hreflang="{ol}">{"English" if ol=="en" else "Italiano"}</a>'
      f'<button type="button" class="cesto" data-carrello>{t("Carrello","Cart")} <b data-pezzi hidden></b></button>'
      f'<button type="button" class="apri" aria-label="{t("Apri il menu","Open menu")}" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div></header>')
def chiusura(c,tit=None,sub=None,msg=None,tel=False):
    t=c.t; tit=tit or t('Scrivici, ti rispondiamo noi','Write to us, a Medei will answer')
    sub=sub or t("Dici cosa ti serve, ti confermiamo disponibilità, spedizione e pagamento. Senza moduli e senza registrazioni.","Tell us what you need and we confirm availability, shipping and payment. No forms, no accounts.")
    msg=msg or t('Ciao Luca, ti contatto per avere informazioni sulla azienda Medei.','Hello Luca, I would like some information about Azienda Medei.')
    return (f'<section class="chiusura" data-filo="fine"><div class="wrap"><span class="pozza" data-filo-fine>{GOCCIA}</span><h2>{tit}</h2><p>{sub}</p>'
      f'<p class="azioni"><a class="btn verde" href="{wa(msg)}">{WASVG}{t("Scrivici su WhatsApp","Message us on WhatsApp")}</a>'
      +(f'<a class="btn" href="tel:{PERS[0][2]}">Chiama Marco</a>' if tel else f'<a class="btn vuoto" href="{c.u("shop")}">{t("Vai allo shop","Go to the shop")}</a>' if c.k!='shop' else '')+'</p></div></section>')
def piede(c):
    t=c.t; voc=[('olio',t('Olio','Olive oil')),('formaggi',t('Formaggi','Cheese'))]+([('noci','Noci'),('legna','Legna')] if c.l=='it' else [])+[('shop','Shop'),('contatti',t('Contatti','Contact'))]
    return (f'<footer class="piede"><div class="wrap"><div class="piede-logo">{SVGLOGO}<p>Azienda Medei<br>Loc. le Case N.5<br>06039 Coste di Trevi (PG)</p></div>'
      f'<ul>{"".join(f"<li><a href={chr(34)}{c.u(k)}{chr(34)}>{n}</a></li>" for k,n in voc)}</ul>'
      f'<ul>{"".join(f"<li><a href={chr(34)}tel:{x}{chr(34)}>{n} {f}</a></li>" for n,f,x in PERS)}<li><a href="mailto:azienda.medei@gmail.com">azienda.medei@gmail.com</a></li></ul></div></footer>')
def carrello(c):
    t=c.t; z=''.join(f'<option value="{x["id"]}">{e(x["zona"] if c.l=="it" else x["zona_en"])}</option>' for x in P['spedizioni'])
    return f'''<dialog class="carrello" id="carrello" aria-labelledby="car-t"><form method="dialog" class="car-testa"><h2 id="car-t">{t("Il tuo carrello","Your cart")}</h2><button class="chiudi" aria-label="{t("Chiudi","Close")}">✕</button></form>
<div class="car-corpo"><div class="car-vuoto" data-vuoto><p>{t("Non hai ancora aggiunto niente.","Nothing here yet.")}</p><a class="btn" href="{c.u("shop")}" data-chiudi>{t("Scegli dallo shop","Choose from the shop")}</a></div>
<ul class="car-voci" data-voci></ul>
<div class="car-dati" data-pieno><label>{t("Dove consegniamo?","Where do we deliver?")}<select data-zona><option value="">{t("Scegli la zona","Choose the area")}</option>{z}</select></label>
<label>{t("Nome","Name")} <small>{t("facoltativo","optional")}</small><input type="text" data-nome autocomplete="name"></label>
<label data-solo-consegna>{t("Indirizzo di consegna","Delivery address")} <small>{t("facoltativo","optional")}</small><input type="text" data-indirizzo autocomplete="street-address"></label>
<label>{t("Note","Notes")} <small>{t("facoltative","optional")}</small><textarea rows="2" data-note></textarea></label></div></div>
<div class="car-fine" data-pieno><dl><div><dt>{t("Prodotti","Products")}</dt><dd data-sub></dd></div><div><dt>{t("Spedizione","Shipping")}</dt><dd data-sped></dd></div><div class="tot"><dt>{t("Totale","Total")}</dt><dd data-tot></dd></div></dl>
<a class="btn verde" data-invia href="#">{WASVG}{t("Invia l'ordine su WhatsApp","Send the order on WhatsApp")}</a><p class="car-nota" data-nota>{t("Il messaggio è già scritto: devi solo inviarlo. Paghi dopo la nostra conferma.","The message is already written: just send it. You pay after we confirm.")}</p>
<button type="button" class="svuota" data-svuota>{t("Svuota il carrello","Empty the cart")}</button></div></dialog>'''
def bassa(c):
    t=c.t; return (f'<nav class="bassa" aria-label="{t("Azioni rapide","Quick actions")}"><a href="{c.u("shop")}">{t("Prodotti","Products")}</a><button type="button" data-carrello>{t("Carrello","Cart")} <b data-tot-bassa></b></button>'
      f'<a class="v" href="{wa(t("Ciao Luca, ti contatto per avere informazioni sulla azienda Medei.","Hello Luca, I would like some information about Azienda Medei."))}">{WASVG}WhatsApp</a></nav>')
def seo(path):
    h=open(OLD+path+'index.html',encoding='utf8').read(); a=re.search(r'<title>(.*?)</title>\s*<meta name="description" content="(.*?)"',h,re.S); return html.unescape(a[1]),html.unescape(a[2])
SEO=json.load(open(H+'/m/seo.json')) if os.path.exists(H+'/m/seo.json') else {p:seo(p) for a in PAG.values() for p in a if p is not None}
json.dump(SEO,open(H+'/m/seo.json','w'),ensure_ascii=False,indent=1)
def ld(c,og):
    o=[]
    if c.k in('home','contatti'):
        o.append({"@context":"https://schema.org","@type":"LocalBusiness","name":"Azienda Medei","description":"Allevamento ovino, caseificio, uliveti, frantoio e noceti","url":DOM+'/',"image":og,"email":"azienda.medei@gmail.com","telephone":"+"+WA,
          "address":{"@type":"PostalAddress","streetAddress":"Loc. le Case N.5","postalCode":"06039","addressLocality":"Coste di Trevi","addressRegion":"PG","addressCountry":"IT"}})
    for g in dict.fromkeys(c.prod):
        if c.k=='home': break
        pz=[v['prezzo'] for v in voci(g)]; i=0 if c.l=='it' else 1
        of={"@type":"Offer","price":f'{pz[0]:.2f}',"priceCurrency":"EUR","availability":"https://schema.org/InStock","url":f'{DOM}/{c.path}'} if len(pz)==1 else {"@type":"AggregateOffer","lowPrice":f'{min(pz):.2f}',"highPrice":f'{max(pz):.2f}',"offerCount":len(pz),"priceCurrency":"EUR"}
        o.append({"@context":"https://schema.org","@type":"Product","name":PR[g]['n'][i],"description":PR[g]['d'][i],"image":f'{DOM}/img/{PR[g]["im"]}-900.webp',"brand":{"@type":"Brand","name":"Azienda Medei"},"offers":of})
    if c.k not in('home','interno'):
        o.append({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Azienda Medei","item":f'{DOM}/{PAG["home"][0 if c.l=="it" else 1]}'},{"@type":"ListItem","position":2,"name":SEO.get(c.path,('',''))[0].split('|')[0].strip(),"item":f'{DOM}/{c.path}'}]})
    return ''.join(f'<script type="application/ld+json">{json.dumps(x,ensure_ascii=False)}</script>' for x in o)
def pagina(c,corpo,tit=None,desc=None,noindex=False,cls='',scuro=True,semplice=False):
    if tit is None: tit,desc=SEO[c.path]
    url=f'{DOM}/{c.path}'; og=ANTEPRIMA+'/img/condivisione.jpg'; hl=''; r=c.rel
    if c.k in PAG and PAG[c.k][1] and not noindex:
        a,b=PAG[c.k]; hl=f'<link rel="alternate" hreflang="it" href="{DOM}/{a}"><link rel="alternate" hreflang="en" href="{DOM}/{b}"><link rel="alternate" hreflang="x-default" href="{DOM}/{a}">'
    return f'''<!DOCTYPE html>
<html lang="{c.l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(tit)}</title>
<meta name="description" content="{e(desc)}">
{'<meta name="robots" content="noindex,nofollow">' if noindex else ''}<link rel="canonical" href="{url}">{hl}
<meta property="og:type" content="website"><meta property="og:locale" content="{'it_IT' if c.l=='it' else 'en_GB'}"><meta property="og:site_name" content="Azienda Medei">
<meta property="og:title" content="{e(tit)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#1C2416">
<link rel="icon" href="{r}img/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="{r}img/favicon.png">
<link rel="preload" href="{r}font/bodoni-moda-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{r}font/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/stile.css">
<script>document.documentElement.classList.add('js')</script>
{ld(c,og)}
</head>
<body class="p-{c.k} {cls}{' su-foto' if scuro else ''}">
{testata(c)}
<main id="contenuto">
{corpo}
</main>
{piede(c)}
{carrello(c)}
{bassa(c)}
<p class="solo-voce" id="annuncio" aria-live="polite"></p>
<script src="{r}dati/prezzario.js"></script>
<script src="{r}js/sito.js" defer></script>
{'' if semplice else f'<script src="{r}js/vendor/gsap.min.js" defer></script><script src="{r}js/vendor/ScrollTrigger.min.js" defer></script><script src="{r}js/vendor/SplitText.min.js" defer></script><script src="{r}js/vendor/lenis.min.js" defer></script><script src="{r}js/movimento.js" defer></script>'}
</body>
</html>
'''
def apertura(c,h1,sub,az='',foto=None,video=None,alt='',pos='',cl=''):
    r=c.rel
    if video: m=(f'<video class="testa-media" autoplay muted loop playsinline preload="metadata" poster="{r}video/{video}-largo.webp" aria-hidden="true"><source media="(max-width:820px)" src="{r}video/{video}-alto.mp4" type="video/mp4"><source src="{r}video/{video}-largo.mp4" type="video/mp4"></video>')
    else: m=pic(c,foto,alt,'(max-width:820px) 130vw, 100vw',cls='testa-media',lazy=False).replace('style="',f'style="object-position:{pos or "50% 50%"};')
    return f'<section class="testa {cl}"><div class="testa-quadro">{m}</div><div class="testa-testo wrap"><h1>{h1}</h1><p>{sub}</p>{f"<p class=azioni>{az}</p>" if az else ""}</div></section>'
def bt(h,x,cl=''): return f'<a class="btn {cl}" href="{h}">{x}</a>'
def recensioni(c):
    t=c.t
    return f'''<section class="voci" data-filo="dx"><div class="wrap"><blockquote class="voce-grande"><p>I tasted both the new oil unfiltered and the new oil filtered. They both have great nose, grassy with the aroma of artichoke, and the taste is well balanced between the olives, pepperiness, and bitterness. A real find.</p><footer>Giustizia Tower</footer></blockquote>
<div class="voci-altre"><blockquote><p>Una esperienza indimenticabile, formaggio ottimo, vi consiglio a tutti questa esperienza</p><footer>Samuele Mondi</footer></blockquote><blockquote><p>Un posto tranquillo e bellissimo</p><footer>Barbara Pirolo</footer></blockquote>
<p class="voto"><b>{t("4,9","4.9")}</b><span>{t("su 5, da 15 recensioni su Google","out of 5, from 15 Google reviews")}<br><a href="{REC}" rel="noopener">{t("Leggile tutte","Read them all")}</a></span></p></div></div></section>'''

exec(open(H+'/pagine.py',encoding='utf8').read())
