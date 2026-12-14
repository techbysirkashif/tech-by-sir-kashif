#!/usr/bin/env python3
"""One-time extraction of homepage data into data/*.json (Phase 9).
Sources: index.html JS data (ARTICLES/SEO_META/FEATURED/PHONES/UI_STRINGS/EN_ARTICLES),
article pages (PAGE var, JSON-LD dates, og:image), tools/index.html, homepage FAQ markup.
Run: python3 extract_data.py  (needs node for JS eval)"""
import re, json, os, subprocess, sys, html as htmlmod

ROOT = os.path.dirname(os.path.abspath(__file__))
def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f: return f.read()

# ---------- 1. JS data via node ----------
node_code = r'''
const fs=require('fs');
const h=fs.readFileSync('index.html','utf8');
const scripts=[...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function extractVar(code,name){
  let start=code.indexOf('var '+name);
  let i=code.indexOf('=',start)+1;
  while(/\s/.test(code[i])) i++;
  let open=code[i]; let close=open==='['?']':'}';
  let depth=0,j=i,inStr=false,esc=false,q='';
  for(;j<code.length;j++){const c=code[j]; if(inStr){ if(esc)esc=false; else if(c==='\\')esc=true; else if(c===q)inStr=false; } else { if(c==='"'||c==="'"){inStr=true;q=c} else if(c===open)depth++; else if(c===close){depth--; if(depth===0){j++;break}} }}
  return code.slice(start,j)+';';
}
const s=scripts[9];
let code=['ARTICLES','SEO_META','COVER_EN','UI_STRINGS','FEATURED','PHONES','PHONE_EN'].map(n=>extractVar(s,n)).join('\n');
code += extractVar(scripts[10],'EN_ARTICLES');
const d=new Function(code+"; return {ARTICLES,SEO_META,FEATURED,PHONES,PHONE_EN,UI_STRINGS,COVER_EN,EN_ARTICLES};")();
// strip bodies
d.ARTICLES.forEach(a=>{delete a.body;});
Object.values(d.EN_ARTICLES).forEach(e=>{ const m=(e.b||'').match(/<p>([\s\S]*?)<\/p>/); e.ex = m? m[1].replace(/<[^>]+>/g,'').slice(0,220):''; delete e.b; });
fs.writeFileSync('/tmp/jsdata.json', JSON.stringify(d));
console.log('ok', d.ARTICLES.length);
'''
open('/tmp/extract.js','w').write(node_code)
r = subprocess.run(['node','/tmp/extract.js'], cwd=ROOT, capture_output=True, text=True)
print(r.stdout, r.stderr[:500])
js = json.load(open('/tmp/jsdata.json'))
UI = js['UI_STRINGS']; SEO = js['SEO_META']; FEAT = {f['id']: f for f in js['FEATURED']}
EN = js['EN_ARTICLES']; COVER_EN = js['COVER_EN']
by_id = {a['id']: a for a in js['ARTICLES']}

# ---------- 2. Article pages ----------
TOOL_SLUGS = {'percentage-calculator','passport-size-photo-maker','age-calculator','qr-code-generator',
 'image-to-pdf-converter','background-remover','word-pdf-converter','pta-tax-calculator',
 'electricity-bill-calculator','image-compressor','zakat-calculator','roman-urdu-to-urdu-converter',
 'image-downloader','watermark-remover','syllabus-maker','test-maker','cv-maker','tools'}
STATIC_SLUGS = {'about','contact','privacy-policy','cookie-policy','terms-and-conditions','reviews','messages'}
sm = read('sitemap.xml')
slugs = [u.rstrip('/').split('/')[-1] for u in re.findall(r'<loc>https://techbysirkashif\.com/([^<]+)</loc>', sm)]
article_slugs = [s for s in slugs if s not in TOOL_SLUGS and s not in STATIC_SLUGS]
print('article slugs:', len(article_slugs))

CAT_SLUG = {'mobile':'mobile-price-pakistan','launches':'new-launches','ai':'ai-tools','ai-photo':'ai-photo-editing',
 'earning':'online-earning','ai-news':'ai-news-trends','career':'career-cv','edu':'taleem-board-exams',
 'battery':'battery-charging','performance':'mobile-performance','laptop':'laptop-help','wifi':'wifi-internet',
 'security':'whatsapp-security','screen':'screen-touch','overheating':'overheating'}
# category for ids missing from ARTICLES (verified against homepage category counts summing to 41)
CAT_FIX = {'mobile-hang-ho-to-kya-karein-7-hal':'performance',
 'mobile-storage-full-ho-gayi-jagah-khali-karne-ka-tareeqa':'performance',
 'laptop-slow-hai-speed-barhane-ke-8-tareeqe':'laptop',
 'wifi-connect-nahi-ho-raha-whatsapp-nahi-chal-raha-hal':'wifi',
 'latest-mobiles-pakistan-november-2026-price-features':'launches',
 'mobile-battery-jaldi-khatam-hoti-hai-8-settings':'battery',
 'fast-battery-drain-causes-and-solutions':'battery'}
CAT_LABEL = {}
for a in js['ARTICLES']: CAT_LABEL[a['cat']] = a['catLabel']
CAT_LABEL.setdefault('battery','Battery & Charging')

MONTHS = {'Jan':1,'Feb':2,'Mar':3,'Apr':4,'May':5,'Jun':6,'Jul':7,'Aug':8,'Sep':9,'Oct':10,'Nov':11,'Dec':12}
def parse_date(s):
    m = re.match(r'(\d{1,2}) (\w{3}) (\d{4})', s or '')
    if m: return f"{m.group(3)}-{MONTHS[m.group(2)]:02d}-{int(m.group(1)):02d}"
    return s

articles = []
for slug in article_slugs:
    a_html = read(f'{slug}/index.html')
    m = re.search(r'var PAGE\s*=\s*(\{.*?\});', a_html, re.S)
    page = {}
    if m:
        try: page = json.loads(m.group(1))
        except Exception: page = {}
    og = re.search(r'og:image" content="https://techbysirkashif\.com/(assets/art-(\d+)(?:-v\d+)?\.jpg)"', a_html)
    aid = int(og.group(2)) if og else None
    img = og.group(1) if og else f'assets/art-{aid}.jpg'
    base = by_id.get(aid, {})
    seo = SEO.get(str(aid), {}) if aid else {}
    if not seo and aid: seo = SEO.get(aid, {})
    date_pub = re.search(r'"datePublished":\s*"([^"]+)"', a_html)
    date_iso = date_pub.group(1) if date_pub else parse_date(base.get('date',''))
    # display date
    disp = base.get('date')
    if not disp and date_iso:
        y,mo,d = date_iso.split('-'); disp = f"{int(d)} {[k for k,v in MONTHS.items() if v==int(mo)][0]} {y}"
    mins = base.get('mins')
    if not mins:
        mm = re.search(r'(\d+) min parhai', a_html); mins = int(mm.group(1)) if mm else 5
    cat = base.get('cat') or CAT_FIX.get(slug)
    assert cat, f'no category for {slug}'
    # hero img alt from article page
    alt_m = re.search(r'<img[^>]+src="[^"]*art-\d+\.jpg"[^>]*alt="([^"]*)"', a_html)
    en = EN.get(str(aid), {}) if aid else {}
    f = FEAT.get(aid)
    articles.append({
        'id': aid, 'slug': slug, 'cat': cat, 'catSlug': CAT_SLUG[cat],
        'catLabel': {'ur': CAT_LABEL[cat], 'en': CAT_LABEL[cat]},
        'title': {'ur': page.get('titleUr') or base.get('title',''), 'en': page.get('titleEn') or en.get('t') or base.get('title','')},
        'excerpt': {'ur': base.get('ex') or page.get('descUr',''), 'en': (f or {}).get('exEn') or en.get('ex') or page.get('descEn','')},
        'desc': {'ur': seo.get('desc') or page.get('descUr',''), 'en': page.get('descEn','')},
        'keywords': seo.get('kw', []),
        'date': date_iso, 'dateDisplay': disp, 'mins': mins,
        'image': img,
        'imageAlt': {'ur': base.get('imgAlt') or (alt_m.group(1) if alt_m else ''), 'en': (f or {}).get('altEn') or (alt_m.group(1) if alt_m else '')},
        'featured': False, 'featuredOrder': None,
    })
    if f:
        articles[-1]['featuredCard'] = {k: f[k] for k in ('badgeUr','badgeEn','chipUr','chipEn','lineUr','lineEn','ariaUr','ariaEn') if k in f}
# featured: keep first 6 of existing FEATURED order
feat_order = [f['id'] for f in js['FEATURED']][:6]
for a in articles:
    if a['id'] in feat_order:
        a['featured'] = True; a['featuredOrder'] = feat_order.index(a['id']) + 1
articles.sort(key=lambda a: (a['date'] or '', a['id'] or 0), reverse=True)
print('articles:', len(articles), 'featured:', [a['id'] for a in articles if a['featured']])
from collections import Counter
print(Counter(a['cat'] for a in articles))

# ---------- 3. Categories ----------
h = read('index.html')
cat_cards = re.findall(r'data-filter-card="([^"]+)"[^>]*aria-label="([^"]*)".*?<svg.*?</svg>', h, re.S)
icons = {}
for m in re.finditer(r'data-filter-card="([^"]+)".*?(<svg.*?</svg>)', h, re.S):
    icons[m.group(1)] = m.group(2)
KEY = {'mobile':'Mobile','launches':'Launches','ai':'Ai','ai-photo':'AiPhoto','earning':'Earning','ai-news':'AiNews',
 'career':'Career','edu':'Edu','battery':'Battery','performance':'Performance','laptop':'Laptop','wifi':'Wifi',
 'security':'Security','screen':'Screen','overheating':'Overheating'}
def ui(k, lang='u'):
    v = UI.get(k, {}); return v.get(lang, '') if isinstance(v, dict) else ''
cats = []
for cat, slug in CAT_SLUG.items():
    k = KEY[cat]
    title_ur = ui(f'cat{k}Title') or CAT_LABEL[cat]
    # card title in markup for some
    cats.append({
        'key': cat, 'slug': slug,
        'title': {'ur': title_ur, 'en': ui(f'cat{k}Title','e') or title_ur},
        'tag': {'ur': ui(f'cat{k}Tag'), 'en': ui(f'cat{k}Tag','e')},
        'desc': {'ur': ui(f'cat{k}Desc'), 'en': ui(f'cat{k}Desc','e')},
        'icon': icons.get(cat, ''),
        'count': sum(1 for a in articles if a['cat'] == cat),
    })
# fix titles from markup where UI key missing (mobile/ai titles are plain text in card)
for c in cats:
    if c['key'] == 'mobile': c['title'] = {'ur':'Mobile Price in Pakistan','en':'Mobile Price in Pakistan'}
    if c['key'] == 'ai': c['title'] = {'ur':'AI Tools','en':'AI Tools'}
    if c['key'] == 'edu' and not c['title']['en']: c['title']['en'] = 'Education'
print('cats:', [(c['key'], c['count']) for c in cats])

# ---------- 4. Tools ----------
t_html = read('tools/index.html')
tools = []
# tool cards on /tools/: find anchors with tool slugs and nearby title/desc text
for slug in sorted(TOOL_SLUGS - {'tools'}):
    # title/desc from the tool page itself (h1 + meta description) — authoritative
    th = read(f'{slug}/index.html')
    t1 = re.search(r'<title>([^<]+)</title>', th)
    title = (t1.group(1).split('|')[0].strip() if t1 else slug)
    dm = re.search(r'name="description" content="([^"]+)"', th)
    desc = dm.group(1) if dm else ''
    # homepage card text if present (nicer short desc)
    tools.append({'slug': slug, 'url': f'/{slug}/', 'title': {'ur': title, 'en': title},
                  'desc': {'ur': desc, 'en': desc}, 'icon': ''})
# homepage tool cards: icon + short title/desc (ur) + i18n keys for en
for m in re.finditer(r'<a class="tool-home-card" href="/([^"]+)/">\s*<span class="tool-home-icon"[^>]*>([^<]+)</span>.*?<span class="tool-home-title" data-i18n-t="([^"]+)">([^<]+)</span><span class="tool-home-desc" data-i18n-t="([^"]+)">([^<]+)</span>', h, re.S):
    slug, icon, tk, title, dk, desc = m.groups()
    for t in tools:
        if t['slug'] == slug:
            t['icon'] = icon; t['title'] = {'ur': title, 'en': ui(tk,'e') or title}
            t['desc'] = {'ur': desc, 'en': ui(dk,'e') or desc}
HOME6 = ['cv-maker','passport-size-photo-maker','background-remover','image-to-pdf-converter','percentage-calculator','electricity-bill-calculator']
for t in tools: t['home'] = t['slug'] in HOME6
tools.sort(key=lambda t: (HOME6.index(t['slug']) if t['slug'] in HOME6 else 99, t['slug']))
print('tools:', len(tools), [t['slug'] for t in tools if t['home']])

# ---------- 5. Mobiles ----------
mobiles = []
for p in js['PHONES']:
    enp = js['PHONE_EN'].get(p['id'], {})
    art = next((a for a in articles if a['id'] == p.get('article')), None)
    mobiles.append({**p, 'en': enp, 'articleSlug': art['slug'] if art else None})
print('mobiles:', len(mobiles))

# ---------- 6. FAQ ----------
faqs = []
for m in re.finditer(r'<details class="faq-item"><summary data-i18n-t="(faq\d+q)">(.*?)</summary><p data-i18n="(faq\d+a)">(.*?)</p></details>', h, re.S):
    qk, q, ak, a = m.groups()
    faqs.append({'id': qk[:-1], 'q': {'ur': q.strip(), 'en': ui(qk,'e')}, 'a': {'ur': a.strip(), 'en': ui(ak,'e')}})
print('faqs:', [f['id'] for f in faqs])
HOME_FAQ = ['faq1','faq2','faq9','faq3','faq5','faq7']
for f in faqs:
    f['home'] = f['id'] in HOME_FAQ
    if f['id'] == 'faq7':
        # shortened homepage version: first two sentences of existing answer
        for lang in ('ur','en'):
            txt = f['a'][lang]
            parts = re.split(r'(?<=[.!؟])\s+', txt)
            f['aShort'] = f.get('aShort', {})
            f['aShort'][lang] = ' '.join(parts[:2])

os.makedirs(os.path.join(ROOT,'data'), exist_ok=True)
for name, data in [('articles', articles), ('categories', cats), ('tools', tools), ('mobiles', mobiles), ('faq', faqs)]:
    with open(os.path.join(ROOT,'data',name+'.json'),'w',encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print('wrote data/'+name+'.json')
# also save UI strings subset source for build
json.dump(UI, open('/tmp/uistrings.json','w'), ensure_ascii=False)
print('done')
