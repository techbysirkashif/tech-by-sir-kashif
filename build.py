#!/usr/bin/env python3
"""Tech by Sir Kashif — static build script (Phase 9).

Run:  python3 build.py

What it does (stdlib only, no network):
 1. Reads data/articles.json, data/categories.json, data/tools.json,
    data/mobiles.json, data/faq.json.
 2. Patches index.html between <!--BUILD:name--> ... <!--BUILD:/name--> markers
    (schema, stats, tools, latest, categories, featured, faq, popular)
    and assets/home.js mobiles data between /*BUILD:mobiles-data*/ markers.
 3. Generates /category/<slug>/ pages (15), /categories/, /articles/ list
    pages (12 per page), /mobile-prices/, /faq/.
 4. Regenerates sitemap.xml and _redirects.

Adding a new article: add one entry to data/articles.json (and the article
page folder), then run: python3 build.py
"""
import json, os, re, html as H
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://techbysirkashif.com'
def load(name):
    with open(os.path.join(ROOT, 'data', name), encoding='utf-8') as f: return json.load(f)
def esc(s): return H.escape(str(s), quote=True)

IMG_W = {}
try:
    IMG_W = load('img_widths.json')
except Exception:
    IMG_W = {}
def srcset_attrs(image, sizes):
    """Responsive srcset for card images: 640w variant + original (kept as largest)."""
    if not image.endswith('.webp'):
        return ''
    base = image.rsplit('.', 1)[0]
    var = base + '-640.webp'
    if not os.path.exists(os.path.join(ROOT, var)):
        return ''
    w = IMG_W.get(os.path.basename(image), 1200)
    var9 = base + '-900.webp'
    mid = f'/{var9} 900w, ' if os.path.exists(os.path.join(ROOT, var9)) else ''
    return f' srcset="/{var} 640w, {mid}/{image} {w}w" sizes="{sizes}"'
def strip_tags(s): return re.sub(r'<[^>]+>', '', str(s))
def plain(s): return re.sub(r'\s+', ' ', strip_tags(s)).strip()

# ---------- Phase 3 schema: shared entities (2026-12-15) ----------
PERSON_ID = SITE + '/about/#sir-kashif'
ORG_ID = SITE + '/#organization'
WEBSITE_ID = SITE + '/#website'
PERSON = {
    "@type": "Person",
    "@id": PERSON_ID,
    "name": "Kashif Shahzad",
    "alternateName": "Sir Kashif",
    "url": SITE + "/about/",
    "image": SITE + "/assets/sir-kashif-og-1200x630.jpg",
    "jobTitle": "Teacher & Digital Marketer",
    "knowsAbout": ["Physics", "Technology", "Digital Marketing", "Designing", "Website Development"],
}
ORG = {
    "@type": "Organization",
    "@id": ORG_ID,
    "name": "Tech by Sir Kashif",
    "url": SITE + "/",
    "logo": {"@type": "ImageObject", "url": SITE + "/assets/ai-brain-icon.webp", "width": 256, "height": 256},
    "founder": {"@id": PERSON_ID},
    "sameAs": ["https://www.facebook.com/profile.php?id=61597184294386"],
}

def image_size(relpath):
    """(width, height) for WebP/JPG/PNG via stdlib header parsing; None if unknown."""
    p = os.path.join(ROOT, relpath.lstrip('/'))
    try:
        with open(p, 'rb') as f: data = f.read(64 * 1024)
    except OSError:
        return None
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        fmt = data[12:16]
        if fmt == b'VP8X':
            w = 1 + int.from_bytes(data[24:27], 'little'); h = 1 + int.from_bytes(data[27:30], 'little')
            return w, h
        if fmt == b'VP8L':
            b0, b1, b2, b3 = data[21], data[22], data[23], data[24]
            w = 1 + (((b1 & 0x3F) << 8) | b0); h = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6))
            return w, h
        if fmt == b'VP8 ':
            w = int.from_bytes(data[26:28], 'little') & 0x3FFF; h = int.from_bytes(data[28:30], 'little') & 0x3FFF
            return w, h
        return None
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return int.from_bytes(data[16:20], 'big'), int.from_bytes(data[20:24], 'big')
    if data[:2] == b'\xff\xd8':
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF: i += 1; continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2):
                h = int.from_bytes(data[i + 5:i + 7], 'big'); w = int.from_bytes(data[i + 7:i + 9], 'big')
                return w, h
            seg = int.from_bytes(data[i + 2:i + 4], 'big')
            if seg < 2: break
            i += 2 + seg
    return None

def image_object(relpath, caption=None):
    obj = {"@type": "ImageObject", "url": SITE + "/" + relpath.lstrip('/')}
    size = image_size(relpath)
    if size: obj["width"], obj["height"] = size
    if caption: obj["caption"] = caption
    return obj

ARTICLES = load('articles.json')
CATS = load('categories.json')
TOOLS = load('tools.json')
MOBILES = load('mobiles.json')
FAQS = load('faq.json')
CAT_BY_KEY = {c['key']: c for c in CATS}
ART_BY_ID = {a['id']: a for a in ARTICLES}
ART_BY_SLUG = {a['slug']: a for a in ARTICLES}
BADGE = {'mobile':'badge-mobile','launches':'badge-launches','ai':'badge-ai','ai-photo':'badge-ai-photo',
 'earning':'badge-earning','ai-news':'badge-ai-news','career':'badge-career','edu':'badge-edu',
 'battery':'badge-battery','performance':'badge-performance','laptop':'badge-laptop','wifi':'badge-wifi',
 'security':'badge-security','screen':'badge-screen','overheating':'badge-overheating'}
TOOL_ICONS = {'electricity-bill-calculator':'⚡','pta-tax-calculator':'📱','image-compressor':'🗜️',
 'image-downloader':'⬇️','roman-urdu-to-urdu-converter':'🔤','watermark-remover':'🧹','zakat-calculator':'💰'}
POPULAR = [  # (url, ur label, en label) — Kashif's 8 popular searches (2026-12-14)
 ('/percentage-calculator/','Board Percentage Calculator','Board Percentage Calculator'),
 ('/pta-tax-calculator/','PTA Tax Calculator','PTA Tax Calculator'),
 ('/electricity-bill-calculator/','Bijli Bill Calculator','Electricity Bill Calculator'),
 ('/passport-size-photo-maker/','Passport Size Photo Maker','Passport Size Photo Maker'),
 ('/test-maker/','Test Maker','Test Maker'),
 ('/syllabus-maker/','Syllabus Maker','Syllabus Maker'),
 ('/cv-maker/','CV Maker','CV Maker'),
 ('/matric-admission-schedule-2027-punjab-board/','Matric Admission 2027 Schedule','Matric Admission 2027 Schedule')]
LINKIFY = {  # bold mention -> slug (FAQ answers)
 'Best Mobile Under 30000':'best-mobile-under-30000-in-pakistan',
 'Best Mobile Under 50000 in Pakistan':'best-mobile-under-50000-in-pakistan-2026',
 'Mobile Hang':'mobile-hang-ho-to-kya-karein-7-hal',
 'DigiSkills Free Courses':'digiskills-free-online-courses-pakistan-register-enrollment-guide',
 'Latest Mobiles November 2026':'latest-mobiles-pakistan-november-2026-price-features',
 'Mobile Ki Battery Jaldi Khatam Ho Rahi Hai? 7 Aam Wajah Aur Asaan Hal':'fast-battery-drain-causes-and-solutions',
 'Fast Battery Drain: 7 Common Causes and Easy Solutions':'fast-battery-drain-causes-and-solutions',
 'Muse AI Kya Hai? Meta Ka Personal AI Agent':'muse-ai-meta-personal-ai-agent'}
def linkify(txt):
    for text, slug in LINKIFY.items():
        txt = txt.replace(f'<b>{text}</b>', f'<a href="/{slug}/"><b>{text}</b></a>')
    return txt

def _trim(x): return re.sub(r'>\s+<', '><', x)
def card(a):
    cat = CAT_BY_KEY[a['cat']]
    search = esc((a['title']['ur'] + ' ' + a['title']['en'] + ' ' + a['excerpt']['ur'] + ' ' +
                  a['catLabel']['ur'] + ' ' + ' '.join(a.get('keywords', []))).lower())
    return _trim(f'''<article class="card" data-cat="{a['cat']}" data-search="{search}">
<a class="cover cov-{a['cat']}" href="/{a['slug']}/" aria-label="{esc(a['title']['ur'])} — article kholein" data-al-u="{esc(a['title']['ur'])} — article kholein" data-al-e="{esc(a['title']['en'])} — open the article"><img src="/{a['image']}"{srcset_attrs(a['image'], '(max-width:700px) 92vw, 400px')} alt="{esc(a['imageAlt']['ur'])}" data-alt-u="{esc(a['imageAlt']['ur'])}" data-alt-e="{esc(a['imageAlt']['en'])}" loading="lazy" width="640" height="416" /><span class="thumb-top"><span class="thumb-cat">{esc(a['catLabel']['ur'])}</span><span class="view-hint">Read More →</span></span><span class="thumb-bottom"><span class="thumb-bar"></span><b data-u="{esc(a['cover']['ur'])}" data-e="{esc(a['cover']['en'])}">{esc(a['cover']['ur'])}</b></span></a>
<div class="card-body"><div class="meta"><a class="badge {BADGE.get(a['cat'],'badge-help')}" href="/category/{cat['slug']}/">{esc(a['catLabel']['ur'])}</a><time datetime="{a['date']}">{esc(a['dateDisplay'])}</time><span>• {a['mins']} <span data-u="min parhai" data-e="min read">min parhai</span></span><span>• By Sir Kashif</span></div>
<h3><a href="/{a['slug']}/" data-u="{esc(a['title']['ur'])}" data-e="{esc(a['title']['en'])}">{esc(a['title']['ur'])}</a></h3>
<p data-u="{esc(a['excerpt']['ur'])}" data-e="{esc(a['excerpt']['en'])}">{esc(a['excerpt']['ur'])}</p>
<a class="readbtn" href="/{a['slug']}/" data-u="Read More — Poora Article Parhein →" data-e="Read More — Read the Full Article →">Read More — Poora Article Parhein →</a></div></article>''')

def feat_card(a):
    f = a.get('featuredCard', {})
    cat = CAT_BY_KEY[a['cat']]
    return _trim(f'''<article class="feat-card"><a class="feat-media" href="/{a['slug']}/" aria-label="{esc(f.get('ariaUr',''))}" data-al-u="{esc(f.get('ariaUr',''))}" data-al-e="{esc(f.get('ariaEn',''))}"><img src="/{a['image']}"{srcset_attrs(a['image'], '(max-width:700px) 92vw, 560px')} alt="{esc(a['imageAlt']['ur'])}" data-alt-u="{esc(a['imageAlt']['ur'])}" data-alt-e="{esc(a['imageAlt']['en'])}" loading="lazy" width="1024" height="576" /><span class="feat-badge" data-u="{esc(f.get('badgeUr',''))}" data-e="{esc(f.get('badgeEn',''))}">{esc(f.get('badgeUr',''))}</span><span class="feat-free" data-u="{esc(f.get('chipUr',''))}" data-e="{esc(f.get('chipEn',''))}">{esc(f.get('chipUr',''))}</span><b class="feat-line" data-u="{esc(f.get('lineUr',''))}" data-e="{esc(f.get('lineEn',''))}">{f.get('lineUr','')}</b></a>
<div class="feat-body"><div class="meta"><a class="badge {BADGE.get(a['cat'],'badge-help')}" href="/category/{cat['slug']}/">{esc(a['catLabel']['ur'])}</a><span>{esc(a['dateDisplay'])}</span><span>• {a['mins']} <span data-u="min parhai" data-e="min read">min parhai</span></span><span>• By Sir Kashif</span></div>
<h3><a href="/{a['slug']}/" data-u="{esc(a['title']['ur'])}" data-e="{esc(a['title']['en'])}">{esc(a['title']['ur'])}</a></h3>
<p data-u="{esc(a['excerpt']['ur'])}" data-e="{esc(a['excerpt']['en'])}">{esc(a['excerpt']['ur'])}</p>
<a class="readbtn" href="/{a['slug']}/" data-u="Read More — Poora Article Parhein →" data-e="Read More — Read the Full Article →">Read More — Poora Article Parhein →</a></div></article>''')

def cat_card(c, num):
    return f'''<a class="cat-card cat-{c['key']}" href="/category/{c['slug']}/" aria-label="{esc(c['title']['ur'])} — {c['count']} articles dekhein" data-al-u="{esc(c['title']['ur'])} — {c['count']} articles dekhein" data-al-e="{esc(c['title']['en'])} — see {c['count']} articles">
<span class="cat-top"><span class="cat-icon">{c['icon']}</span><span class="cat-num" aria-hidden="true">{num:02d}</span></span>
<span class="cat-body"><span class="tag" data-u="{esc(c['tag']['ur'])}" data-e="{esc(c['tag']['en'])}">{esc(c['tag']['ur'])}</span><span class="cat-title" data-u="{esc(c['title']['ur'])}" data-e="{esc(c['title']['en'])}">{esc(c['title']['ur'])}</span><span class="cat-desc" data-u="{esc(c['desc']['ur'])}" data-e="{esc(c['desc']['en'])}">{esc(c['desc']['ur'])}</span><span class="cat-foot"><span class="count"><b>{c['count']}</b> Articles</span><span class="cat-go"><span data-u="Dekhein" data-e="View">Dekhein</span> <span class="cat-arrow" aria-hidden="true">→</span></span></span></span>
</a>'''

def tool_card(t):
    icon = t.get('icon') or TOOL_ICONS.get(t['slug'], '🛠️')
    return f'''<a class="tool-home-card" href="{t['url']}">
<span class="tool-home-icon" aria-hidden="true">{icon}</span>
<span class="tool-home-body"><span class="tool-home-title" data-u="{esc(t['title']['ur'])}" data-e="{esc(t['title']['en'])}">{esc(t['title']['ur'])}</span><span class="tool-home-desc" data-u="{esc(t['desc']['ur'])}" data-e="{esc(t['desc']['en'])}">{esc(t['desc']['ur'])}</span><span class="tool-home-go"><span data-u="Tool Kholein" data-e="Open Tool">Tool Kholein</span> <span aria-hidden="true">→</span></span></span>
</a>'''

def faq_item(f, short=False):
    a_ur = linkify(f['aShort']['ur']) if short and 'aShort' in f else linkify(f['a']['ur'])
    a_en = linkify(f['aShort']['en']) if short and 'aShort' in f else linkify(f['a']['en'])
    extra = ''
    if short and 'aShort' in f:
        extra = ' <a href="/faq/" data-u="Poora jawab FAQ page par →" data-e="Full answer on the FAQ page →">Poora jawab FAQ page par →</a>'
    return f'''<details class="faq-item"><summary data-u="{esc(f['q']['ur'])}" data-e="{esc(f['q']['en'])}">{esc(f['q']['ur'])}</summary><p data-u="{esc(a_ur)}" data-e="{esc(a_en)}">{a_ur}{extra}</p></details>'''

def faq_schema(faqs, short_ids=()):
    ents = []
    for f in faqs:
        a = f['aShort']['ur'] if f['id'] in short_ids and 'aShort' in f else f['a']['ur']
        ents.append({'@type': 'Question', 'name': plain(f['q']['ur']),
                     'acceptedAnswer': {'@type': 'Answer', 'text': plain(a)}})
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': 'ur-PK', 'mainEntity': ents}

def patch(html_text, name, content, js=False):
    if js:
        pat = re.compile(r'(/\*BUILD:' + name + r'\*/).*?(/\*BUILD:/' + name + r'\*/)', re.S)
        new, n = pat.subn(lambda m: m.group(1) + '\n' + content + '\n' + m.group(2), html_text)
    else:
        pat = re.compile(r'(<!--BUILD:' + name + r'-->).*?(<!--BUILD:/' + name + r'-->)', re.S)
        new, n = pat.subn(lambda m: m.group(1) + '\n' + content + '\n' + m.group(2), html_text)
    assert n == 1, f'marker {name} not found exactly once ({n})'
    return new

# ---------- homepage ----------
latest = ARTICLES[:8]
featured = sorted([a for a in ARTICLES if a.get('featured')], key=lambda a: a['featuredOrder'])
home_faqs = [f for f in FAQS if f.get('home')]
home_faqs.sort(key=lambda f: ['faq1','faq2','faq9','faq3','faq5','faq7'].index(f['id']))
schema = [
 {'@context':'https://schema.org','@type':'WebSite','@id':WEBSITE_ID,'name':'Tech by Sir Kashif','url':SITE+'/',
  'inLanguage':['ur-PK','en'],'publisher':{'@id':ORG_ID},'potentialAction':{'@type':'SearchAction',
   'target':{'@type':'EntryPoint','urlTemplate':SITE+'/articles/?q={search_term_string}'},
   'query-input':'required name=search_term_string'}},
 dict({'@context':'https://schema.org'}, **ORG),
 faq_schema(home_faqs, short_ids={'faq7'}),
 {'@context':'https://schema.org','@type':'ItemList','name':'Latest Articles — Tech by Sir Kashif',
  'itemListElement':[{'@type':'ListItem','position':i+1,'url':f"{SITE}/{a['slug']}/",'name':plain(a['title']['ur'])} for i,a in enumerate(latest)]},
]
schema_html = '\n'.join(f'<script type="application/ld+json">\n{json.dumps(s, ensure_ascii=False)}\n</script>' for s in schema)

idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
idx = patch(idx, 'schema', schema_html)
idx = patch(idx, 'stats', f'''<div><b>{len(ARTICLES)}</b><span data-u="Guides tayyar" data-e="Guides ready">Guides tayyar</span></div>
<div><b>{len(CATS)}</b><span>Categories</span></div>
<div><b>100%</b><span data-u="Free parhna" data-e="Free to read">Free parhna</span></div>''')
idx = patch(idx, 'tools', '\n'.join(tool_card(t) for t in TOOLS if t.get('home')))
idx = patch(idx, 'latest', ''.join(card(a) for a in latest))
idx = patch(idx, 'categories', '\n'.join(cat_card(c, i+1) for i, c in enumerate(CATS)))
idx = patch(idx, 'featured', ''.join(feat_card(a) for a in featured))
idx = patch(idx, 'faq', '\n'.join(faq_item(f, short=(f['id'] == 'faq7')) for f in home_faqs))
pop = []
for url, ur, en in POPULAR:
    pop.append(f'<a href="{url}" data-u="{esc(ur)}" data-e="{esc(en)}">{esc(ur)}</a>')
idx = patch(idx, 'popular', '\n'.join(pop))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(idx)
print('index.html patched:', len(idx))

home_js = open(os.path.join(ROOT, 'assets', 'home.js'), encoding='utf-8').read()
phones = [{k: v for k, v in p.items() if k != 'en'} for p in MOBILES]
phone_en = {p['id']: p.get('en', {}) for p in MOBILES}
home_js = patch(home_js, 'mobiles-data',
                f"var PHONES={json.dumps(phones, ensure_ascii=False)};\nvar PHONE_EN={json.dumps(phone_en, ensure_ascii=False)};", js=True)
open(os.path.join(ROOT, 'assets', 'home.js'), 'w', encoding='utf-8').write(home_js)
print('home.js patched:', len(home_js))

# ---------- listing page shell ----------
LANG_JS = r'''<script>
var siteLang='ur';
function applyLang(){var en=siteLang==='en';document.documentElement.lang=en?'en':'ur-PK';
document.querySelectorAll('[data-u]').forEach(function(el){var v=el.getAttribute(en?'data-e':'data-u');if(v!==null)el.innerHTML=v;});
document.querySelectorAll('[data-al-u]').forEach(function(el){var v=el.getAttribute(en?'data-al-e':'data-al-u');if(v!==null)el.setAttribute('aria-label',v);});
document.querySelectorAll('[data-alt-u]').forEach(function(el){var v=el.getAttribute(en?'data-alt-e':'data-alt-u');if(v!==null)el.setAttribute('alt',v);});
document.querySelectorAll('.site-lang-btn').forEach(function(b){var on=b.getAttribute('data-site-lang')===siteLang;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on?'true':'false');});}
document.querySelectorAll('.site-lang-btn').forEach(function(b){b.addEventListener('click',function(){siteLang=b.getAttribute('data-site-lang');applyLang();});});
</script>'''
HEADER = '''<header class="site"><div class="wrap"><div class="nav">
<a class="logo" href="/"><span class="logo-mark"><img src="/assets/ai-brain-icon-96.webp" alt="Tech by Sir Kashif icon" width="48" height="48" /></span><span><b>Tech by Sir Kashif</b><span class="sub">Mobile • AI • Help Guides</span></span></a>
<nav class="navlinks" aria-label="Main menu"><a href="/">Home</a><a href="/mobile-prices/">Mobile Prices</a><a href="/tools/">Tools</a><a href="/categories/">Categories</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>
</div></div></header>
<div class="wrap lang-band"><div class="site-lang-toggle" role="group" aria-label="Website ki zuban chunein — Roman Urdu ya English" data-al-u="Website ki zuban chunein — Roman Urdu ya English" data-al-e="Choose the website language — Roman Urdu or English">
<button type="button" class="site-lang-btn active" data-site-lang="ur" aria-pressed="true">Roman Urdu</button><span class="site-lang-sep" aria-hidden="true">|</span><button type="button" class="site-lang-btn" data-site-lang="en" aria-pressed="false">English</button>
</div></div>'''
FOOTER = '''<footer><div class="wrap">
<div style="max-width:520px"><b style="font-family:'Bricolage Grotesque',sans-serif;font-size:1.1rem">Tech by Sir Kashif</b><br><span style="display:inline-block;margin-top:6px;line-height:1.65" data-u="Mobile prices, honest reviews, free AI tools aur mobile/laptop ke masail ka asaan hal — Pakistan ka apna tech blog, sab kuch asaan Roman Urdu mein." data-e="Mobile prices, honest reviews, free AI tools and easy fixes for mobile/laptop problems — Pakistan's own tech blog, everything in simple language.">Mobile prices, honest reviews, free AI tools aur mobile/laptop ke masail ka asaan hal — Pakistan ka apna tech blog, sab kuch asaan Roman Urdu mein.</span>
<div style="margin-top:14px;display:flex;gap:7px;flex-wrap:wrap">
<a href="/mobile-prices/" style="margin:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 11px;font-size:.8rem">Mobile Prices</a>
<a href="/category/ai-tools/" style="margin:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 11px;font-size:.8rem">AI Tools Urdu</a>
<a href="/categories/" style="margin:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 11px;font-size:.8rem">Categories</a>
<a href="/faq/" style="margin:0;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:6px 11px;font-size:.8rem">FAQ</a>
</div></div>
<nav aria-label="Footer"><a href="/about/">About Us</a><a href="/privacy-policy/">Privacy Policy</a><a href="/cookie-policy/">Cookie Policy</a><a href="/terms-and-conditions/">Terms &amp; Conditions</a><a href="/contact/">Contact</a><a href="/articles/">Latest Articles</a><a href="/mobile-prices/">Mobile Prices</a><a href="/faq/">FAQ</a><a href="/">Home</a><a href="https://www.facebook.com/profile.php?id=61597184294386" target="_blank" rel="noopener">Facebook Page</a></nav>
<div data-u="Qeematein December 2026 ki market ke hisaab se hain&lt;br&gt;aur change ho sakti hain. Khareedne se pehle&lt;br&gt;shop se confirm karein aur PTA approved check karein." data-e="Prices follow the December 2026 market&lt;br&gt;and can change. Before buying,&lt;br&gt;confirm with the shop and check PTA approval.">Qeematein December 2026 ki market ke hisaab se hain<br>aur change ho sakti hain. Khareedne se pehle<br>shop se confirm karein aur PTA approved check karein.</div>
<div class="foot-disclosure" data-u="Disclosure: Is website par kuch links affiliate ho sakte hain — TODO: Sir Kashif confirm karein ke affiliate links istemal hote hain ya nahi. Qeematein market ke hisaab se badal sakti hain." data-e="Disclosure: Some links on this website may be affiliate links — TODO: Sir Kashif to confirm whether affiliate links are used. Prices may change with the market.">Disclosure: Is website par kuch links affiliate ho sakte hain — TODO: Sir Kashif confirm karein ke affiliate links istemal hote hain ya nahi. Qeematein market ke hisaab se badal sakti hain.</div>
</div></footer>'''

def shell(title, desc, canonical, h1_ur, h1_en, body, schema_objs, og_image='/assets/sir-kashif-og-1200x630.jpg'):
    schemas = '\n'.join(f'<script type="application/ld+json">\n{json.dumps(s, ensure_ascii=False)}\n</script>' for s in schema_objs)
    cookie = '''<div id="cookieBanner" style="display:none;position:fixed;left:0;right:0;bottom:0;z-index:150;background:#0b1220;border-top:1px solid rgba(255,255,255,.16);padding:12px 16px;box-shadow:0 -8px 30px rgba(0,0,0,.45)" role="dialog" aria-label="Cookie consent"><div style="max-width:980px;margin:0 auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span id="cookieBannerText" style="flex:1;min-width:220px;font-size:.88rem;line-height:1.55;color:#EAEDF2" data-u="Ye website cookies istemal karti hai — behtar tajurba, analytics aur ads ke liye. Tafseel ke liye Cookie Policy parhein." data-e="This website uses cookies — for a better experience, analytics and ads. Read our Cookie Policy for details.">Ye website cookies istemal karti hai — behtar tajurba, analytics aur ads ke liye. Tafseel ke liye Cookie Policy parhein.</span><a href="/cookie-policy/" style="font-size:.88rem;font-weight:700;color:#7EC8F0" data-u="Cookie Policy" data-e="Cookie Policy">Cookie Policy</a><button type="button" id="cookieAccept" style="min-height:44px;background:#1841C9;color:#fff;border:0;border-radius:999px;padding:10px 20px;font:inherit;font-weight:800;cursor:pointer" data-u="Theek Hai" data-e="Accept">Theek Hai</button><button type="button" id="cookieClose" aria-label="Band karein" style="min-height:44px;min-width:44px;background:transparent;color:#EAEDF2;border:1px solid rgba(255,255,255,.3);border-radius:999px;font:inherit;font-weight:800;cursor:pointer">✕</button></div></div>
<script>(function(){try{var b=document.getElementById('cookieBanner');if(!b)return;if(localStorage.getItem('tbsr-cookie')==='yes'||sessionStorage.getItem('tbsr-cookie-hide')==='1')return;b.style.display='block';document.body.style.paddingBottom=(b.offsetHeight+16)+'px';document.getElementById('cookieAccept').addEventListener('click',function(){try{localStorage.setItem('tbsr-cookie','yes');}catch(e){}b.style.display='none';document.body.style.paddingBottom='';});document.getElementById('cookieClose').addEventListener('click',function(){try{sessionStorage.setItem('tbsr-cookie-hide','1');}catch(e){}b.style.display='none';document.body.style.paddingBottom='';});}catch(e){}})();</script>'''
    return f'''<!doctype html>
<html lang="ur-PK">
<head>
<script>if(location.hostname.endsWith('.pages.dev')){{var m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.appendChild(m);}}</script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-DEJRP3550P');(function(){{function l(){{var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-DEJRP3550P';document.head.appendChild(s);}}if('requestIdleCallback' in window){{requestIdleCallback(l,{{timeout:3000}});}}else if(document.readyState==='complete'){{setTimeout(l,1200);}}else{{window.addEventListener('load',function(){{setTimeout(l,1200);}});}}}})();</script>
<meta charset="utf-8" />
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<meta name="theme-color" content="#010308" />
<title>{esc(title)}</title>
<link rel="canonical" href="{canonical}" />
<link rel="alternate" type="application/rss+xml" title="Tech by Sir Kashif" href="{SITE}/rss.xml" />
<meta name="description" content="{esc(desc)}" />
<meta name="author" content="Sir Kashif" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Tech by Sir Kashif" />
<meta property="og:locale" content="en_PK" />
<meta property="og:title" content="{esc(title)}" />
<meta property="og:description" content="{esc(desc)}" />
<meta property="og:url" content="{canonical}" />
<meta property="og:image" content="{SITE}{og_image}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="{esc(title)}" />
<meta name="twitter:description" content="{esc(desc)}" />
<meta name="twitter:image" content="{SITE}{og_image}" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.min.css?v=20261214p5">
{schemas}
</head>
<body>
{HEADER}
<main class="wrap">
<h1 data-u="{esc(h1_ur)}" data-e="{esc(h1_en)}">{esc(h1_ur)}</h1>
{body}
</main>
{FOOTER}
{cookie}
{LANG_JS}
</body>
</html>
'''

def crumbs(items):  # [(name_ur, name_en, url_or_None)]
    parts = []
    for i, (ur, en, url) in enumerate(items):
        if url: parts.append(f'<a href="{url}" data-u="{esc(ur)}" data-e="{esc(en)}">{esc(ur)}</a>')
        else: parts.append(f'<span aria-current="page" data-u="{esc(ur)}" data-e="{esc(en)}">{esc(ur)}</span>')
        if i < len(items) - 1: parts.append('<span aria-hidden="true">›</span>')
    return '<nav class="breadcrumb" aria-label="Breadcrumb">' + ''.join(parts) + '</nav>'

def crumb_schema(items):
    return {'@context':'https://schema.org','@type':'BreadcrumbList',
            'itemListElement':[{'@type':'ListItem','position':i+1,'name':plain(ur),'item':(SITE+url if url else None)} for i,(ur,en,url) in enumerate(items)]}

def write_page(path, content):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(content)
    print('wrote', path, len(content))

# ---------- category pages ----------
def cat_intro(c, arts):
    titles = [plain(a['title']['ur']) for a in arts]
    base = plain(c['desc']['ur'])
    intro = base + f" Is category mein kul {len(arts)} guides hain: " + '; '.join(titles) + '.'
    intro += ' Har guide Roman Urdu mein step by step hai taake aap baghair shop jaye apna masla khud hal kar saken ya khareedne se pehle sahi faisla kar saken.'
    words = intro.split()
    if len(words) < 60:
        intro += ' Neeche har article ki tasveer, mukhtasar tafseel aur date di gayi hai — jo guide aap ke kaam ki ho, usi par click karke poora article parhein.'
    if len(intro.split()) > 100:
        intro = ' '.join(intro.split()[:100]).rstrip(';:,.') + '.'
    titles_en = [plain(a['title']['en']) for a in arts]
    intro_en = plain(c['desc']['en']) + f" This category has {len(arts)} guides: " + '; '.join(titles_en) + '.'
    intro_en += ' Every guide is step by step in simple language so you can fix your problem yourself or decide correctly before buying.'
    if len(intro_en.split()) > 100: intro_en = ' '.join(intro_en.split()[:100]).rstrip(';:,.') + '.'
    return intro, intro_en

RELATED = {  # 3 related categories per category (curated by topic overlap)
 'mobile':['launches','performance','battery'], 'launches':['mobile','performance','overheating'],
 'ai':['ai-photo','ai-news','earning'], 'ai-photo':['ai','ai-news','career'],
 'earning':['career','ai','edu'], 'ai-news':['ai','ai-photo','edu'],
 'career':['earning','edu','ai'], 'edu':['career','ai','earning'],
 'battery':['overheating','performance','screen'], 'performance':['battery','screen','mobile'],
 'laptop':['performance','wifi','mobile'], 'wifi':['laptop','security','performance'],
 'security':['wifi','screen','mobile'], 'screen':['performance','battery','security'],
 'overheating':['battery','performance','mobile']}
for c in CATS:
    arts = [a for a in ARTICLES if a['cat'] == c['key']]
    intro_ur, intro_en = cat_intro(c, arts)
    title = f"{plain(c['title']['ur'])} — Roman Urdu Guides | Tech by Sir Kashif"
    if len(title.replace('&', '&amp;')) > 60: title = f"{plain(c['title']['ur'])} — Guides | Tech by Sir Kashif"
    if len(title.replace('&', '&amp;')) > 60: title = f"{plain(c['title']['ur'])} | Tech by Sir Kashif"
    desc = (plain(c['desc']['ur']) + f" {len(arts)} guides Roman Urdu mein — Tech by Sir Kashif.")[:154]
    items = [('Home','Home','/'), ('Categories','Categories','/categories/'), (c['title']['ur'], c['title']['en'], None)]
    rel = ''.join(f'<a class="cat-card cat-{r}" href="/category/{CAT_BY_KEY[r]["slug"]}/"><span class="cat-body"><span class="cat-title" data-u="{esc(CAT_BY_KEY[r]["title"]["ur"])}" data-e="{esc(CAT_BY_KEY[r]["title"]["en"])}">{esc(CAT_BY_KEY[r]["title"]["ur"])}</span><span class="cat-desc" data-u="{esc(CAT_BY_KEY[r]["desc"]["ur"])}" data-e="{esc(CAT_BY_KEY[r]["desc"]["en"])}">{esc(CAT_BY_KEY[r]["desc"]["ur"])}</span><span class="cat-foot"><span class="count"><b>{CAT_BY_KEY[r]["count"]}</b> Articles</span></span></span></a>' for r in RELATED[c['key']])
    body = crumbs(items) + f'''
<p class="listing-intro" data-u="{esc(intro_ur)}" data-e="{esc(intro_en)}">{esc(intro_ur)}</p>
<p><b>{len(arts)}</b> <span data-u="articles is category mein" data-e="articles in this category">articles is category mein</span></p>
<div class="grid">
{chr(10).join(card(a) for a in arts)}
</div>
<h2 data-u="Related Categories" data-e="Related Categories">Related Categories</h2>
<div class="cat-grid">{rel}</div>'''
    schema = [crumb_schema([('Home','Home','/'), ('Categories','Categories','/categories/'), (c['title']['ur'], c['title']['en'], f"/category/{c['slug']}/")]),
              {'@context':'https://schema.org','@type':'CollectionPage','name':plain(c['title']['ur']),
               'description':plain(c['desc']['ur']),
               'url':f"{SITE}/category/{c['slug']}/",'inLanguage':['ur-PK','en'],'isPartOf':{'@id':WEBSITE_ID},
               'mainEntity':{'@type':'ItemList','numberOfItems':len(arts),
                 'itemListElement':[{'@type':'ListItem','position':i+1,'url':f"{SITE}/{a['slug']}/",'name':plain(a['title']['ur'])} for i,a in enumerate(arts)]}}]
    write_page(f"category/{c['slug']}/index.html",
               shell(title, desc, f"{SITE}/category/{c['slug']}/", c['title']['ur'], c['title']['en'], body, schema))

# ---------- categories index ----------
body = crumbs([('Home','Home','/'), ('Categories','Categories',None)]) + f'''
<p class="listing-intro" data-u="Tech by Sir Kashif ki tamam 15 categories — har category ka apna page hai jahan usi ke articles milenge." data-e="All 15 categories of Tech by Sir Kashif — each category has its own page with its articles.">Tech by Sir Kashif ki tamam 15 categories — har category ka apna page hai jahan usi ke articles milenge.</p>
<div class="cat-grid">
{chr(10).join(cat_card(c, i+1) for i, c in enumerate(CATS))}
</div>'''
write_page('categories/index.html',
           shell('Categories — Tech by Sir Kashif', 'Mobile price, AI tools, laptop help aur tamam 15 categories — har category ke articles Roman Urdu mein. Tech by Sir Kashif.',
                 SITE+'/categories/', 'Categories', 'Categories', body,
                 [crumb_schema([('Home','Home','/'), ('Categories','Categories','/categories/')]),
                  {'@context':'https://schema.org','@type':'CollectionPage','name':'Categories','url':SITE+'/categories/',
                   'description':'Tech by Sir Kashif ki tamam 15 categories — har category ke articles Roman Urdu mein.',
                   'inLanguage':['ur-PK','en'],'isPartOf':{'@id':WEBSITE_ID},
                   'mainEntity':{'@type':'ItemList','numberOfItems':len(CATS),
                     'itemListElement':[{'@type':'ListItem','position':i+1,'url':f"{SITE}/category/{c['slug']}/",'name':plain(c['title']['ur'])} for i,c in enumerate(CATS)]}}]))

# ---------- articles list (paginated, searchable) ----------
PER = 12
pages = [ARTICLES[i:i+PER] for i in range(0, len(ARTICLES), PER)]
SEARCH_JS = r'''<script>
(function(){var q=new URLSearchParams(location.search).get('q');if(!q)return;
q=q.trim().toLowerCase();if(!q)return;
var cards=document.querySelectorAll('.card[data-search]'),shown=0;
cards.forEach(function(c){var hit=c.getAttribute('data-search').indexOf(q)>-1;c.style.display=hit?'':'none';if(hit)shown++;});
var r=document.getElementById('searchResult');
if(r){r.hidden=false;r.textContent=shown+' article'+(shown===1?'':'s')+' milay — "'+q+'"';}
var inp=document.getElementById('listSearch');if(inp)inp.value=q;})();
</script>'''
for pi, chunk in enumerate(pages):
    pno = pi + 1
    url = '/articles/' if pno == 1 else f'/articles/page/{pno}/'
    nav = []
    for n in range(1, len(pages) + 1):
        u = '/articles/' if n == 1 else f'/articles/page/{n}/'
        nav.append(f'<span class="cur" aria-current="page">{n}</span>' if n == pno else f'<a href="{u}">{n}</a>')
    if pno > 1: nav.insert(0, f'<a href="{"/articles/" if pno==2 else f"/articles/page/{pno-1}/"}" data-u="← Pichla" data-e="← Previous">← Pichla</a>')
    if pno < len(pages): nav.append(f'<a href="/articles/page/{pno+1}/" data-u="Agla →" data-e="Next →">Agla →</a>')
    body = crumbs([('Home','Home','/'), ('Articles','Articles',None)]) + f'''
<p class="listing-intro" data-u="Tech by Sir Kashif ke tamam {len(ARTICLES)} articles — naye se purane ki tarteeb mein. Search se apna article foran dhoondhein." data-e="All {len(ARTICLES)} articles of Tech by Sir Kashif — newest first. Use search to find your article fast.">Tech by Sir Kashif ke tamam {len(ARTICLES)} articles — naye se purane ki tarteeb mein. Search se apna article foran dhoondhein.</p>
<form class="searchbox" role="search" action="/articles/" method="get" style="max-width:600px;margin:16px 0">
<input id="listSearch" name="q" type="search" placeholder="Search karein: mobile price, Gemini, battery, WiFi…" aria-label="Article search karein" data-al-u="Article search karein" data-al-e="Search articles" />
<button class="btn btn-yellow" type="submit" style="background:#1841C9;color:#fff">Search →</button>
</form>
<p id="searchResult" hidden></p>
<div class="grid">
{chr(10).join(card(a) for a in chunk)}
</div>
<nav class="pagination" aria-label="Articles pages">{''.join(nav)}</nav>
{SEARCH_JS}'''
    write_page('articles/index.html' if pno == 1 else f'articles/page/{pno}/index.html',
               shell('Saare Articles — Tech by Sir Kashif' if pno == 1 else f'Saare Articles — Page {pno} | Tech by Sir Kashif',
                     f'Tech by Sir Kashif ke tamam {len(ARTICLES)} articles Roman Urdu mein — mobile price, AI tools, laptop help aur free tools guides.',
                     SITE+url, 'Saare Articles', 'All Articles', body,
                     [crumb_schema([('Home','Home','/'), ('Articles','Articles','/articles/')]),
                      {'@context':'https://schema.org','@type':'CollectionPage','name':'Saare Articles','url':SITE+url,
                       'description':f'Tech by Sir Kashif ke tamam {len(ARTICLES)} articles Roman Urdu mein — mobile price, AI tools, laptop help aur free tools guides.',
                       'inLanguage':['ur-PK','en'],'isPartOf':{'@id':WEBSITE_ID},
                       'mainEntity':{'@type':'ItemList','numberOfItems':len(chunk),
                         'itemListElement':[{'@type':'ListItem','position':i+1,'url':f"{SITE}/{a['slug']}/",'name':plain(a['title']['ur'])} for i,a in enumerate(chunk)]}}]))

# ---------- mobile prices ----------
def phone_card(p):
    en = p.get('en', {})
    specs = ''.join(f'<div><span>{esc(k)}</span><b>{esc(v)}</b></div>' for k, v in p['specs'])
    pros = ''.join(f'<li>{esc(x)}</li>' for x in p['pros'])
    art = f'<a class="rh-btn rh-btn-main" href="/{p["articleSlug"]}/" data-u="Full Review Parhein →" data-e="Read Full Review →">Full Review Parhein →</a>' if p.get('articleSlug') else ''
    return f'''<article class="rh-card"><span class="rh-ribbon {esc(p.get('ribbonCls',''))}">{esc(p['ribbon'])}</span>
<div class="rh-media"><img src="/{p['img']}" alt="{esc(p['name'])} — price in Pakistan" loading="lazy" width="640" height="416" /><span class="rh-score"><b>{p['score']:.1f}</b><span>Score</span></span></div>
<div class="rh-body"><span class="rh-brand">{esc(p['brand'])} • PTA Approved</span><h3>{esc(p['name'])}</h3>
<div class="rh-specs">{specs}</div><ul class="rh-pros">{pros}</ul>
<div class="rh-pricebox"><div class="lbl"><span>Price in Pakistan</span><em>✓ Market Rate</em></div><div class="rh-price">Rs {p['price']:,} <small>/ PTA</small></div>
<div class="rh-actions">{art}</div></div></div></article>'''
body = crumbs([('Home','Home','/'), ('Mobile Prices','Mobile Prices',None)]) + f'''
<p class="listing-intro" data-u="Pakistan mein mobile ki qeematein — har mobile ka Sir Kashif score, specs aur full review. Qeematein December 2026 ki market ke hisaab se hain; khareedne se pehle shop se confirm karein aur PTA approved check karein." data-e="Mobile prices in Pakistan — Sir Kashif score, specs and a full review for every phone. Prices follow the December 2026 market; confirm with the shop and check PTA approval before buying.">Pakistan mein mobile ki qeematein — har mobile ka Sir Kashif score, specs aur full review. Qeematein December 2026 ki market ke hisaab se hain; khareedne se pehle shop se confirm karein aur PTA approved check karein.</p>
<p><b>Last updated: 14 December 2026</b></p>
<div class="rehub-grid">
{chr(10).join(phone_card(p) for p in sorted(MOBILES, key=lambda x: -x['score']))}
</div>
<p style="margin-top:18px"><a class="btn btn-ghost" href="/category/mobile-price-pakistan/" data-u="Mobile price articles parhein →" data-e="Read mobile price articles →">Mobile price articles parhein →</a></p>'''
def product_schema(p):
    """Product schema from real card data only (Phase 3). No availability:
    these are December 2026 market rates, not stock we hold. No ratings:
    article star ratings rate the guide, not the phone."""
    specs = ', '.join(f"{k} {v}" for k, v in p['specs'])
    desc = f"{p['name']} price in Pakistan: Rs {p['price']:,} (December 2026 market rate). {specs}. " + ' '.join(p['pros'])
    offer = {'@type':'Offer','priceCurrency':'PKR','price':str(p['price']),'priceValidUntil':'2026-12-31'}
    if p.get('articleSlug'): offer['url'] = f"{SITE}/{p['articleSlug']}/"
    return {'@type':'Product','name':p['name'],
            'brand':{'@type':'Brand','name':p['brand']},
            'category':'Mobile Phone',
            'description':desc,
            'image':image_object(p['img'], caption=f"{p['name']} — price in Pakistan"),
            'offers':offer}

write_page('mobile-prices/index.html',
           shell('Mobile Price in Pakistan December 2026 — Latest Rates',
                 'Mobile price in Pakistan December 2026 — Infinix, Samsung, Xiaomi, Vivo aur mazeed phones ki qeematein, specs aur score ke saath. Compare bhi karein.',
                 SITE+'/mobile-prices/', 'Mobile Price in Pakistan', 'Mobile Price in Pakistan', body,
                 [crumb_schema([('Home','Home','/'), ('Mobile Prices','Mobile Prices','/mobile-prices/')]),
                  {'@context':'https://schema.org','@type':'CollectionPage','name':'Mobile Price in Pakistan','url':SITE+'/mobile-prices/',
                   'description':'Pakistan mein mobile ki qeematein — har mobile ka Sir Kashif score, specs aur full review. Qeematein December 2026 ki market ke hisaab se hain.',
                   'inLanguage':['ur-PK','en'],'isPartOf':{'@id':WEBSITE_ID},
                   'mainEntity':{'@type':'ItemList','numberOfItems':len(MOBILES),
                     'itemListElement':[{'@type':'ListItem','position':i+1,'item':product_schema(p)} for i,p in enumerate(sorted(MOBILES, key=lambda x: -x['score']))]}}]))

# ---------- faq page ----------
body = crumbs([('Home','Home','/'), ('FAQ','FAQ',None)]) + f'''
<p class="listing-intro" data-u="Pakistan mein sab se zyada poochhe jane walay tech sawalon ke jawab — mobile price, battery, hang, laptop slow, DigiSkills aur bijli bill." data-e="Answers to the most asked tech questions in Pakistan — mobile prices, battery, hanging, slow laptops, DigiSkills and electricity bills.">Pakistan mein sab se zyada poochhe jane walay tech sawalon ke jawab — mobile price, battery, hang, laptop slow, DigiSkills aur bijli bill.</p>
<div class="faq-list">
{chr(10).join(faq_item(f) for f in FAQS)}
</div>'''
write_page('faq/index.html',
           shell('FAQ — Aksar Poochhe Jane Walay Sawal | Tech by Sir Kashif',
                 'Mobile battery, hang, storage, laptop slow, DigiSkills aur bijli bill — mashhoor sawalon ke jawab Roman Urdu mein. Tech by Sir Kashif.',
                 SITE+'/faq/', 'Aksar Poochhe Jane Walay Sawal — FAQ', 'Frequently Asked Questions — FAQ', body,
                 [crumb_schema([('Home','Home','/'), ('FAQ','FAQ','/faq/')]), faq_schema(FAQS)]))

# ---------- author box + Person schema (Phase 6 trust, 2026-12-14) ----------
PERSON_ID = SITE + '/about/#sir-kashif'
PERSON = {
    "@type": "Person",
    "@id": PERSON_ID,
    "name": "Kashif Shahzad",
    "alternateName": "Sir Kashif",
    "url": SITE + "/about/",
    "image": SITE + "/assets/sir-kashif-og-1200x630.jpg",
    "jobTitle": "Teacher & Digital Marketer",
    "knowsAbout": ["Physics", "Technology", "Digital Marketing", "Designing", "Website Development"],
}
AUTHOR_BOX = '''<aside class="author-box" aria-label="Author">
    <img src="/assets/sir-kashif-about-600.webp" alt="Kashif Shahzad (Sir Kashif)" width="600" height="600" loading="lazy" />
    <div class="author-box-body">
      <div class="author-eyebrow" data-u="Likha Gaya" data-e="Written By">Likha Gaya</div>
      <div class="author-name">Kashif Shahzad (Sir Kashif)</div>
      <div class="author-role" data-u="Tech by Sir Kashif ke founder" data-e="Founder, Tech by Sir Kashif">Tech by Sir Kashif ke founder</div>
      <p class="author-bio" data-u="Physics aur Technology mein 16 saal ki taleem ke saath digital marketing (3–4 saal), designing (2–3 saal) aur website development ka amli tajurba — eRozgaar Pakistan se professional courses bhi mukammal kiye hain. Senior classes ko skill development ki training dete hain, Shahbano Educational School System chalate hain, aur har guide aur tool pehle khud test karke publish karte hain." data-e="16 years of education in Physics and Technology, with hands-on experience in digital marketing (3–4 years), designing (2–3 years) and website development, plus professional courses from eRozgaar Pakistan. He trains senior classes in skill development, runs Shahbano Educational School System, and personally tests every guide and tool before publishing.">Physics aur Technology mein 16 saal ki taleem ke saath digital marketing (3–4 saal), designing (2–3 saal) aur website development ka amli tajurba — eRozgaar Pakistan se professional courses bhi mukammal kiye hain. Senior classes ko skill development ki training dete hain, Shahbano Educational School System chalate hain, aur har guide aur tool pehle khud test karke publish karte hain.</p>
      <div class="author-chips"><span class="author-chip" data-u="Physics aur Technology" data-e="Physics &amp; Technology">Physics aur Technology</span><span class="author-chip">Digital Marketing</span><span class="author-chip">Designing</span><span class="author-chip">Website Development</span><span class="author-chip">Facebook Marketing</span><span class="author-chip">Skill Training</span></div>
      <a class="author-btn" href="/about/" data-u="Sir Kashif ke baare mein aur parhein →" data-e="Read more about Sir Kashif →">Sir Kashif ke baare mein aur parhein →</a>
    </div>
  </aside>'''

def related_card(r):
    """Clean related-article card: thumbnail + compact badge span + title + excerpt.
    Badge must stay a <span> — an <a> badge inside the card <a> is invalid HTML and
    browsers tear the card apart (empty boxes, giant gold ovals, scattered text)."""
    return (f'<a class="related-card" href="/{r["slug"]}/">'
            f'<span class="related-thumb"><img src="/{r["image"]}"{srcset_attrs(r["image"], "(max-width:700px) 92vw, 320px")} alt="{esc(r["imageAlt"]["ur"])}" '
            f'data-alt-u="{esc(r["imageAlt"]["ur"])}" data-alt-e="{esc(r["imageAlt"]["en"])}" '
            f'loading="lazy" width="640" height="360" /></span>'
            f'<span class="related-body"><span class="badge {BADGE.get(r["cat"], "badge-help")}" '
            f'data-u="{esc(r["catLabel"]["ur"])}" data-e="{esc(r["catLabel"]["en"])}">{esc(r["catLabel"]["ur"])}</span>'
            f'<b data-u="{esc(r["title"]["ur"])}" data-e="{esc(r["title"]["en"])}">{esc(r["title"]["ur"])}</b>'
            f'<span class="related-ex" data-u="{esc(r["excerpt"]["ur"])}" data-e="{esc(r["excerpt"]["en"])}">{esc(r["excerpt"]["ur"])}</span>'
            f'</span></a>')

# ---------- Phase 3: BlogPosting completion + HowTo helpers ----------
def _balanced_segment(s, marker):
    """Return inner HTML of the <div> whose opening tag contains marker (div-balanced)."""
    m = re.search(r'<div[^>]*' + re.escape(marker) + r'[^>]*>', s)
    if not m: return None
    depth, i = 1, m.end()
    for t in re.finditer(r'<div\b[^>]*>|</div>', s[m.end():]):
        depth += 1 if t.group(0).startswith('<div') else -1
        if depth == 0: return s[m.end():m.end() + t.start()]
    return None

def ru_word_count(s):
    """Word count of the visible Roman Urdu article body (EN segment excluded)."""
    seg = _balanced_segment(s, 'langUr')
    if seg is None:
        m = re.search(r'<article[^>]*>(.*?)</article>', s, re.S)
        seg = m.group(1) if m else ''
        en = _balanced_segment(seg, 'langEn')
        if en: seg = seg.replace(en, ' ')
    seg = re.sub(r'<script.*?</script>', ' ', seg, flags=re.S)
    return len(plain(seg).split())

def howto_schema(s, a):
    """HowTo from visible RU 'Step N' h2 headings + following paragraph/list text.
    Returns None when the article has no clear numbered steps (most articles)."""
    seg = _balanced_segment(s, 'langUr') or s
    heads = list(re.finditer(r'<h2[^>]*>(.*?)</h2>', seg, re.S))
    steps = []
    for i, h in enumerate(heads):
        name = plain(h.group(1))
        if not re.match(r'Step\s+\d+\b', name): continue
        end = heads[i + 1].start() if i + 1 < len(heads) else len(seg)
        chunk = seg[h.end():end]
        chunk = re.sub(r"<div class='step-shot'>.*?</div>\s*</div>", ' ', chunk, flags=re.S)
        parts = [plain(p) for p in re.findall(r'<p[^>]*>(.*?)</p>', chunk, re.S)]
        parts += [plain(li) for li in re.findall(r'<li[^>]*>(.*?)</li>', chunk, re.S)]
        text = ' '.join(x for x in parts if x).strip()
        if text: steps.append({'@type':'HowToStep','position':len(steps)+1,'name':name,'text':text})
    if len(steps) < 3: return None
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    return {'@context':'https://schema.org','@type':'HowTo',
            'name': plain(h1.group(1)) if h1 else plain(a['title']['ur']),
            'description': plain(a['desc']['ur']) if isinstance(a.get('desc'), dict) else plain(a.get('desc','')),
            'inLanguage':'ur-PK','step':steps}

LD_RE = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)

def complete_blogposting(s, a):
    """Complete/normalise the article's BlogPosting + FAQPage JSON-LD (Phase 3)."""
    canonical = f"{SITE}/{a['slug']}/"
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    headline = plain(h1.group(1)) if h1 else plain(a['title']['ur'])
    md = re.search(r'<meta name="description" content="([^"]*)"', s)
    description = H.unescape(md.group(1)) if md else plain(a.get('desc', ''))
    def repl(m):
        try: obj = json.loads(m.group(1))
        except Exception: return m.group(0)
        if not isinstance(obj, dict): return m.group(0)
        if obj.get('@type') == 'FAQPage':
            obj['inLanguage'] = 'ur-PK'
            return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'
        if obj.get('@type') != 'BlogPosting': return m.group(0)
        obj['headline'] = headline
        obj['description'] = description
        obj['image'] = image_object(a['image'], caption=plain(a['imageAlt']['ur']))
        obj['author'] = PERSON
        obj['publisher'] = ORG
        obj['datePublished'] = obj.get('datePublished') or a['date']
        obj['dateModified'] = obj.get('dateModified') or obj['datePublished']
        obj['mainEntityOfPage'] = {'@type':'WebPage','@id':canonical}
        obj['isPartOf'] = {'@id':WEBSITE_ID}
        obj['inLanguage'] = ['ur-PK','en']
        obj['articleSection'] = plain(a['catLabel']['en'])
        if a.get('keywords'): obj['keywords'] = ', '.join(a['keywords'])
        wc = obj.get('wordCount')
        obj['wordCount'] = int(wc) if str(wc).isdigit() else ru_word_count(s)
        if not obj.get('about'): obj['about'] = headline
        return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'
    s = LD_RE.sub(repl, s)
    # HowTo: regenerate from visible steps (remove any previous HowTo block first)
    s = re.sub(r'<script type="application/ld\+json">\s*\{[^<]*?"@type"\s*:\s*"HowTo".*?</script>\n?', '', s, flags=re.S)
    howto = howto_schema(s, a)
    if howto:
        block = '<script type="application/ld+json">\n' + json.dumps(howto, ensure_ascii=False, indent=2) + '\n</script>\n'
        s = s.replace('</head>', block + '</head>', 1)
    return s

# ---------- article pages: category label/breadcrumb -> category page ----------
patched = 0
for a in ARTICLES:
    path = os.path.join(ROOT, a['slug'], 'index.html')
    s = open(path, encoding='utf-8').read()
    orig = s
    slug = CAT_BY_KEY[a['cat']]['slug']
    s = s.replace('<span id="crumbCat">', f'<a id="crumbCat" href="/category/{slug}/">')
    # close the crumbCat anchor: the span ends right before <span>›</span>
    s = re.sub(r'(<a id="crumbCat" href="/category/[^"]+/">[^<]*)</span>', r'\1</a>', s)
    s = re.sub(r'<span class="badge (badge-[\w-]+)">([^<]+)</span>',
               lambda m: f'<a class="badge {m.group(1)}" href="/category/{slug}/">{m.group(2)}</a>', s, count=1)
    s = s.replace('"item": "https://techbysirkashif.com/#cat-h"', f'"item": "{SITE}/category/{slug}/"')
    s = s.replace('"item":"https://techbysirkashif.com/#cat-h"', f'"item":"{SITE}/category/{slug}/"')
    # nav hash links -> real URLs (Phase 9 nav spec)
    s = s.replace('href="/#prices"', 'href="/mobile-prices/"')
    s = s.replace('href="/#cat-h"', 'href="/categories/"')
    s = s.replace('href="/#articles"', 'href="/articles/"')
    s = s.replace('href="/#faq"', 'href="/faq/"')
    # author box after article body (before related/reviews); idempotent
    if 'class="author-box"' not in s:
        s = s.replace('</article>', '</article>\n  ' + AUTHOR_BOX, 1)
    # related cards: rebuild from data (old shells baked nested <a> badges that
    # browsers tear apart; keep the same related picks/order, fix the markup)
    _rm = re.search(r'(<div class="related-grid"[^>]*>)(.*?)(</div>\s*</div>)', s, flags=re.S)
    if _rm:
        _hrefs = []
        for _h in re.findall(r'href="/([a-z0-9-]+)/"', _rm.group(2)):
            if _h in ART_BY_SLUG and _h != a['slug'] and _h not in _hrefs:
                _hrefs.append(_h)
        if _hrefs:
            _cards = '\n'.join(related_card(ART_BY_SLUG[_h]) for _h in _hrefs[:3])
            s = s[:_rm.start(2)] + '\n' + _cards + '\n' + s[_rm.end(2):]
    s = s.replace('<meta name="author" content="Sir Kashif" />', '<meta name="author" content="Kashif Shahzad" />')
    # JSON-LD hygiene: drop trailing commas before ] or } inside ld+json blocks
    def _ld_fix(m):
        return '<script type="application/ld+json">' + re.sub(r',(\s*[\]}])', r'\1', m.group(1)) + '</script>'
    s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', _ld_fix, s, flags=re.S)
    # Phase 3: complete BlogPosting fields + FAQ inLanguage + HowTo where steps exist
    s = complete_blogposting(s, a)
    if s != orig:
        open(path, 'w', encoding='utf-8').write(s); patched += 1
    else:
        print('WARN article not patched:', a['slug'])
print('articles patched:', patched)

# ---------- /about/: ProfilePage + Person schema (idempotent) ----------
about_path = os.path.join(ROOT, 'about', 'index.html')
about_s = open(about_path, encoding='utf-8').read()
if '"ProfilePage"' not in about_s:
    profile = {"@context": "https://schema.org", "@type": "ProfilePage",
               "url": SITE + "/about/", "name": "About — Kashif Shahzad (Sir Kashif)",
               "mainEntity": PERSON}
    block = '<script type="application/ld+json">\n' + json.dumps(profile, ensure_ascii=False, indent=2) + '\n</script>\n'
    about_s = about_s.replace('</head>', block + '</head>', 1)
    open(about_path, 'w', encoding='utf-8').write(about_s)
    print('about ProfilePage schema added')

# ---------- Phase 3: SoftwareApplication schema for all 17 tools ----------
TOOL_CATEGORY = {'percentage-calculator':'EducationalApplication','test-maker':'EducationalApplication',
 'syllabus-maker':'EducationalApplication','electricity-bill-calculator':'FinanceApplication',
 'pta-tax-calculator':'FinanceApplication','zakat-calculator':'FinanceApplication'}
def complete_tool_schema(s, t):
    title_m = re.search(r'<title>(.*?)</title>', s, re.S)
    name = plain(title_m.group(1)).split('|')[0].strip() if title_m else plain(t['title']['en'])
    md = re.search(r'<meta name="description" content="([^"]*)"', s)
    description = H.unescape(md.group(1)) if md else plain(t['desc']['ur'])
    found = []
    def repl(m):
        try: obj = json.loads(m.group(1))
        except Exception: return m.group(0)
        if not isinstance(obj, dict) or obj.get('@type') not in ('SoftwareApplication','WebApplication'):
            if isinstance(obj, dict) and obj.get('@type') == 'FAQPage':
                obj['inLanguage'] = 'ur-PK'
                return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'
            return m.group(0)
        found.append(1)
        obj['name'] = obj.get('name') or name
        obj['url'] = SITE + t['url']
        obj['description'] = obj.get('description') or description
        obj['applicationCategory'] = obj.get('applicationCategory') or TOOL_CATEGORY.get(t['slug'], 'UtilitiesApplication')
        obj['operatingSystem'] = 'Web'
        obj['inLanguage'] = ['ur-PK','en']
        obj['isAccessibleForFree'] = True
        obj['publisher'] = {'@id': ORG_ID}
        offer = obj.get('offers') if isinstance(obj.get('offers'), dict) else {}
        offer.update({'@type':'Offer','price':'0','priceCurrency':'PKR'})
        obj['offers'] = offer
        return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>'
    s = LD_RE.sub(repl, s)
    if not found:
        sa = {'@context':'https://schema.org','@type':'SoftwareApplication','name':name,
              'url':SITE + t['url'],'description':description,
              'applicationCategory':TOOL_CATEGORY.get(t['slug'], 'UtilitiesApplication'),
              'operatingSystem':'Web','inLanguage':['ur-PK','en'],'isAccessibleForFree':True,
              'publisher':{'@id':ORG_ID},
              'offers':{'@type':'Offer','price':'0','priceCurrency':'PKR'}}
        block = '<script type="application/ld+json">\n' + json.dumps(sa, ensure_ascii=False, indent=2) + '\n</script>\n'
        s = s.replace('</head>', block + '</head>', 1)
    return s

for t in TOOLS:
    path = os.path.join(ROOT, t['slug'], 'index.html')
    s = open(path, encoding='utf-8').read(); orig = s
    s = complete_tool_schema(s, t)
    if s != orig: open(path, 'w', encoding='utf-8').write(s)
print('tool schema completed for', len(TOOLS), 'tools')

# ---------- Phase 3: /tools/ ItemList + static-page Organization logo ----------
tools_idx_path = os.path.join(ROOT, 'tools', 'index.html')
ti = open(tools_idx_path, encoding='utf-8').read()
if '"Tech by Sir Kashif ke Muft Tools"' not in ti:
    itemlist = {'@context':'https://schema.org','@type':'ItemList','name':'Tech by Sir Kashif ke Muft Tools',
                'numberOfItems':len(TOOLS),
                'itemListElement':[{'@type':'ListItem','position':i+1,'url':SITE + t['url'],'name':plain(t['title']['ur'])} for i,t in enumerate(TOOLS)]}
    block = '<script type="application/ld+json">\n' + json.dumps(itemlist, ensure_ascii=False, indent=2) + '\n</script>\n'
    ti = ti.replace('</head>', block + '</head>', 1)
    open(tools_idx_path, 'w', encoding='utf-8').write(ti)
    print('tools index ItemList added')

def complete_org_logo(s):
    def repl(m):
        try: obj = json.loads(m.group(1))
        except Exception: return m.group(0)
        changed = False
        def fix(o):
            nonlocal changed
            if isinstance(o, dict):
                if o.get('@type') == 'Organization':
                    if not isinstance(o.get('logo'), dict): o['logo'] = ORG['logo']; changed = True
                    if '@id' not in o: o['@id'] = ORG_ID; changed = True
                    if o.get('sameAs') != ORG['sameAs']: o['sameAs'] = ORG['sameAs']; changed = True
                for v in o.values(): fix(v)
            elif isinstance(o, list):
                for v in o: fix(v)
        fix(obj)
        if isinstance(obj, dict) and obj.get('@type') == 'FAQPage' and 'inLanguage' not in obj:
            obj['inLanguage'] = 'ur-PK'; changed = True
        return ('<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n</script>') if changed else m.group(0)
    return LD_RE.sub(repl, s)

for _static in ('about','contact','privacy-policy','cookie-policy','terms-and-conditions'):
    _p = os.path.join(ROOT, _static, 'index.html')
    _s = open(_p, encoding='utf-8').read(); _o = _s
    _s = complete_org_logo(_s)
    if _s != _o: open(_p, 'w', encoding='utf-8').write(_s)
print('static Organization logo completed')

# ---------- sitemap + redirects ----------
def mtime(path):
    p = os.path.join(ROOT, path)
    if os.path.exists(p):
        return datetime.fromtimestamp(os.path.getmtime(p), timezone.utc).strftime('%Y-%m-%d')
    return datetime.now(timezone.utc).strftime('%Y-%m-%d')
urls = [(SITE+'/', mtime('index.html'))]
for a in ARTICLES: urls.append((f"{SITE}/{a['slug']}/", a['date']))
for c in CATS: urls.append((f"{SITE}/category/{c['slug']}/", mtime(f"category/{c['slug']}/index.html")))
urls.append((SITE+'/categories/', mtime('categories/index.html')))
urls.append((SITE+'/articles/', mtime('articles/index.html')))
for n in range(2, len(pages)+1): urls.append((f'{SITE}/articles/page/{n}/', mtime(f'articles/page/{n}/index.html')))
urls.append((SITE+'/mobile-prices/', mtime('mobile-prices/index.html')))
urls.append((SITE+'/faq/', mtime('faq/index.html')))
urls.append((SITE+'/tools/', mtime('tools/index.html')))
for t in TOOLS: urls.append((SITE+t['url'], mtime(t['slug']+'/index.html')))
for s in ('about','contact','privacy-policy','cookie-policy','terms-and-conditions'):
    urls.append((f'{SITE}/{s}/', mtime(f'{s}/index.html')))
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u, d in urls: sm += f'  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n'
sm += '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
print('sitemap urls:', len(urls))
open(os.path.join(ROOT, '_redirects'), 'w', encoding='utf-8').write(
    "# Phase 9: pagination canonicalisation.\n"
    "/articles/page/1 /articles/ 301\n/articles/page/1/ /articles/ 301\n"
    "# Phase 4: legacy GSC 404 slugs -> closest current pages.\n"
    "/vivo-y28-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/vivo-y28-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/samsung-a15-5g-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/samsung-a15-5g-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/iphone-13-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/iphone-13-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/redmi-note-14-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/redmi-note-14-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/redmi-note-14-pro-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/redmi-note-14-pro-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/tecno-spark-30c-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/tecno-spark-30c-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/realme-c75-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/realme-c75-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/infinix-hot-50i-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/infinix-hot-50i-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/iphone-13-mini-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/iphone-13-mini-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/iphone-12-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/iphone-12-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/iphone-11-price-pakistan-specs-camera-battery-review-urdu /mobile-prices/ 301\n"
    "/iphone-11-price-pakistan-specs-camera-battery-review-urdu/ /mobile-prices/ 301\n"
    "/mobile-garam-kyun-hota-hai-wajah-solutions-urdu /smartphone-overheating-causes-and-solutions/ 301\n"
    "/mobile-garam-kyun-hota-hai-wajah-solutions-urdu/ /smartphone-overheating-causes-and-solutions/ 301\n"
    "/about-us /about/ 301\n/about-us/ /about/ 301\n"
    "# Notes hub: legacy Class 9 subject pages (404, crawled 2026-12-09) -> hub anchors.\n"
    "/biology-important-short-questions-class-9 /class-9-important-short-questions/#biology 301\n"
    "/biology-important-short-questions-class-9/ /class-9-important-short-questions/#biology 301\n"
    "/chemistry-important-short-questions-class-9 /class-9-important-short-questions/#chemistry 301\n"
    "/chemistry-important-short-questions-class-9/ /class-9-important-short-questions/#chemistry 301\n"
    "/computer-important-short-questions-class-9 /class-9-important-short-questions/#computer 301\n"
    "/computer-important-short-questions-class-9/ /class-9-important-short-questions/#computer 301\n"
    "/physics-important-short-questions-class-9 /class-9-important-short-questions/#physics 301\n"
    "/physics-important-short-questions-class-9/ /class-9-important-short-questions/#physics 301\n"
    "/english-important-short-questions-class-9 /class-9-important-short-questions/#english 301\n"
    "/english-important-short-questions-class-9/ /class-9-important-short-questions/#english 301\n"
    "/urdu-important-short-questions-class-9 /class-9-important-short-questions/#urdu 301\n"
    "/urdu-important-short-questions-class-9/ /class-9-important-short-questions/#urdu 301\n"
    "/category/class-9-notes /class-9-important-short-questions/ 301\n"
    "/category/class-9-notes/ /class-9-important-short-questions/ 301\n"
    "/terms-of-service /terms-and-conditions/ 301\n/terms-of-service/ /terms-and-conditions/ 301\n")
# Fallback: Pages direct-upload did not apply the _redirects rule (verified 404
# on preview 2026-12-14), so also ship a meta-refresh redirect page.
write_page('articles/page/1/index.html', f'''<!doctype html>
<html lang="ur-PK"><head><meta charset="utf-8" />
<title>Saare Articles — Tech by Sir Kashif</title>
<link rel="canonical" href="{SITE}/articles/" />
<meta http-equiv="refresh" content="0; url=/articles/" />
<script>location.replace('/articles/');</script>
</head><body><p><a href="/articles/">Saare Articles</a></p></body></html>
''')
print('build done')
