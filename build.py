#!/usr/bin/env python3
"""Sito Azienda Medei, versione 3. Genera tutte le pagine in out/  (python3 build.py)"""
import json,os,re,html,shutil,csv
from urllib.parse import quote,quote_plus
H=os.path.dirname(os.path.abspath(__file__)); OUT=H+'/out/'; OLD='/home/claude/sito-azienda-medei/'
DOM='https://aziendamedei.com'; ANTEPRIMA='https://luca99m.github.io/sito-azienda-medei'
IMG=json.load(open(H+'/m/img.json')); LOGO=open(H+'/m/logo.txt').read()
P=json.loads(re.search(r'window\.MEDEI = (\{.*\});',open(H+('/prezzario-privato.js' if os.path.exists(H+'/prezzario-privato.js') else '/prezzario.js'),encoding='utf8').read(),re.S).group(1))
PZ=P.get('mostra_prezzi',False)   # False: nessun prezzo dei prodotti nel sito pubblico, neanche nei file
PUB=json.loads(json.dumps(P))
if not PZ:
    for v in PUB['prodotti']: v.pop('prezzo',None); v.pop('unita',None); v.pop('unita_en',None)
WA=P['whatsapp']; e=lambda s:html.escape(str(s),quote=True)
NONNO='https://nonno-andrea-azienda-medei.vercel.app/'
REC='https://www.google.com/maps/place/?q=place_id:ChIJaVRViU2ILhMRIanPIkEX7s4'
MAPPA='Località Coste S. Paolo, 16A, 06039 Coste PG'
PIVA='02621250543'
PERS=[('Marco','328 405 5498','+393284055498'),('Massimo','347 411 0391','+393474110391'),('Marzio','339 683 0953','+393396830953')]
PAG={ # chiave: (percorso it, percorso en)
 'home':('','en/azienda-medei/'),'olio':('olio-trevi-umbria/','en/olive-oil-en/'),'formaggi':('pecorino-italiano/','en/cheese-pecorino/'),
 'noci':('noci-italiane/',None),'legna':('vendita-di-legna-da-ardere-a-trevi-foligno/',None),'shop':('shop/','en/shop/'),'contatti':('contatti/','en/contact/')}

import hashlib,subprocess
V=hashlib.md5(b''.join(open(H+'/'+f,'rb').read() for f in('stile.css','sito.js','movimento.js','prezzario.js'))).hexdigest()[:8]   # cosi' chi torna vede sempre l'ultima versione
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
TEL=json.load(open(H+'/m/tel.json'))
def art(c,n,alt='',pos='50% 50%'):   # foto a tutto schermo: sul telefono un ritaglio verticale, nitido e leggero
    k=TEL[n]; im=pic(c,n,alt,'100vw').replace('style="',f'style="object-position:{pos};')
    return f'<picture><source media="(max-width:820px)" srcset="{c.rel}img/{n}-tel.webp" width="{k[0]}" height="{k[1]}">{im}</picture>'
WASVG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 1.800a8.200 8.200 0 1 1-4.200 15.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 0 1 12 3.800Zm-3.100 4c-.200 0-.500.100-.700.400-.300.300-1 1-1 2.300s1 2.600 1.100 2.800c.100.200 1.900 3 4.700 4.100 2.300.900 2.800.700 3.300.700.500-.100 1.600-.700 1.800-1.300.200-.600.200-1.200.200-1.300l-.500-.300-1.900-.900c-.300-.100-.400-.100-.600.100l-.900 1.100c-.100.200-.300.200-.600.100-.300-.200-1.100-.400-2.100-1.300-.800-.700-1.300-1.600-1.500-1.900-.100-.300 0-.400.100-.500l.400-.500.300-.500v-.400l-.900-2.100c-.200-.500-.400-.500-.600-.500Z"/></svg>'
SVGLOGO=f'<svg class="marchio" viewBox="18 2 65 95" aria-hidden="true"><path fill-rule="evenodd" d="{LOGO}"/></svg>'
PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500Z"/></svg>'
PERSO=json.load(open(H+'/m/personaggi.json'))
CHI={'home':['trattore'],'olio':['oliva'],'formaggi':['agnello','pecora'],'noci':['noce','scoiattolo'],'legna':['fiamma'],'shop':['ape']}
def compagno(c):
    k=CHI.get(c.k); return f'<div class="compagno" data-chi="{c.k}" aria-hidden="true"><canvas></canvas><i class="scia"></i>'+''.join(f'<span class="p-{x}">{PERSO[x]}</span>' for x in k)+'</div>' if k else ''
GOCCIA='<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 0C10 0 1 12 1 18.500a9 9 0 0 0 18 0C19 12 10 0 10 0Z"/></svg>'
def wa(m): return f'https://wa.me/{WA}?text={quote(m)}'
def money(c,v): return f'{v:.2f}'.replace('.',',')+' €' if c.l=='it' else f'€{v:.2f}'
def voci(g): return [x for x in P['prodotti'] if x['gruppo']==g]
def fmt(c,f): return f if c.l=='it' else f.replace(',','.')

# ------------------------------------------------------------------ prodotti
PR={
 'olio':dict(im='c-due',n=('Olio EVO - 100% Moraiolo','EVO Oil - 100% Moraiolo'),pag='olio',
   d=("Il nostro olio extravergine di oliva Moraiolo, proveniente dagli oliveti di Trevi, offre un sapore intenso con un perfetto equilibrio tra amaro e piccante. Estratto a freddo a basse temperature, mantiene tutte le sue proprietà organolettiche.",
      "Our Moraiolo extra virgin olive oil, from the olive groves of Trevi, offers an intense flavour with a perfect balance between bitter and peppery. Cold extracted at low temperatures, it keeps all its organoleptic properties.")),
 'formaggio-fresco':dict(im='c-fresco',n=('Formaggio fresco di pecora',"Fresh sheep's milk cheese"),pag='formaggi',
   d=("Formaggio fresco umbro di pecora Lacaune, prodotto artigianalmente con latte crudo per un gusto autentico e tradizionale. Dalla mungitura alla vendita, ogni fase è gestita nella nostra azienda.",
      "Fresh Umbrian cheese from Lacaune sheep, handmade with raw milk for an authentic, traditional taste. From milking to sale, every step takes place on our farm.")),
 'formaggio-stagionato':dict(im='c-stagionato',n=('Formaggio stagionato di pecora',"Aged sheep's milk cheese"),pag='formaggi',
   d=("Maturato a temperature e umidità ottimali, sviluppa un sapore ricco e deciso, perfetto per chi apprezza prodotti dal carattere intenso. Da solo o in abbinamento.",
      "Matured at controlled temperature and humidity, it develops a rich, full flavour. Perfect on its own or in refined pairings.")),
 'miele-05':dict(im='c-miele05',n=('Miele millefiori 0,5 kg','Wildflower honey 0.5 kg'),pag='shop',
   d=("Millefiori raccolto sulle pendici del Monte Serano: tutta la ricchezza della biodiversità umbra, dal sapore intenso e autentico.","Wildflower honey gathered on the slopes of Monte Serano, with an intense, authentic flavour.")),
 'miele-1':dict(im='c-miele1',n=('Miele millefiori 1 kg','Wildflower honey 1 kg'),pag='shop',
   d=("Lo stesso millefiori del Monte Serano, nel vasetto grande. Al naturale o per dolci e piatti.","The same Monte Serano wildflower honey, in the large jar.")),
 'noci':dict(im='c-noci',n=('Noci umbre in guscio','Umbrian walnuts in shell'),pag='noci',
   d=("Coltivate in Umbria senza trattamenti chimici. Guscio sottile e gheriglio chiaro dal sapore intenso, da mangiare così o in dolci e piatti salati.","Grown in Umbria without chemical treatments. Thin shell and light kernel with an intense flavour.")),
 'lenticchie':dict(im='c-lenticchie',n=('Lenticchie di montagna','Mountain lentils'),pag='shop',
   d=("Piccole e saporite, nascono sulle colline di Coste di Trevi. Non serve l'ammollo: vanno bene per zuppe, contorni e piatti tradizionali.","Small and full of flavour, grown on the hills of Coste di Trevi. No soaking needed: good for soups, sides and traditional dishes.")),
}
NOTE={'olio':('100% Moraiolo, dal nostro frantoio','100% Moraiolo, from our own mill'),'formaggio-fresco':('Latte crudo, dolce e delicato','Raw milk, sweet and delicate'),'formaggio-stagionato':('Latte crudo, sapore ricco e deciso','Raw milk, rich and full'),'miele-05':('Raccolto sul Monte Serano','Gathered on Monte Serano'),'miele-1':('Raccolto sul Monte Serano','Gathered on Monte Serano'),'noci':('Guscio sottile, non trattate','Thin shell, untreated'),'lenticchie':('Piccole, senza ammollo','Small, no soaking needed')}
FOTO_OLIO={'0,25 L':'c-b500','0,5 L':'c-b500','0,75 L':'c-due','1 L':'c-due','2 L':'c-latta','3 L':'c-latta','5 L':'c-bag'}
NFOTO={'0,25 L':('Nella foto: bottiglia da 0,5 L','Pictured: the 0.5 L bottle'),'1 L':('Nella foto: bottiglie da 0,75 L','Pictured: the 0.75 L bottles')}
def agg(c,vid): return (f'<div class="agg" data-id="{vid}"><button type="button" class="btn" data-agg>{c.t("Aggiungi al carrello","Add to cart")}</button></div>'
    f'<noscript><a class="btn" href="{wa(c.t("Ciao, vorrei ordinare","Hello, I would like to order"))}">WhatsApp</a></noscript>')
def prezzo(c,v): return '' if not PZ else f'<p class="prezzo"><span data-prezzo="{v["id"]}">{money(c,v["prezzo"])}</span><small data-unita="{v["id"]}">{e(v["unita"] if c.l=="it" else v.get("unita_en",""))}</small></p>'
def iprezzo(c,v): return f'<i data-prezzo="{v["id"]}">{money(c,v["prezzo"])}</i>' if PZ else ''
def gprezzo(c,v): return f'<div><p class="prezzo grande"><span data-prezzo-scelto>{money(c,v["prezzo"])}</span></p><p class="al-litro" data-litro></p></div>' if PZ else ''
def formati(c):
    vs=voci('olio'); r=''
    for i,v in enumerate(vs):
        r+=(f'<label class="taglia"><input type="radio" name="olio-{c.k}" value="{v["id"]}" data-foto="{FOTO_OLIO[v["formato"]]}"{f" data-altra='{c.t(*NFOTO[v[chr(102)+chr(111)+chr(114)+chr(109)+chr(97)+chr(116)+chr(111)]])}'" if v["formato"] in NFOTO else ""}{" checked" if v["formato"]=="0,75 L" else ""}>'
            f'<span><b>{fmt(c,v["formato"])}</b>{iprezzo(c,v)}</span></label>')
    return f'<fieldset class="taglie"><legend>{c.t("Scegli il formato","Choose the size")}</legend><div>{r}</div></fieldset>'
def scheda(c,g,vid=None,ld=True,breve=False):
    p=PR[g]; v=[x for x in voci(g) if x['id']==vid][0] if vid else voci(g)[0]
    if ld: c.prod.append(g)
    i=0 if c.l=='it' else 1; n=p['n'][i]; im=p['im']
    if vid: n=c.t('Olio 100% Moraiolo ','100% Moraiolo oil ')+fmt(c,v['formato']); im='c-b750'
    link=c.u(p['pag']) if p['pag'] not in(c.k,'shop') else None
    foto=pic(c,im,n,'(max-width:820px) 46vw, 300px')
    if link: foto=f'<a href="{link}" tabindex="-1" aria-hidden="true">{foto}</a>'
    return (f'<article class="scheda" data-g="{g}"><div class="scheda-foto">{foto}</div><h3>{e(n)}</h3><p class="nota">{e(NOTE[g][i])}</p>{"" if breve else f"<p class=desc>{e(p[chr(100)][i])}</p>"}{prezzo(c,v)}{agg(c,v["id"])}</article>')
def sped(c):
    z={x['id']:x['costo'] for x in P['spedizioni']}; k=lambda i:f'<span data-costo="{i}">{money(c,z[i])}</span>'
    return f'<p class="sped">{c.t("Spedizione","Shipping")} {k("umbria")} {c.t("in Umbria","in Umbria")}, {k("italia")} {c.t("nel resto d’Italia, Sardegna","in the rest of Italy, Sardinia")} {k("sardegna")}. {c.t("Si paga una volta per ordine.","Charged once per order.")}</p>'
def citazione(c,k):
    q={'olio':(('Un gusto ben equilibrato tra oliva, piccante e amaro. Una vera scoperta.','The taste is well balanced between the olives, pepperiness, and bitterness. A real find.'),'Giustizia Tower'),
       'formaggi':(('Una esperienza indimenticabile, formaggio ottimo','An unforgettable experience, excellent cheese'),'Samuele Mondi')}[k]
    return f'<blockquote class="cita"><p>{c.t(*q[0])}</p><footer>{q[1]}, {c.t("recensione su Google","Google review")}</footer></blockquote>'
def banco_olio(c,titolo,h='h2'):
    c.prod.append('olio'); p=PR['olio']; i=0 if c.l=='it' else 1; v=[x for x in voci('olio') if x['formato']=='0,75 L'][0]
    fs=list(dict.fromkeys([FOTO_OLIO['0,75 L']]+list(FOTO_OLIO.values()))); r=''.join(pic(c,f,p['n'][i] if j==0 else '','(max-width:820px) 100vw, 46vw','on' if j==0 else '',extra=f' data-nome="{f}"') for j,f in enumerate(fs))
    return (f'<div class="banco" data-olio><div class="banco-foto">{r}<p data-didascalia hidden></p></div><div class="banco-testo" id="compra"><{h}>{titolo}</{h}><p>{e(p["d"][i])}</p>{formati(c)}'
      f'<div class="banco-fine">{gprezzo(c,v)}{agg(c,v["id"])}</div>{sped(c)}{citazione(c,"olio") if c.k=="olio" else ""}</div></div>')

KIT=[(('La merenda umbra','An Umbrian snack'),('Per una tavolata con pane e formaggio.','For a table of bread and cheese.'),['olio-05l','formaggio-stagionato','miele-05']),
     (('Un pensiero da regalare','A gift from Umbria'),('Tre cose nostre da mettere in una scatola.','Three things of ours to put in a box.'),['olio-075l','miele-05','noci']),
     (('La dispensa','The pantry'),("L'olio per tutti i giorni e quello che dura.",'Oil for every day, and things that keep.'),['olio-5l','lenticchie','noci'])]
MINI={'olio-05l':'c-b500','olio-075l':'c-b750','olio-5l':'c-bag','formaggio-stagionato':'c-stagionato','miele-05':'c-miele05','noci':'c-noci','lenticchie':'c-lenticchie'}
def nomev(c,i):
    v=[x for x in P['prodotti'] if x['id']==i][0]; return ((v['nome'] if c.l=='it' else v['nome_en'])+(' '+fmt(c,v['formato']) if v['formato'] else '')).replace(' - 100% Moraiolo','')
def kit(c):
    t=c.t; r=''
    for n,d,ids in KIT:
        k=','.join(ids); s=f'<p class="prezzo"><span data-somma="{k}">{money(c,sum(x["prezzo"] for x in P["prodotti"] if x["id"] in ids))}</span></p>' if PZ else ''
        r+=(f'<article class="kit"><div class="kit-foto">{"".join(pic(c,MINI[i],"","(max-width:820px) 30vw, 160px") for i in ids)}</div><h3>{t(*n)}</h3><p>{t(*d)}</p><ul>{"".join(f"<li>{e(nomev(c,i))}</li>" for i in ids)}</ul>'
            f'<div class="kit-fine">{s}<button type="button" class="btn" data-kit="{k}">{t("Aggiungi","Add")}</button></div></article>')
    return f'''<section class="insieme" id="insieme"><div class="wrap"><h2>{t("Una spedizione sola","One shipment for all")}</h2><p class="sotto">{t("La spedizione si paga una volta per ordine, non per prodotto. Conviene riempire la scatola.","Shipping is charged once per order, not per product. It pays to fill the box.")}</p><div class="kits">{r}</div></div></section>'''
def altri(c,gs,tit=None):
    t=c.t; return f'<section class="altri"><div class="wrap"><h2>{tit or t("Nella stessa spedizione","In the same shipment")}</h2><div class="striscia">{"".join(scheda(c,g,"olio-075l" if g=="olio" else None,ld=False,breve=True) for g in gs)}</div></div></section>'
def negozi(c):
    t=c.t; return f'<section class="negozi"><div class="wrap"><h2>{t("Hai un negozio o un ristorante?","Do you run a shop or a restaurant?")}</h2><div><p>{t("Dicci cosa ti serve e in che quantità. Luca ti prepara un preventivo dedicato.","Tell us what you need and how much. Luca will prepare a dedicated quote.")}</p><p class="azioni"><a class="btn scuro" href="{wa(t("Ciao Luca, ho un negozio o un ristorante e vorrei un preventivo.","Hello Luca, I run a shop or a restaurant and I would like a quote."))}">{WASVG}{t("Chiedi un preventivo","Ask for a quote")}</a></p></div></div></section>'
FAQ=[(("Perché non vedo i prezzi?","Why are there no prices?"),("Perché dipendono da quantità, consegna e tipo di cliente. Scegli quello che ti serve e Luca ti manda un preventivo chiaro su WhatsApp. Non sei impegnato finché non lo accetti.","Because they depend on quantity, delivery and type of customer. Choose what you need and Luca sends you a clear quote on WhatsApp. You are not committed until you accept it.")),
 (("Quale formato di olio scelgo?","Which size of oil should I choose?"),("Le bottiglie vanno bene per la tavola o per un regalo. Le lattine da 2 e 3 litri sono per tutti i giorni. Il bag in box da 5 litri protegge l'olio dall'aria anche dopo l'apertura.","Bottles suit the table or a gift. The 2 and 3 litre tins are for everyday use. The 5 litre bag in box keeps air away from the oil even after opening.")),
 (("Quanto costa la spedizione?","How much is shipping?"),("Si paga una volta per ordine, non per prodotto. Trovi il costo per ogni zona nella tabella qui sotto.","It is charged once per order, not per product. The cost for each area is in the table below.")),
 (("Posso ritirare in azienda?","Can I collect at the farm?"),("Sì, ed è gratis. Siamo a Coste di Trevi: chiama prima di partire, così ci trovi.","Yes, and it is free. We are at Coste di Trevi: call before you set off, so we are there.")),
 (("Spedite all'estero?","Do you ship abroad?"),("Sì, in molti paesi europei: li trovi nella tabella. Se il tuo non c'è, scrivici.","Yes, to many European countries: they are listed in the table. If yours is missing, write to us.")),
 (("Il pecorino è fatto con latte crudo?","Is the pecorino made with raw milk?"),("Sì, con il latte crudo delle nostre pecore. Se sei in gravidanza o hai difese immunitarie basse, chiedi prima al tuo medico.","Yes, with raw milk from our own sheep. If you are pregnant or have a weakened immune system, ask your doctor first."))]
def faq(c):
    i=0 if c.l=='it' else 1; c.faq=[(a[i],b[i]) for a,b in FAQ]
    return f'<section class="faq"><div class="wrap"><h2>{c.t("Domande frequenti","Questions people ask")}</h2><div>{"".join(f"<details><summary>{e(a)}</summary><p>{e(b)}</p></details>" for a,b in c.faq)}</div></div></section>'
def passi(c):
    t=c.t; q=[(t("Riempi il carrello","Fill the cart"),t("Scegli prodotti, quantità e zona di consegna.","Choose products, quantities and delivery area.")),(t("Mandalo a Luca","Send it to Luca"),t("Gli arriva su WhatsApp come immagine, con tutto quello che hai scelto.","It reaches him on WhatsApp as a picture, with everything you chose.")),(t("Ricevi il preventivo","Get your quote"),t("Luca ti risponde con prezzo, giorno di consegna e modo di pagamento. Decidi tu dopo averlo letto.","Luca replies with the price, delivery day and how to pay. You decide once you have read it."))]
    return f'<section class="passi"><div class="wrap"><h2>{t("Come funziona","How it works")}</h2><ol>{"".join(f"<li><h3>{a}</h3><p>{d}</p></li>" for a,d in q)}</ol></div></section>'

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
    return (f'<section class="chiusura"><div class="wrap"><h2>{tit}</h2><p>{sub}</p>'
      f'<p class="azioni"><a class="btn verde" href="{wa(msg)}">{WASVG}{t("Scrivici su WhatsApp","Message us on WhatsApp")}</a>'
      +(f'<a class="btn" href="tel:{PERS[0][2]}">Chiama Marco</a>' if tel else f'<a class="btn vuoto" href="{c.u("shop")}">{t("Vai allo shop","Go to the shop")}</a>' if c.k!='shop' else '')+'</p></div></section>')
def piede(c):
    t=c.t; voc=[('olio',t('Olio','Olive oil')),('formaggi',t('Formaggi','Cheese'))]+([('noci','Noci'),('legna','Legna')] if c.l=='it' else [])+[('shop','Shop'),('contatti',t('Contatti','Contact'))]
    return (f'<footer class="piede"><div class="wrap"><div class="piede-logo">{SVGLOGO}<p>Azienda Medei<br>Loc. le Case N.5<br>06039 Coste di Trevi (PG)<br>{t("P.IVA","VAT no. IT")} {PIVA}</p></div>'
      f'<ul>{"".join(f"<li><a href={chr(34)}{c.u(k)}{chr(34)}>{n}</a></li>" for k,n in voc)}</ul>'
      f'<ul>{"".join(f"<li><a href={chr(34)}tel:{x}{chr(34)}>{n} {f}</a></li>" for n,f,x in PERS)}<li><a href="mailto:azienda.medei@gmail.com">azienda.medei@gmail.com</a></li><li><a href="{c.rel}{t("privacy/","en/privacy/")}">Privacy</a></li></ul></div></footer>')
def carrello(c):
    t=c.t; z=''.join(f'<option value="{x["id"]}">{e(x["zona"] if c.l=="it" else x["zona_en"])}</option>' for x in P['spedizioni'])
    riga_sub=f'<div><dt>{t("Prodotti","Products")}</dt><dd data-sub></dd></div>' if PZ else ''
    riga_tot='<div class="tot"><dt data-tot-nome></dt><dd data-tot></dd></div>' if PZ else f'<div><dt>{t("Prezzo dei prodotti","Product price")}</dt><dd>{t("te lo scrive Luca","Luca will tell you")}</dd></div>'
    return f'''<dialog class="carrello" id="carrello" aria-labelledby="car-t"><form method="dialog" class="car-testa"><h2 id="car-t">{t("Il tuo carrello","Your cart")}</h2><button class="chiudi" aria-label="{t("Chiudi","Close")}">✕</button></form>
<div class="car-corpo"><div class="car-vuoto" data-vuoto><p>{t("Il carrello è vuoto.","Your cart is empty.")}</p><a class="btn" href="{c.u("shop")}" data-chiudi>{t("Scegli dallo shop","Choose from the shop")}</a></div>
<ul class="car-voci" data-voci></ul><button type="button" class="svuota" data-svuota data-pieno>{t("Svuota il carrello","Empty the cart")}</button><div class="car-consigli" data-consigli hidden><h3>{t("La spedizione resta uguale se aggiungi","Shipping stays the same if you add")}</h3><ul></ul></div>
<div class="car-dati" data-pieno><fieldset class="tipo"><legend>{t("Per chi è?","Who is it for?")}</legend><label><input type="radio" name="tipo" value="0" checked><span>{t("Per me","For me")}</span></label><label><input type="radio" name="tipo" value="1"><span>{t("Negozio o ristorante","Shop or restaurant")}</span></label></fieldset><label>{t("Dove consegniamo?","Where do we deliver?")}<select data-zona><option value="">{t("Scegli la zona","Choose the area")}</option>{z}</select><span class="errore" data-err="zona" hidden>{t("Scegli dove consegniamo, così calcoliamo la spedizione.","Choose where we deliver, so we can add shipping.")}</span></label>
<label>{t("Nome e cognome","Full name")}<input type="text" data-nome autocomplete="name"><span class="errore" data-err="nome" hidden>{t("Scrivi il tuo nome.","Write your name.")}</span></label>
<label data-solo-consegna>{t("Indirizzo di consegna","Delivery address")}<input type="text" data-indirizzo autocomplete="street-address" placeholder="{t("Via, numero, CAP, città","Street, number, postcode, town")}"><span class="errore" data-err="indirizzo" hidden>{t("Scrivi via, CAP e città.","Write street, postcode and town.")}</span></label>
<label>{t("Note","Notes")} <small>{t("facoltative","optional")}</small><textarea rows="2" data-note></textarea></label></div></div>
<div class="car-fine" data-pieno><dl>{riga_sub}<div><dt>{t("Spedizione","Shipping")}</dt><dd data-sped></dd></div>{riga_tot}</dl>
<button type="button" class="btn verde" data-prepara>{t("Prepara la richiesta","Prepare the request")}</button><p class="car-nota" data-nota>{t("Non paghi adesso e non sei impegnato. Luca ti manda il preventivo su WhatsApp.","You don't pay now and you are not committed. Luca sends you a quote on WhatsApp.")}</p>
</div>
<div class="car-ordine" data-ordine hidden><p class="car-ordine-t" tabindex="-1">{t("Ecco la tua richiesta. Mandala a Luca in due passaggi.","Here is your request. Send it to Luca in two steps.")}</p><button type="button" class="anteprima" data-ingrandisci aria-expanded="false"><img data-img alt=""><span>{t("Tocca per ingrandire","Tap to enlarge")}</span></button><ol><li data-passo1><b>{t("Apri la chat con Luca","Open the chat with Luca")}</b><p>{t("Il messaggio è già scritto: premi invio.","The message is already written: press send.")}</p><a class="btn verde" data-chat href="#" target="_blank" rel="noopener">{WASVG}{t("Apri la chat","Open the chat")}</a></li><li data-passo2><b>{t("Manda l'immagine","Send the picture")}</b><p data-aiuto></p><button type="button" class="btn" data-manda></button></li></ol><div class="car-fatto" data-fatto tabindex="-1" hidden><h3>{t("Fatto?","Done?")}</h3><p>{t("Se l'immagine è nella chat, la richiesta è arrivata. Luca ti risponde su WhatsApp con il preventivo.","If the picture is in the chat, your request has arrived. Luca will send the quote on WhatsApp.")}</p><button type="button" class="btn" data-concluso>{t("Sì, svuota il carrello","Yes, empty the cart")}</button></div><button type="button" class="svuota" data-modifica>{t("Torna al carrello","Back to the cart")}</button></div>
<div class="car-annulla" data-annulla hidden role="status"><span>{t("Carrello svuotato","Cart emptied")}</span><button type="button" data-ripristina>{t("Annulla","Undo")}</button></div></dialog>'''
def bassa(c):
    t=c.t; return (f'<nav class="bassa" aria-label="{t("Azioni rapide","Quick actions")}"><a href="{c.u("shop")}">{t("Prodotti","Products")}</a><button type="button" data-carrello>{t("Carrello","Cart")} <b data-tot-bassa></b></button>'
      f'<a class="v" href="{wa(t("Ciao Luca, ti contatto per avere informazioni sulla azienda Medei.","Hello Luca, I would like some information about Azienda Medei."))}">{WASVG}<span class="solo-voce">WhatsApp</span></a></nav>')
def seo(path):
    h=open(OLD+path+'index.html',encoding='utf8').read(); a=re.search(r'<title>(.*?)</title>\s*<meta name="description" content="(.*?)"',h,re.S); return html.unescape(a[1]),html.unescape(a[2])
SEO=json.load(open(H+'/m/seo.json')) if os.path.exists(H+'/m/seo.json') else {p:seo(p) for a in PAG.values() for p in a if p is not None}
json.dump(SEO,open(H+'/m/seo.json','w'),ensure_ascii=False,indent=1)
def ld(c,og):
    o=[]
    if c.k in('home','contatti'):
        o.append({"@context":"https://schema.org","@type":"LocalBusiness","name":"Azienda Medei","description":"Allevamento ovino, caseificio, uliveti, frantoio e noceti","url":DOM+'/',"image":og,"email":"azienda.medei@gmail.com","telephone":"+"+WA,"vatID":"IT"+PIVA,
          "address":{"@type":"PostalAddress","streetAddress":"Loc. le Case N.5","postalCode":"06039","addressLocality":"Coste di Trevi","addressRegion":"PG","addressCountry":"IT"}})
    for g in dict.fromkeys(c.prod):
        if c.k=='home' or not PZ: break
        pz=[v['prezzo'] for v in voci(g)]; i=0 if c.l=='it' else 1
        of={"@type":"Offer","price":f'{pz[0]:.2f}',"priceCurrency":"EUR","availability":"https://schema.org/InStock","url":f'{DOM}/{c.path}'} if len(pz)==1 else {"@type":"AggregateOffer","lowPrice":f'{min(pz):.2f}',"highPrice":f'{max(pz):.2f}',"offerCount":len(pz),"priceCurrency":"EUR"}
        o.append({"@context":"https://schema.org","@type":"Product","name":PR[g]['n'][i],"description":PR[g]['d'][i],"image":f'{DOM}/img/{PR[g]["im"]}-900.webp',"brand":{"@type":"Brand","name":"Azienda Medei"},"offers":of})
    if getattr(c,'faq',None): o.append({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":a,"acceptedAnswer":{"@type":"Answer","text":b}} for a,b in c.faq]})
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
<link rel="stylesheet" href="{r}css/stile.css?v={V}">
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
{compagno(c)}
<p class="solo-voce" id="annuncio" aria-live="polite"></p>
<script src="{r}dati/prezzario.js?v={V}"></script>
<script src="{r}js/sito.js?v={V}" defer></script>
{'' if semplice else f'<script src="{r}js/vendor/gsap.min.js" defer></script><script src="{r}js/vendor/ScrollTrigger.min.js" defer></script><script src="{r}js/vendor/SplitText.min.js" defer></script><script src="{r}js/vendor/lenis.min.js" defer></script><script src="{r}js/movimento.js?v={V}" defer></script>'}
</body>
</html>
'''
def apertura(c,h1,sub,az='',foto=None,video=None,alt='',pos='',cl=''):
    r=c.rel
    if video: m=(f'<video class="testa-media" autoplay muted loop playsinline preload="metadata" poster="{r}video/{video}-largo.webp" aria-hidden="true"><source media="(max-width:820px)" src="{r}video/{video}-alto.mp4" type="video/mp4"><source src="{r}video/{video}-largo.mp4" type="video/mp4"></video>')
    else:
        m=pic(c,foto,alt,'100vw',cls='testa-media',lazy=False).replace('style="',f'style="object-position:{pos or "50% 50%"};')
        if foto in TEL: m=f'<picture><source media="(max-width:820px)" srcset="{r}img/{foto}-tel.webp">{m}</picture>'
    return f'<section class="testa {cl}"><div class="testa-quadro">{m}</div><div class="testa-testo wrap"><h1>{h1}</h1><p>{sub}</p>{f"<p class=azioni>{az}</p>" if az else ""}</div></section>'
def bt(h,x,cl=''): return f'<a class="btn {cl}" href="{h}">{x}</a>'
def recensioni(c):
    t=c.t
    q=lambda it,en,o:(f'<p>{t(it,en)}</p>',lambda n,o:f'<footer>{n}{f" <small>{t("tradotta dall’inglese","translated from Italian")}</small>" if o!=c.l else ""}</footer>')
    P1,F1=q("Ho assaggiato l'olio nuovo sia filtrato sia non filtrato. Tutti e due hanno un gran profumo, erbaceo con note di carciofo, e un gusto ben equilibrato tra oliva, piccante e amaro. Una vera scoperta.","I tasted both the new oil unfiltered and the new oil filtered. They both have great nose, grassy with the aroma of artichoke, and the taste is well balanced between the olives, pepperiness, and bitterness. A real find.",0)
    P2,F2=q("Una esperienza indimenticabile, formaggio ottimo, vi consiglio a tutti questa esperienza","An unforgettable experience, excellent cheese, I recommend it to everyone",0)
    P3,F3=q("Un posto tranquillo e bellissimo","A quiet and beautiful place",0)
    return f'''<section class="voci"><div class="wrap"><blockquote class="voce-grande">{P1}{F1("Giustizia Tower","en")}</blockquote>
<div class="voci-altre"><blockquote>{P2}{F2("Samuele Mondi","it")}</blockquote><blockquote>{P3}{F3("Barbara Pirolo","it")}</blockquote>
<p class="voto"><b>{t("4,9","4.9")}</b><span>{t("su 5, da 15 recensioni su Google","out of 5, from 15 Google reviews")}<br><a href="{REC}" rel="noopener">{t("Leggile tutte","Read them all")}</a></span></p></div></div></section>'''

exec(open(H+'/pagine.py',encoding='utf8').read())
