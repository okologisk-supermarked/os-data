# Bygger søgeindeks for Økologisk-Supermarked (site 26) via DanDomain API -> os-data/sog/indeks.json
import sys,json,re,time,os
D=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,D)
from dd import *
from concurrent.futures import ThreadPoolExecutor
SITE=int(sys.argv[1]) if len(sys.argv)>1 else 26  # 26 = Økologisk-Supermarked, 27 = Helsekost-Ekspres
CUR='DKK' if SITE==26 else 'DKK2'
UD='indeks.json' if SITE==26 else 'indeks_he.json'
DOM=re.compile(r'^https?://[^/]+')
SKIP=re.compile(r'^(HELSAM|3784|3806|3814|3846|146$|organic|3844)',re.I)
def page(o,inc):
    for t in range(4):
        try: return call('GET',f'/sites/{SITE}/products?limit=100&offset={o}&notHidden=true&currency={CUR}&include={inc}')['items']
        except Exception as e: err=e; time.sleep(2)
    raise err
with ThreadPoolExecutor(6) as ex: pages=list(ex.map(lambda o:page(o,'prices,manufacturers,categories,customfields'),range(0,9500,100)))
items=[i for p in pages for i in p]
# salgstal fra /products
def ppage(o):
    for t in range(4):
        try: return call('GET',f'/products?limit=100&offset={o}')['items']
        except Exception as e: err=e; time.sleep(2)
    raise err
with ThreadPoolExecutor(6) as ex: pp=list(ex.map(ppage,range(0,11500,100)))
sales={p['number'].strip():p.get('salesCount') or 0 for x in pp for p in x}
def cpage(o):
    for t in range(4):
        try: return call('GET',f'/sites/{SITE}/categories?limit=100&offset={o}')['items']
        except Exception as e: err=e; time.sleep(2)
    raise err
with ThreadPoolExecutor(6) as ex: cp=list(ex.map(cpage,range(0,1300,100)))
catmap={}
# Personlig pleje og alle undergrupper (kategorifiltrenes Naturkosmetik/Allergivenlig vises kun her, Johnny 15-11-2026)
NATK={'M4','M6','M7','M9','M10','M15','M16'}  # NaTrue, Ecocert, Soil Association, BDIH, EcoControl, COSMOS
def gpage(o):
    for t in range(4):
        try: return call('GET',f'/categories?limit=100&offset={o}')['items']
        except Exception as e: err=e; time.sleep(2)
    raise err
with ThreadPoolExecutor(6) as ex: gp=[c for x in ex.map(gpage,range(0,1500,100)) for c in x]
_idn={c['id']:c['number'] for c in gp};_kids={}
for c in gp:
    for pi in (c.get('parentIds') or []): _kids.setdefault(_idn.get(pi,pi),[]).append(c['number'])
def _ned(n,s):
    for k in _kids.get(n,[]):
        if k not in s: s.add(k);_ned(k,s)
    return s
PPN=set()
for c in gp:
    nm=next((t.get('name') for t in ((c.get('texts') or {}).get('items') or []) if t.get('siteId')==26),'') or ''
    if nm.strip().lower()=='personlig pleje': PPN|=_ned(c['number'],{c['number']})
PPU=set();PPNAVN=set()
for x in cp:
    for c in x:
        if c.get('hidden') or SKIP.match(str(c.get('id',''))) or not c.get('name') or not c.get('url'): continue
        catmap.setdefault(c['name'].strip(),DOM.sub('',c['url']))
        if str(c.get('id')) in PPN: PPNAVN.add(c['name'].strip()); PPU.add(re.sub(r'c\d+\.html$','c1.html',DOM.sub('',c['url'])))
brandmap={}
# Pris fra Google-feedet = den pris kunden faktisk ser i butikken. Avance-prissatte varer (unitPrice 0)
# får ellers en for lav pris fra DanDomains API-incVAT; feedet har den rigtige pris, også tilbud (sale_price).
# Feed-id == varenummer. Falder tilbage til API-prisen, hvis varen ikke er i feedet. (Johnny 07-12-2026)
import urllib.request
FEED={26:'https://www.okologisk-supermarked.dk/admin/modules/productfeed/google?feedChecksum=f38bbb64f2cd0e86567ab27ca94ac385&siteId=26',
      27:'https://helsekost-ekspres.dk/admin/modules/productfeed/google?feedChecksum=8fe55b8220ec20065a7c499279006e75&siteId=27'}
def _fnum(s):
    try: return round(float(str(s).split()[0].replace(',','.')),2)
    except Exception: return None
def hent_feed(site):
    m={}
    try:
        req=urllib.request.Request(FEED[site],headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=180) as r: xml=r.read().decode('utf-8','replace')
    except Exception as e:
        print('ADVARSEL: kunne ikke hente feed',site,'-',e,'- bruger API-pris'); return m
    for mt in re.finditer(r'<item>(.*?)</item>',xml,re.S):
        b=mt.group(1)
        idm=re.search(r'<g:id><!\[CDATA\[(.*?)\]\]></g:id>',b) or re.search(r'<g:id>([^<]+)</g:id>',b)
        if not idm: continue
        def gv(tag):
            mm=re.search(r'<g:'+tag+r'><!\[CDATA\[(.*?)\]\]>',b) or re.search(r'<g:'+tag+r'>([^<]+)</g:'+tag+'>',b)
            return mm.group(1).strip() if mm else ''
        m[idm.group(1).strip()]={'price':_fnum(gv('price')),'sale':_fnum(gv('sale_price'))}
    return m
FEEDMAP=hent_feed(SITE)
print('feed',SITE,len(FEEDMAP),'varer')
out=[];seen=set()
for i in items:
    nr=(i.get('productNumber') or '').strip()
    if not nr or nr in seen or i.get('isHidden'): continue
    if SITE==27 and '(KOPI)' in nr.upper(): continue  # ingen stop madspild på HE
    seen.add(nr)
    pr=(i.get('prices') or {}).get('items') or [{}]
    p0=next((x for x in pr if str(x.get('b2BGroupId','0'))=='0' and x.get('amount',1)==1),pr[0])
    a_price=p0.get('specialOfferIncVAT') if p0.get('isSpecialOffer') else p0.get('incVAT')
    a_before=p0.get('incVAT') if p0.get('isSpecialOffer') and p0.get('incVAT',0)>(a_price or 0) else 0
    fp=FEEDMAP.get(nr)   # feed-pris = den faktiske butikspris (korrekt for avance-varer)
    if fp and fp.get('price') is not None:
        # sale_price med: også 0,00 (gratis stop madspild-varer) tæller som tilbudspris
        if fp.get('sale') is not None and 0<=fp['sale']<fp['price']:
            price=fp['sale']; before=fp['price']
        else:
            price=fp['price']; before=0
    else:
        price=a_price; before=a_before
    if not price and price!=0: continue
    if SITE==27 and not price: continue
    m0=((i.get('manufacturers') or [{}])[0] or {}) if i.get('manufacturers') else {}
    brand=(m0.get('name') or '').strip()
    if brand and m0.get('link'): brandmap.setdefault(brand,DOM.sub('',m0['link']))
    cats=[c.get('name','') for c in ((i.get('categories') or {}).get('items') or []) if c.get('name') and not SKIP.match(str(c.get('id','')))]
    url=DOM.sub('',i.get('url') or '')
    f7=((i.get('customFields') or {}).get('customField07') or '').upper()  # mærker -> filtre i søgningen
    k7=set(x for x in f7.split('#') if x)
    mk=('o' if re.search(r'#M[12]#',f7) else '')+('v' if re.search(r'#(E3|M8)#',f7) else '')+('g' if '#E4#' in f7 else '')+('s' if '#E7#' in f7 else '')+('n' if k7&NATK else '')+('a' if 'M12' in k7 else '')
    img=i.get('image') or ''
    out.append([nr,i.get('name','').strip(),url,img,round(price or 0,2),round(before or 0,2),brand,'|'.join(dict.fromkeys(cats)),sales.get(nr,0),i.get('barcode') or '',1 if (i.get('stockCount') or 0)>0 else 0,i.get('sortOrder') if i.get('sortOrder') is not None else 99999,mk])
# "Mest købte lige nu": antal ordrer pr. vare på ØS de seneste 3 dage, fyldt op med de seneste 30 dage
import datetime
def opage(start,o):
    for t in range(4):
        try: return call('GET',f'/orders?start={start}&limit=100&offset={o}&include=lines')
        except Exception as e: err=e; time.sleep(2)
    raise err
nu=datetime.datetime.now(); start=(nu-datetime.timedelta(days=30)).date().isoformat(); ordrer=[]; off=0
while True:
    d=opage(start,off); ordrer+=d['items']
    if not d.get('hasMore'): break
    off+=100
c3,c30={},{}
for o in ordrer:
    if o.get('siteID')!=SITE or o.get('incomplete') or o['orderStateInfo']['name'].strip().lower()=='afviste': continue
    ny=(nu-datetime.datetime.fromisoformat(o['createdDate'][:19])).total_seconds()<=3*86400
    for nr in {(l.get('productNumber') or '').strip() for l in o['lines']['items'] if not l.get('lineType') and not l.get('isCredited')}:
        c30[nr]=c30.get(nr,0)+1
        if ny: c3[nr]=c3.get(nr,0)+1
paa=[r for r in out if r[10]==1]
mest=[r[0] for r in sorted([r for r in paa if c3.get(r[0])],key=lambda r:(-c3[r[0]],-c30.get(r[0],0),-r[8]))][:24]
if len(mest)<24: mest+=[r[0] for r in sorted([r for r in paa if c30.get(r[0]) and r[0] not in mest],key=lambda r:(-c30[r[0]],-r[8]))][:24-len(mest)]
print('ordrer',len(ordrer),'mest',len(mest),'heraf 3 dage',sum(1 for n in mest if c3.get(n)))
# "Populære kategorier lige nu": ordrer pr. kategori de seneste 3 dage (fyldt op med 30 dage)
INTERN=re.compile(r'^lager |tilbud|discount|stop madspild|outlet|køb europæisk|nyhed|bedst|kampagne|black ?friday|gratis|kopi',re.I)
def katcount(cc):
    k={}
    for nr,n in cc.items():
        r=ix.get(nr)
        if not r: continue
        for g in dict.fromkeys(x for x in r[7].split('|') if x):
            if INTERN.search(g) or g not in catmap: continue
            k[g]=k.get(g,0)+n
    return k
ix={r[0]:r for r in out}
k3,k30=katcount(c3),katcount(c30)
kat=[g for g in sorted(k3,key=lambda g:(-k3[g],-k30.get(g,0)))][:10]
if len(kat)<10: kat+=[g for g in sorted(k30,key=lambda g:-k30[g]) if g not in kat][:10-len(kat)]
kat=[[g,catmap[g]] for g in kat]
print('kat',[g for g,u in kat])
meta={'v':1,'t':time.strftime('%Y-%m-%dT%H:%M:%S'),'n':len(out),'f':['nr','navn','url','billede','pris','for','brand','grupper','salg','ean','lager','sort','maerker']}
json.dump({'meta':meta,'p':out,'k':catmap,'b':brandmap,'mest':mest,'kat':kat},open(os.path.join(D,UD),'w'),ensure_ascii=False,separators=(',',':'))
# lille fil til kategorifiltrene: varenr -> o/v/g/s (mærker), l (på lager), d (discount)
fm={}
for r in out:
    f=r[12]+('l' if r[10] else '')+('d' if 'Discount' in r[7].split('|') else '')
    if f: fm[r[0]]=f
# også brand- og temagrupper (fx Derma), hvor mindst halvdelen af varerne ligger i Personlig pleje
_tot={};_pp={}
for r in out:
    gs=[g for g in dict.fromkeys(r[7].split('|')) if g];erpp=any(g in PPNAVN for g in gs)
    for g in gs: _tot[g]=_tot.get(g,0)+1;_pp[g]=_pp.get(g,0)+(1 if erpp else 0)
for g,n in _tot.items():
    if n>=3 and _pp[g]*2>=n and g in catmap: PPU.add(re.sub(r'c\d+\.html$','c1.html',catmap[g]))
_bt={};_bp={}
for r in out:
    if not r[6]: continue
    erpp=any(g in PPNAVN for g in r[7].split('|'))
    _bt[r[6]]=_bt.get(r[6],0)+1;_bp[r[6]]=_bp.get(r[6],0)+(1 if erpp else 0)
for b,n in _bt.items():   # mærkesider (fx Derma)
    if n>=3 and _bp[b]*2>=n and brandmap.get(b): PPU.add(re.sub(r'c\d+\.html$','c1.html',brandmap[b]))
json.dump({'t':meta['t'],'m':fm,'pp':sorted(PPU)},open(os.path.join(D,'filter.json' if SITE==26 else 'filter_he.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(meta, os.path.getsize(os.path.join(D,UD)))

# Helsekost-Ekspres: "Gode tilbud lige nu" i kurv-popuppen (kurv/kurv_he.json)
if SITE==27:
    tb=[r for r in out if r[5] and r[10]==1]
    tb.sort(key=lambda r:r[11])
    rec=tb[:30]
    if len(rec)<24: rec+=[ix[n] for n in mest if n in ix and ix[n] not in rec][:24-len(rec)]
    os.makedirs(os.path.join(D,'..','kurv'),exist_ok=True)
    json.dump([[r[0],r[1],r[2],r[3],r[4],r[5]] for r in rec],open(os.path.join(D,'..','kurv','kurv_he.json'),'w'),ensure_ascii=False,separators=(',',':'))
    print('kurv_he',len(rec),'heraf tilbud',min(len(tb),30))
