#!/usr/bin/env python3
"""Phase 9: build new homepage skeleton (index.html) with BUILD markers,
extract CSS to assets/site.css and JS to assets/home.js.
Run once (idempotent-ish: reads git HEAD version of index.html if markers already present
via index-before backup). Usage: python3 make_homepage.py [source_index]
Then run: python3 build.py  (fills markers, generates listing pages + sitemap)."""
import re, json, os, sys, html as H

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
h = open(SRC, encoding='utf-8').read()
assert 'BUILD:' not in h, 'source already transformed; pass original index.html path'
UI = json.load(open('/tmp/uistrings.json')) if os.path.exists('/tmp/uistrings.json') else {}

def esc(s): return H.escape(str(s), quote=True)
def ui(k, lang='u'):
    v = UI.get(k, {}); return v.get(lang, '') if isinstance(v, dict) else ''

# ---------- extract pieces ----------
styles = re.findall(r'<style[^>]*>(.*?)</style>', h, re.S)
css = styles[0]
scripts = re.findall(r'<script[^>]*>(.*?)</script>', h, re.S)
review_js = scripts[8]
cookie_js = scripts[12]
body = h[h.find('<body'):]
def seg(a, b):
    i = body.find(a); j = body.find(b, i + 1)
    assert i >= 0 and j > i, f'segment {a}..{b} not found'
    return body[i:j]
ticker = seg('<div class="wrap ticker-wrap">', '<section class="hero"') if '<section class="hero"' in body else seg('<div class="wrap ticker-wrap">', 'class="hero-panel"')
# ticker seg ends right before hero section start tag; rebuild cleanly:
tm = re.search(r'(<div class="wrap ticker-wrap">.*?</div></div></div>)', body, re.S)
ticker = tm.group(1)
prices = seg('<section class="wrap" id="prices"', '<section class="wrap" id="articles"')
pro = seg('<section class="wrap" aria-labelledby="pro-h">', '<section class="wrap" aria-labelledby="help-h">')
helpsec = seg('<section class="wrap" aria-labelledby="help-h">', '<section class="wrap" id="about">')
about = seg('<section class="wrap" id="about">', '<section class="rv-review"')
review = seg('<section class="rv-review"', '</main>')
footer = seg('<footer>', '<!-- Compare floating bar -->')
modals = seg('<!-- Compare floating bar -->', '<script>\nvar ARTICLES')
cookie_m = re.search(r'(<div id="cookieBanner".*?</div>\s*</div>)', body, re.S)
cookie = cookie_m.group(1) if cookie_m else ''
if not cookie:
    cm = re.search(r'id="cookieBanner".{0,1200}', body, re.S); print('cookie raw:', cm.group(0)[:800] if cm else 'NOT FOUND')

# price JS segment
s9 = scripts[9]
pi = s9.find('var PHONES=')
price_js = s9[pi:]
cut = price_js.find('/* Featured articles')
price_js = price_js[:cut]
# strip PHONES/PHONE_EN data (injected by build.py between markers in home.js)
def strip_var(code, name):
    i = code.index('var ' + name)
    j = code.index('=', i) + 1
    while code[j].isspace(): j += 1
    open_c = code[j]; close_c = ']' if open_c == '[' else '}'
    depth = 0; in_s = False; esc_c = False; q = ''
    k = j
    while k < len(code):
        c = code[k]
        if in_s:
            if esc_c: esc_c = False
            elif c == '\\': esc_c = True
            elif c == q: in_s = False
        else:
            if c in '"\'': in_s = True; q = c
            elif c == open_c: depth += 1
            elif c == close_c:
                depth -= 1
                if depth == 0: k += 1; break
        k += 1
    return code[:i] + code[k:].lstrip(';').lstrip('\n')
price_js = strip_var(price_js, 'PHONES')
price_js = strip_var(price_js, 'PHONE_EN')
price_js = price_js.replace("openArticle(parseInt(this.getAttribute('data-rh-review'),10))",
                            "location.href='/'+this.getAttribute('data-rh-review')+'/'")
price_js = price_js.replace("data-rh-review=\"'+p.article+'\"", "data-rh-review=\"'+p.articleSlug+'\"")
price_js = price_js.replace("closePhoneDetail();openArticle(p.article);",
                            "closePhoneDetail();location.href='/'+p.articleSlug+'/';")
assert 'openArticle' not in price_js, 'openArticle still in price js'
# move focus into modal/lightbox on open (a11y)
price_js = price_js.replace("document.getElementById('phoneModal').classList.add('open');\n  document.body.style.overflow='hidden';",
  "document.getElementById('phoneModal').classList.add('open');\n  document.body.style.overflow='hidden';\n  document.getElementById('pmClose').focus();")
price_js = price_js.replace("document.getElementById('lightbox').classList.add('open');",
  "document.getElementById('lightbox').classList.add('open');\n  document.getElementById('lbClose').focus();")
# render on open: compare table only built when compare used (already); ensure rhCompare hidden initially via CSS class check
price_js += "\nrenderPhones();\n"
# expose review lang applier
review_js = review_js.replace("function keyFor(page)", "window.__applyReviewLang=applyReviewLang;\n function keyFor(page)", 1)
# cookie lang fix
cookie_js = cookie_js.replace("function curLang(){var a=document.querySelector('.lang-btn.active');return (a&&a.getAttribute('data-lang')==='en')?'en':'ur';}",
                              "function curLang(){return document.documentElement.lang==='en'?'en':'ur';}")

# ---------- convert data-i18n* to data-u/data-e in kept markup ----------
def convert_i18n(markup):
    def repl(m):
        tag, attr, key = m.group(1), m.group(2), m.group(3)
        u, e = ui(key, 'u'), ui(key, 'e')
        if attr == 'data-i18n' or attr == 'data-i18n-t':
            return f'{tag} data-u="{esc(u)}" data-e="{esc(e)}"'
        if attr == 'data-i18n-ph':
            return f'{tag} data-ph-u="{esc(u)}" data-ph-e="{esc(e)}"'
        if attr == 'data-i18n-al':
            return f'{tag} data-al-u="{esc(u)}" data-al-e="{esc(e)}"'
        if attr == 'data-i18n-alt':
            return f'{tag} data-alt-u="{esc(u)}" data-alt-e="{esc(e)}"'
        return m.group(0)
    return re.sub(r'(<\w+)((?:\s+[\w-]+="[^"]*")*?)\s+(data-i18n(?:-t|-ph|-al|-alt)?)="([^"]+)"',
                  lambda m: repl2(m), markup)
def repl2(m):
    tag, pre, attr, key = m.group(1), m.group(2), m.group(3), m.group(4)
    u, e = ui(key, 'u'), ui(key, 'e')
    if attr in ('data-i18n', 'data-i18n-t'): add = f' data-u="{esc(u)}" data-e="{esc(e)}"'
    elif attr == 'data-i18n-ph': add = f' data-ph-u="{esc(u)}" data-ph-e="{esc(e)}"'
    elif attr == 'data-i18n-al': add = f' data-al-u="{esc(u)}" data-al-e="{esc(e)}"'
    else: add = f' data-alt-u="{esc(u)}" data-alt-e="{esc(e)}"'
    return tag + pre + add

for name in ('ticker', 'prices', 'pro', 'helpsec', 'about', 'footer', 'modals'):
    locals()[name] = convert_i18n(locals()[name])

# prices: link to /mobile-prices/
prices = prices.replace('<a class="btn btn-ghost" href="#articles" data-nav="mobile"',
                        '<a class="btn btn-ghost" href="/mobile-prices/"')
prices = prices.replace('Saare mobile articles →', 'Saare mobile prices →')
# pro/help buttons -> real links
pro = pro.replace('<button class="btn btn-yellow" type="button" id="openProBtn"',
                  '<a class="btn btn-yellow" href="/ai-tool-pro-plan-free-mein-kaise-lein-legal-tareeqe/"')
pro = re.sub(r'(<a class="btn btn-yellow" href="/ai-tool-pro-plan[^>]*data-e="[^"]*")>', r'\1>', pro)
pro = pro.replace('Poori Pro Guide Parhein →</button>', 'Poori Pro Guide Parhein →</a>')
pro = pro.replace('<a class="btn btn-outline-w" href="#articles" data-nav="ai"', '<a class="btn btn-outline-w" href="/category/ai-tools/"')
helpsec = helpsec.replace('<button class="btn btn-dark" type="button" data-goto-help',
                          '<a class="btn btn-dark" href="/categories/"')
helpsec = helpsec.replace('Help Guides Dekhein →</button>', 'Help Guides Dekhein →</a>')
helpsec = helpsec.replace('data-i18n-t="helpBtn"', f'data-u="{esc(ui("helpBtn","u"))}" data-e="{esc(ui("helpBtn","e"))}"')
# about: photo TODO placeholder + link
about = about.replace('<div class="avatar"><img src="assets/ai-brain-icon.jpg" alt="AI gears wala dimaag — Tech by Sir Kashif icon" width="88" height="88" loading="lazy" /></div>',
  '<div class="about-photo"><img src="/assets/sir-kashif-full.webp" alt="Sir Kashif laptop ke saath — Tech by Sir Kashif ke founder" width="1200" height="675" loading="lazy" data-alt-u="Sir Kashif laptop ke saath — Tech by Sir Kashif ke founder" data-alt-e="Sir Kashif with a laptop — Founder, Tech by Sir Kashif"></div>')
about = about.replace('</p></div>', '</p><p style="margin-top:10px"><a class="btn btn-ghost" href="/about/" data-u="Poora About Parhein →" data-e="Read the Full About →">Poora About Parhein →</a></p></div>', 1)
# footer: real URLs + disclosure
footer = footer.replace('href="#prices"', 'href="/mobile-prices/"')
footer = footer.replace('<a href="#articles" data-nav="ai"', '<a href="/category/ai-tools/"')
footer = footer.replace('href="#cat-h"', 'href="/categories/"')
footer = footer.replace('href="#faq"', 'href="/faq/"')
footer = footer.replace('<a href="#articles">Latest Articles</a>', '<a href="/articles/">Latest Articles</a>')
footer = footer.replace('<a href="#top">Home</a>', '<a href="/">Home</a>')
footer = footer.replace('</div></footer>',
  '<div class="foot-disclosure" data-u="Disclosure: Is website par kuch links affiliate ho sakte hain — TODO: Sir Kashif confirm karein ke affiliate links istemal hote hain ya nahi. Qeematein market ke hisaab se badal sakti hain." data-e="Disclosure: Some links on this website may be affiliate links — TODO: Sir Kashif to confirm whether affiliate links are used. Prices may change with the market.">Disclosure: Is website par kuch links affiliate ho sakte hain — TODO: Sir Kashif confirm karein ke affiliate links istemal hote hain ya nahi. Qeematein market ke hisaab se badal sakti hain.</div>\n</div></footer>', 1)

# ---------- CSS ----------
phase9_css = """
/* ===== Phase 9 additions ===== */
:focus-visible{outline:3px solid var(--royal,#1841C9);outline-offset:2px}
a.cat-card{text-decoration:none;color:inherit;display:block}
.cat-card{min-height:44px}
.site-lang-btn{min-height:44px;padding:10px 14px}
.navlinks a{display:inline-flex;align-items:center;min-height:44px;padding:8px 10px}
.popular-links a{display:inline-flex;align-items:center;min-height:44px;padding:10px 16px;border:1px solid var(--line,#D8DEE9);border-radius:999px;background:var(--surface,#fff);color:var(--ink,#010308);font-weight:700;text-decoration:none}
.popular-links a:hover{border-color:var(--royal,#1841C9);color:var(--royal,#1841C9)}
.popular-links{display:flex;flex-wrap:wrap;gap:8px}
.wa-block{background:linear-gradient(135deg,#075E54,#128C7E);color:#fff;border-radius:24px;padding:28px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.wa-block h2{margin:0 0 6px;font-size:1.5rem;color:#fff}
.wa-block p{margin:0;line-height:1.6;font-weight:600}
.wa-btn{background:#25D366;color:#06351F;border-radius:999px;padding:13px 24px;font-weight:800;text-decoration:none;display:inline-flex;min-height:48px;align-items:center}
.wa-btn[aria-disabled="true"]{opacity:.75;cursor:not-allowed}
.avatar-todo{display:grid;place-items:center;background:var(--surface2,#E7ECF4);border:2px dashed var(--muted,#667085);color:var(--muted,#667085);font-weight:800;font-size:.8rem;text-align:center;border-radius:50%;width:88px;height:88px}
.foot-disclosure{margin-top:14px;font-size:.82rem;line-height:1.6;opacity:.85;max-width:640px}
.breadcrumb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.88rem;font-weight:600;color:var(--muted,#667085);margin:18px 0 6px}
.breadcrumb a{color:var(--royal,#1841C9);text-decoration:none}
.pagination{display:flex;gap:8px;flex-wrap:wrap;margin:26px 0}
.pagination a,.pagination span{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;border:1px solid var(--line,#D8DEE9);border-radius:999px;font-weight:700;text-decoration:none;color:var(--ink,#010308);background:var(--surface,#fff)}
.pagination .cur{background:var(--royal,#1841C9);color:#fff;border-color:var(--royal,#1841C9)}
.listing-intro{max-width:75ch;line-height:1.75;font-size:1.02rem}
.card .cover{display:block;text-decoration:none}
.card .readbtn{display:inline-flex;align-items:center;text-decoration:none}
.feat-media{display:block;text-decoration:none}
img{max-width:100%}
.ticker-wrap{min-height:52px}
#cookieBanner{position:fixed;left:12px;right:12px;bottom:12px;z-index:130;background:#0A1830;color:#EAEDF2;border:1px solid #22345E;border-radius:16px;padding:14px 16px;box-shadow:0 12px 32px rgba(1,3,8,.4);display:none}
@media(max-width:560px){.wa-block{padding:22px}.hero h1{font-size:2rem}}
/* Sir Kashif banner hero (2026-12-14) — website theme colors: navy/gold/blue */
.hero-panel{background:radial-gradient(760px 380px at 88% -40px,rgba(11,92,255,.5),transparent 62%),radial-gradient(620px 340px at 8% 0%,rgba(24,65,201,.38),transparent 60%),linear-gradient(158deg,#010308 0%,#06122E 46%,#0A2A5E 78%,#123A7A 100%);padding:32px 44px 26px;text-align:left}
.hero-topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;position:relative;z-index:3;margin-bottom:24px}
.hero-panel .pill{background:rgba(6,18,46,.78);border:1px solid rgba(120,170,255,.5);color:#EAEDF2;padding:8px 16px 8px 8px;backdrop-filter:blur(6px)}
.hero-panel .pill i{background:#0B5CFF;width:24px;height:24px}
.hero-pill-tools{gap:9px;padding:9px 18px}
.hero-pill-tools b{font-family:"Bricolage Grotesque",sans-serif;color:#FFB81C;font-size:1.15rem;line-height:1}
.pill-chev{display:none;font-weight:800}
.hero-grid{grid-template-columns:1fr;grid-template-areas:"copy" "visual";justify-items:stretch;gap:8px 30px;position:relative;z-index:2}
.hero-copy{grid-area:copy;display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-width:0}
.hero-panel .hero-grid>.hero-copy{align-items:flex-start;max-width:none}
.nw{white-space:nowrap}
.hero h1{font-size:clamp(2.4rem,4.3vw,3.6rem);line-height:1.12;letter-spacing:-.015em;margin:4px 0 18px;max-width:none;text-wrap:normal}
.h-gold{color:#FFB81C;font-style:italic}
.h-under{white-space:nowrap;background:linear-gradient(90deg,#FFB81C,#FFD25E);background-repeat:no-repeat;background-size:100% .13em;background-position:0 90%;padding-bottom:.06em}
.h-pill{display:inline-block;white-space:nowrap;font-size:.94em;background:linear-gradient(90deg,#0B5CFF,#1841C9);border-radius:16px;padding:.03em .3em .07em;position:relative;box-shadow:0 12px 28px rgba(11,92,255,.4);margin-top:.12em}
.h-pill::after{content:"";position:absolute;left:14%;right:14%;bottom:-.17em;height:.07em;background:#FFB81C;border-radius:999px;transform:rotate(-1deg)}
.hero p.lead{display:flex;gap:11px;align-items:flex-start;margin:10px 0 22px;max-width:56ch;color:#D7E4F8}
.lead-ic{flex:none;margin-top:3px}
.searchbox{margin:0;max-width:620px;align-items:center;padding:6px 6px 6px 16px}
.searchbox input{padding:10px 8px}
.hero-search-btn{background:linear-gradient(90deg,#0B5CFF,#1841C9);color:#fff;padding:12px 26px;white-space:nowrap}
.hero-search-btn:hover{background:#2B5CFF}
.hero-actions{justify-content:flex-start;margin-top:18px;flex-wrap:nowrap}
.hero-actions .btn{padding:12px 17px;font-size:.94rem;white-space:nowrap}
.btn-hero-main{background:linear-gradient(90deg,#0B5CFF,#1841C9);color:#fff;box-shadow:0 12px 26px rgba(11,92,255,.35)}
.btn-hero-main:hover{background:#2B5CFF}
.hero-visual{grid-area:visual;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
.hero-photo-wrap{position:relative;width:min(540px,100%);z-index:2}
.hero-full{width:100%;height:auto;display:block;border-radius:24px;border:1px solid rgba(53,167,255,.5);box-shadow:0 0 44px rgba(0,140,255,.38),0 24px 44px rgba(0,0,0,.5)}
.hero-photo-sign{position:absolute;right:14px;bottom:12px;text-align:right;background:linear-gradient(90deg,rgba(11,92,255,.05),rgba(11,92,255,.55));padding:5px 12px 5px 22px;border-radius:12px;z-index:3}
.hero-photo-sign .sign-name{font-size:1.3rem}
.hero-photo-sign .sign-sub{font-size:.68rem}
.hero-arc{position:absolute;width:520px;height:520px;border:3px solid rgba(53,167,255,.8);border-radius:50%;right:-70px;top:-60px;box-shadow:0 0 46px rgba(53,167,255,.4),inset 0 0 46px rgba(53,167,255,.2);pointer-events:none}
.hero-glow{position:absolute;inset:8% 0 0;background:radial-gradient(closest-side,rgba(11,92,255,.5),rgba(24,65,201,.18) 55%,transparent 74%);filter:blur(8px);pointer-events:none}
.hex-cluster{position:absolute;top:2%;right:0;display:grid;grid-template-columns:repeat(2,62px);gap:4px;z-index:3}
.hex-ic{width:62px;height:62px;filter:drop-shadow(0 0 10px rgba(53,167,255,.65))}
.hex-cluster .hex-ic:nth-child(2){margin-top:30px}
.hex-cluster .hex-ic:nth-child(3){margin-top:-26px}
.hex-cluster .hex-ic:nth-child(4){margin-top:4px}
.hero-sign{flex:none;text-align:right;background:linear-gradient(90deg,rgba(11,92,255,.0),rgba(11,92,255,.35));padding:8px 14px 8px 30px;border-radius:12px;position:relative;z-index:3}
.sign-name{font-family:"Brush Script MT","Segoe Script","Lucida Handwriting",cursive;font-size:2.1rem;color:#fff;display:block;line-height:1.05;text-shadow:0 3px 12px rgba(0,0,0,.55)}
.sign-sub{display:block;font-size:.76rem;font-weight:700;color:#DCE8FF;letter-spacing:.02em}
.hero-bottom{display:flex;align-items:center;gap:18px;margin-top:24px;position:relative;z-index:3}
.hero-trust{flex:1}
.hero-caption{position:relative;margin-top:10px;background:rgba(1,3,8,.55);border:1px solid rgba(180,186,194,.35);color:#EAEDF2;border-radius:999px;padding:7px 16px;font-size:.8rem;font-weight:700;text-align:center;line-height:1.4}
.hero-trust{background:rgba(3,10,28,.68);border:1px solid rgba(120,170,255,.38);border-radius:999px;padding:15px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;backdrop-filter:blur(6px)}
.trust-item{display:flex;gap:10px;align-items:center}
.trust-item b{display:block;color:#fff;font-size:.96rem;line-height:1.18;font-family:"Bricolage Grotesque",sans-serif}
.trust-item span{color:#A9C6F5;font-size:.77rem;font-weight:600}
.trust-div{width:1px;height:36px;background:rgba(255,255,255,.18);flex:none}
.hero-trust .hero-stats{display:flex;gap:18px;margin:0 0 0 auto;border:0;padding:0;flex-wrap:wrap}
.hero-trust .hero-stats div{padding:0;border:0;text-align:left;display:flex;align-items:baseline;gap:5px}
.hero-trust .hero-stats div b{font-size:1.18rem;color:#FFB81C;display:inline}
.hero-trust .hero-stats div span{font-size:.74rem;color:#A9C6F5}
@media (min-width:1024px){
  .hero-grid{grid-template-columns:1.18fr .82fr;grid-template-areas:"copy visual";align-items:center}
  .hero-photo-wrap{width:min(540px,100%)}
}
@media (min-width:768px) and (max-width:1023px){
  .hero-photo-wrap{width:min(440px,92vw)}
}
@media (max-width:640px){
  .hero-panel{padding:22px 16px 18px}
  .hero-topbar{margin-bottom:14px;flex-wrap:nowrap;gap:8px}
  .hero-panel .pill{font-size:.68rem;padding:6px 10px 6px 6px;white-space:nowrap}
  .hero-pill-main{min-width:0}
  .pill-extra{display:none}
  .pill-chev{display:inline}
  .hero-pill-tools{padding:7px 11px;flex:none}
  .hero-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"h1" "visual" "lead" "search" "actions";gap:0;position:relative}
  .hero-panel .hero-grid>.hero-copy{display:contents}
  .hero-panel .hero-copy h1{grid-area:h1;font-size:clamp(1.42rem,6.6vw,1.82rem);margin:2px 0 12px;max-width:100%;position:relative;z-index:3}
  .hero-panel p.lead{grid-area:lead;font-size:.86rem;line-height:1.55;margin:0 0 14px;max-width:100%;position:relative;z-index:4}
  .lead-ic{width:20px;height:20px}
  .hero-panel .pill{flex-wrap:nowrap;justify-content:flex-start;text-align:left;line-height:1.2}
  .hero-pill-main{flex:1 1 auto;min-width:0}
  .hero-pill-main>span:first-of-type{overflow:hidden;text-overflow:ellipsis}
  .hero-panel .searchbox{grid-area:search;flex-direction:row;flex-wrap:nowrap;background:#fff;border-radius:999px;box-shadow:0 16px 36px rgba(0,0,0,.35);padding:6px 6px 6px 12px;max-width:none;position:relative;z-index:3;gap:6px}
  .searchbox>svg{flex:none}
  .hero-panel .searchbox input{background:transparent;padding:10px 4px;flex:1 1 auto;min-width:0}
  .hero-panel .searchbox .hero-search-btn{flex:none;width:auto}
  .hero-topbar{flex-wrap:wrap}
  .pill-yr{display:none}
  .hero-pill-tools{margin-left:auto}
  .searchbox input{font-size:.88rem}
  .hero-search-btn{padding:11px 15px}
  .hero-actions{grid-area:actions;display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px;position:relative;z-index:3}
  .hero-panel .hero-actions .btn{flex:none;font-size:.84rem;padding:11px 10px;line-height:1.25;text-align:center;border-radius:18px;white-space:normal;min-width:0}
  .hero-visual{grid-area:visual;position:relative;width:100%;max-width:340px;margin:0 auto 14px;z-index:2;justify-self:center}
  .hero-photo-wrap{width:100%}
  .hero-photo-sign{right:10px;bottom:9px;padding:5px 11px 5px 20px}
  .hero-photo-sign .sign-name{font-size:1.2rem}
  .hero-photo-sign .sign-sub{font-size:.6rem}
  .hero-arc{width:300px;height:300px;right:-70px;top:-30px}
  .hero-bottom{flex-direction:column;gap:14px;margin-top:18px}
  .hero-trust{border-radius:22px;padding:13px 12px;gap:8px;display:grid;grid-template-columns:repeat(3,1fr);width:100%}
  .trust-div{display:none}
  .trust-item{flex-direction:column;text-align:center;gap:5px;justify-content:flex-start}
  .trust-item b{font-size:.8rem}
  .trust-item span{font-size:.66rem}
  .trust-item svg{width:22px;height:22px}
  .hero-trust .hero-stats{grid-column:1/-1;margin:4px 0 0;padding-top:10px;border-top:1px solid rgba(255,255,255,.14);justify-content:center;gap:10px;flex-wrap:wrap}
  .hero-trust .hero-stats div span{font-size:.68rem;white-space:nowrap}
  .hero-trust .hero-stats div b{font-size:.95rem}
  .hero-trust .hero-stats div b{font-size:1rem}
  .hero-sign{text-align:center;background:linear-gradient(90deg,rgba(11,92,255,.15),rgba(11,92,255,.5),rgba(11,92,255,.15));padding:8px 30px;border-radius:14px}
  .sign-name{font-size:1.9rem}
}
/* About cut-out cards (2026-12-14) */
.about{grid-template-columns:250px 1fr}
.about-photo{border-radius:24px;overflow:hidden;border:1px solid rgba(73,151,198,.45);box-shadow:0 0 34px rgba(0,140,255,.3);position:relative;z-index:1}
.about-photo img{width:100%;height:auto;display:block}
.about-cutout-card{background:radial-gradient(420px 260px at 50% 18%,rgba(0,140,255,.32),transparent 65%),linear-gradient(160deg,#0A2A5E,#081A3E);border:1px solid rgba(73,151,198,.45);border-radius:24px;padding:14px 14px 16px;display:flex;flex-direction:column;align-items:center;max-width:460px;margin:0 auto 22px}
.about-cutout-card img{width:100%;height:auto;display:block;border-radius:16px}
.about-cutout-card .hero-caption{margin-top:12px}
@media (max-width:640px){.about-photo{max-width:340px;margin:0 auto;width:100%}}

/* ===== Hero banner image + overlays (2026-12-14) ===== */
.sr-only{position:absolute!important;width:1px!important;height:1px!important;max-width:1px!important;max-height:1px!important;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.hero-banner-panel{background:linear-gradient(158deg,#010308 0%,#04102E 55%,#071A44 100%);border:1px solid #22345E;border-radius:32px;overflow:hidden;box-shadow:0 24px 60px rgba(1,3,8,.35)}
.hero-banner-frame{position:relative;aspect-ratio:1600/900;container-type:inline-size}
.hero-banner-frame picture{display:block;width:100%;height:100%}
.hero-banner-img{display:block;width:100%;height:100%;object-fit:cover}
.hero-banner-frame::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;box-shadow:inset 0 0 34px 6px rgba(1,3,8,.42),inset 0 -26px 34px -12px rgba(1,3,8,.5)}
.hero-banner-search{position:absolute;left:3.3%;top:71.6%;transform:translateY(-50%);width:46.2%;height:max(44px,9%);display:flex;align-items:center;gap:.7cqw;background:#fff;border-radius:999px;padding:.45cqw .45cqw .45cqw 1.2cqw;box-shadow:0 1.2cqw 3cqw rgba(0,0,0,.35);z-index:3}
.hero-banner-search:focus-within{outline:3px solid #FFB81C;outline-offset:2px}
.hero-banner-search svg{flex:none;width:1.7cqw;height:1.7cqw;min-width:16px;min-height:16px}
.hero-banner-search input{flex:1 1 auto;min-width:0;height:100%;border:0;outline:0;background:transparent;color:#12233F;font-weight:600;font-size:clamp(13px,1.45cqw,19px)}
.hero-banner-search input::placeholder{color:#5B6B82;opacity:1;font-size:clamp(10px,1.22cqw,15px)}
.hero-banner-search button{flex:none;height:100%;min-height:36px;border:0;border-radius:999px;background:linear-gradient(90deg,#0B5CFF,#1841C9);color:#fff;font-weight:800;font-size:clamp(13px,1.5cqw,20px);padding:0 1.8cqw;cursor:pointer;white-space:nowrap}
.hero-banner-search button:hover{background:#2B5CFF}
.hero-banner-hit{position:absolute;transform:translateY(-50%);height:max(44px,7.6%);border-radius:999px;z-index:3}
.hero-banner-hit:hover{background:rgba(255,255,255,.08)}
.hero-banner-hit:focus-visible{outline:3px solid #FFB81C;outline-offset:2px;background:rgba(255,184,28,.18)}
.hero-banner-articles{left:3.2%;top:82.3%;width:17.4%}
.hero-banner-help{left:21.3%;top:82.3%;width:27.8%}
@media (max-width:640px){
  .hero-banner-panel{border-radius:24px}
  .hero-banner-frame{aspect-ratio:900/1209}
  .hero-banner-search{left:3.4%;top:58.2%;width:93.2%;height:max(44px,8.2%);padding:.8cqw .8cqw .8cqw 2.4cqw;gap:1.6cqw}
  .hero-banner-search svg{width:4.6cqw;height:4.6cqw}
  .hero-banner-search input{font-size:16px}
  .hero-banner-search input::placeholder{font-size:clamp(8px,2.55cqw,12px)}
  .hero-banner-search button{font-size:clamp(13px,3.6cqw,18px);padding:0 3.4cqw}
  .hero-banner-articles{left:3.4%;top:68.5%;width:44.6%;height:max(44px,8.4%)}
  .hero-banner-help{left:51.5%;top:68.5%;width:45.1%;height:max(44px,8.4%)}
}

"""
css_out = css + phase9_css
open(os.path.join(ROOT, 'assets', 'site.css'), 'w', encoding='utf-8').write(css_out)
print('site.css', len(css_out))

# ---------- JS ----------
lang_js = r'''
/* ===== Language toggle (Roman Urdu default) ===== */
var siteLang='ur';
function applyLang(){
  var en=siteLang==='en';
  document.documentElement.lang=en?'en':'ur-PK';
  document.querySelectorAll('[data-u]').forEach(function(el){var v=el.getAttribute(en?'data-e':'data-u');if(v!==null)el.innerHTML=v;});
  document.querySelectorAll('[data-ph-u]').forEach(function(el){var v=el.getAttribute(en?'data-ph-e':'data-ph-u');if(v!==null)el.setAttribute('placeholder',v);});
  document.querySelectorAll('[data-al-u]').forEach(function(el){var v=el.getAttribute(en?'data-al-e':'data-al-u');if(v!==null)el.setAttribute('aria-label',v);});
  document.querySelectorAll('[data-alt-u]').forEach(function(el){var v=el.getAttribute(en?'data-alt-e':'data-alt-u');if(v!==null)el.setAttribute('alt',v);});
  document.querySelectorAll('.site-lang-btn').forEach(function(b){var on=b.getAttribute('data-site-lang')===siteLang;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on?'true':'false');});
  if(window.__applyReviewLang)window.__applyReviewLang();
  if(typeof renderPhones==='function')renderPhones();
}
document.querySelectorAll('.site-lang-btn').forEach(function(b){b.addEventListener('click',function(){siteLang=b.getAttribute('data-site-lang');applyLang();});});
/* Ticker: clone set once for seamless loop */
(function(){var t=document.querySelector('.ticker-track');if(!t)return;var s=t.querySelector('.ticker-set');if(s){var c=s.cloneNode(true);c.setAttribute('aria-hidden','true');t.appendChild(c)}})();
/* Price month single source */
var PRICE_MONTH="December 2026",PRICE_UPDATED="14 December 2026";
(function(){var e=document.getElementById('rhCount');if(e)e.textContent=e.textContent.replace(/(November|December) 2026/,PRICE_MONTH);var u=document.getElementById('priceUpdated');if(u)u.textContent='Last updated: '+PRICE_UPDATED})();
/* Modal focus trap + Esc */
(function(){
  var lastFocus=null;
  function trap(e){
    var open=document.querySelector('.modal-overlay.open,.lightbox.open');if(!open)return;
    if(e.key==='Escape'){open.classList.remove('open');document.body.style.overflow='';if(lastFocus)lastFocus.focus();return;}
    if(e.key!=='Tab')return;
    var f=open.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
    if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
  document.addEventListener('keydown',trap);
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-rh-view],#pmFullView'))lastFocus=e.target;});
})();
/* Legacy hash: #article/<slug> -> real page */
(function(){if(location.hash.indexOf('#article/')===0){var s=location.hash.replace('#article/','');if(s)location.replace('/'+s+'/');}})();
'''
home_js = lang_js + "\n/*BUILD:mobiles-data*/\nvar PHONES=[];var PHONE_EN={};\n/*BUILD:/mobiles-data*/\n" + price_js + "\n" + review_js + "\n" + cookie_js + "\n"
open(os.path.join(ROOT, 'assets', 'home.js'), 'w', encoding='utf-8').write(home_js)
print('home.js', len(home_js))

# ---------- assemble homepage ----------
def M(name): return f"<!--BUILD:{name}-->\n<!--BUILD:/{name}-->"
hero_caption_u, hero_caption_e = 'Sir Kashif — Tech by Sir Kashif ke founder', 'Sir Kashif — Founder, Tech by Sir Kashif'
hero_alt_u, hero_alt_e = 'Sir Kashif laptop ke saath — Tech by Sir Kashif ke founder', 'Sir Kashif with a laptop — Founder, Tech by Sir Kashif'  # Sir Kashif portrait (2026-12-14)
page = f'''<!doctype html>
<html lang="ur-PK">
<head>
<script>if(location.hostname.endsWith('.pages.dev')){{var m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.appendChild(m);}}</script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-DEJRP3550P"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-DEJRP3550P');
</script>
<meta charset="utf-8" />
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<meta name="theme-color" content="#010308" />
<meta name="p:domain_verify" content="932e601a57990c82c1f699b8fad67e36" />
<title>Tech by Sir Kashif — Mobile Price, AI Tools &amp; Free Tools</title>
<link rel="canonical" href="https://techbysirkashif.com/" />
<link rel="alternate" type="application/rss+xml" title="Tech by Sir Kashif" href="https://techbysirkashif.com/rss.xml" />
<meta name="description" content="Mobile price in Pakistan, free AI tools, bijli bill aur PTA tax calculator — sab kuch asaan Roman Urdu mein. Tech by Sir Kashif." />
<meta name="author" content="Sir Kashif" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Tech by Sir Kashif" />
<meta property="og:locale" content="ur_PK" />
<meta property="og:title" content="Tech by Sir Kashif — Mobile Price, AI Tools &amp; Free Tools" />
<meta property="og:description" content="Mobile price in Pakistan, free AI tools, bijli bill aur PTA tax calculator — sab kuch asaan Roman Urdu mein. Tech by Sir Kashif." />
<meta property="og:url" content="https://techbysirkashif.com/" />
<meta property="og:image" content="https://techbysirkashif.com/assets/og-home.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Tech by Sir Kashif — Mobile Price in Pakistan, AI Tools aur Help Guides" />
<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Tech by Sir Kashif — Mobile Price, AI Tools &amp; Free Tools" />
<meta name="twitter:description" content="Mobile price in Pakistan, free AI tools, bijli bill aur PTA tax calculator — sab kuch asaan Roman Urdu mein. Tech by Sir Kashif." />
<meta name="twitter:image" content="https://techbysirkashif.com/assets/og-home.jpg" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700;800&display=swap">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="/assets/hero-banner-desktop.webp" media="(min-width:641px)" fetchpriority="high">
<link rel="preload" as="image" href="/assets/hero-banner-mobile.webp" media="(max-width:640px)" fetchpriority="high">
<link rel="stylesheet" href="/assets/site.css?v=20261214">
<!--BUILD:schema-->
<!--BUILD:/schema-->
</head>
<body>
<header class="site"><div class="wrap">
  <div class="nav">
  <a class="logo" href="/"><span class="logo-mark"><picture><source srcset="/assets/ai-brain-icon.webp" type="image/webp"><img src="/assets/ai-brain-icon.jpg" alt="Tech by Sir Kashif icon — neele gears se bana AI dimaag / sar, do haathon ke darmiyan, aasman aur badal background par" width="48" height="48" /></picture></span><span><b>Tech by Sir Kashif</b><span class="sub">Mobile • AI • Help Guides</span></span></a>
    <nav class="navlinks" aria-label="Main menu">
      <a href="/">Home</a><a href="/mobile-prices/">Mobile Prices</a><a href="/tools/">Tools</a><a href="/categories/">Categories</a><a href="/about/">About</a><a href="/contact/">Contact</a>
    </nav>
  </div>
</div></header>

<div class="wrap lang-band">
  <div class="site-lang-toggle" role="group" aria-label="Website ki zuban chunein — Roman Urdu ya English" data-al-u="Website ki zuban chunein — Roman Urdu ya English" data-al-e="Choose the website language — Roman Urdu or English">
    <button type="button" class="site-lang-btn active" data-site-lang="ur" aria-pressed="true">Roman Urdu</button>
    <span class="site-lang-sep" aria-hidden="true">|</span>
    <button type="button" class="site-lang-btn" data-site-lang="en" aria-pressed="false">English</button>
  </div>
</div>

<main id="top">
{ticker}
<section class="hero hero-banner-section"><div class="wrap"><div class="hero-banner-panel">
  <h1 class="sr-only" data-u="Mobile Price in Pakistan, AI Tools aur Help Guides — Roman Urdu Mein" data-e="Mobile Prices in Pakistan, AI Tools and Help Guides — in Roman Urdu">Mobile Price in Pakistan, AI Tools aur Help Guides — Roman Urdu Mein</h1>
  <p class="sr-only" data-u="Latest mobile prices, honest reviews, free AI tools aur mobile/laptop help — sab kuch asaan Roman Urdu mein." data-e="Latest mobile prices, honest reviews, free AI tools and mobile/laptop help — everything in easy, simple language.">Latest mobile prices, honest reviews, free AI tools aur mobile/laptop help — sab kuch asaan Roman Urdu mein.</p>
  <div class="sr-only"><!--BUILD:stats-->
<!--BUILD:/stats--></div>
  <div class="hero-banner-frame">
    <picture>
      <source media="(max-width:640px)" srcset="/assets/hero-banner-mobile.webp" width="900" height="1209">
      <img loading="eager" src="/assets/hero-banner-desktop.webp" width="1600" height="900" alt="Tech by Sir Kashif hero banner — Mobile Price in Pakistan, AI Tools aur Help Guides Roman Urdu mein, Sir Kashif laptop ke saath" fetchpriority="high" decoding="async" class="hero-banner-img" data-alt-u="Tech by Sir Kashif hero banner — Mobile Price in Pakistan, AI Tools aur Help Guides Roman Urdu mein, Sir Kashif laptop ke saath" data-alt-e="Tech by Sir Kashif hero banner — Mobile Prices in Pakistan, AI Tools and Help Guides in Roman Urdu, Sir Kashif with a laptop">
    </picture>
    <form class="hero-banner-search" id="searchForm" role="search" action="/articles/" method="get">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4" fill="none" stroke="#5B6B82" stroke-width="2.2" stroke-linecap="round"/><path d="M15.6 15.6L20.5 20.5" stroke="#5B6B82" stroke-width="2.2" stroke-linecap="round"/></svg>
      <label class="sr-only" for="searchInput" data-u="Article search karein" data-e="Search articles">Article search karein</label>
      <input id="searchInput" name="q" type="search" placeholder="Search karein: mobile, Gemini" aria-label="Article search karein" data-ph-u="Search karein: mobile, Gemini" data-ph-e="Search: mobile, Gemini" data-al-u="Article search karein" data-al-e="Search articles">
      <button type="submit" aria-label="Search karein" data-al-u="Search karein" data-al-e="Search"><span data-u="Search →" data-e="Search →">Search →</span></button>
    </form>
    <a class="hero-banner-hit hero-banner-articles" href="/articles/" aria-label="Latest Articles dekhein" data-al-u="Latest Articles dekhein" data-al-e="See the latest articles"><span class="sr-only" data-u="Latest Articles" data-e="Latest Articles">Latest Articles</span></a>
    <a class="hero-banner-hit hero-banner-help" href="/categories/" aria-label="Mobile ya laptop ka masla hal karein" data-al-u="Mobile ya laptop ka masla hal karein" data-al-e="Fix your mobile or laptop problem"><span class="sr-only" data-u="Mobile / Laptop Ka Masla Hal Karein" data-e="Fix Your Mobile / Laptop Problem">Mobile / Laptop Ka Masla Hal Karein</span></a>
  </div>
</div></div></section>

<section class="wrap" aria-labelledby="tools-h">
  <div class="sec-head"><div><div class="kicker" data-u="🛠️ Muft Tools" data-e="🛠️ Free Tools">🛠️ Muft Tools</div><h2 id="tools-h" data-u="Muft Tools" data-e="Free Tools">Muft Tools</h2><p data-u="CV maker, passport photo, background remover aur calculators — sab tools free, Roman Urdu mein." data-e="CV maker, passport photo, background remover and calculators — all tools free, in simple language.">CV maker, passport photo, background remover aur calculators — sab tools free, Roman Urdu mein.</p></div></div>
  <div class="tools-home-grid">
{M('tools')}
  </div>
  <div style="margin-top:18px"><a class="btn btn-dark" href="/tools/" data-u="Saare 17 Tools Dekhein →" data-e="See All 17 Tools →">Saare 17 Tools Dekhein →</a></div>
</section>

<section class="wrap" id="articles" aria-labelledby="art-h">
  <div class="sec-head"><div><div class="kicker" data-u="Latest Articles" data-e="Latest Articles">Latest Articles</div><h2 id="art-h" data-u="Sab Se Naye Articles" data-e="Newest Articles">Sab Se Naye Articles</h2><p data-u="Sab se naye 9 articles — poori list ke liye Saare Articles dekhein." data-e="The 9 newest articles — see All Articles for the full list.">Sab se naye 9 articles — poori list ke liye Saare Articles dekhein.</p></div></div>
  <div class="grid">
{M('latest')}
  </div>
  <div style="margin-top:18px"><a class="btn btn-dark" href="/articles/" data-u="Saare Articles →" data-e="All Articles →">Saare Articles →</a></div>
</section>

{prices}

<section class="wrap" aria-labelledby="cat-h">
  <div class="sec-head"><div><div class="kicker">Categories</div><h2 id="cat-h" data-u="Kya dhoondh rahe ho?" data-e="What are you looking for?">Kya dhoondh rahe ho?</h2><p data-u="Apni category chunein — har category ka apna page hai jahan usi ke articles milenge." data-e="Choose your category — each category has its own page with its articles.">Apni category chunein — har category ka apna page hai jahan usi ke articles milenge.</p></div></div>
  <div class="cat-grid">
{M('categories')}
  </div>
</section>

<section class="wrap" id="featured" aria-labelledby="feat-h">
  <div class="sec-head"><div><div class="kicker">Featured Articles</div><h2 id="feat-h" data-u="Sab Se Aham — Featured Articles" data-e="Most Important — Featured Articles">Sab Se Aham — Featured Articles</h2><p data-u="Ye 6 guides is waqt sab se zyada aham hain." data-e="These 6 guides matter most right now.">Ye 6 guides is waqt sab se zyada aham hain.</p></div></div>
  <div class="feat-grid">
{M('featured')}
  </div>
</section>

{pro}

{helpsec}

<section class="wrap" id="faq" aria-labelledby="faq-h">
  <div class="sec-head"><div><div class="kicker" data-u="Aksar Poochhe Jane Walay Sawal — FAQ" data-e="Frequently Asked Questions — FAQ">Aksar Poochhe Jane Walay Sawal — FAQ</div><h2 id="faq-h" data-u="Mobile, AI aur Laptop — Mashhoor Sawalon Ke Jawab" data-e="Mobile, AI and Laptop — Answers to Popular Questions">Mobile, AI aur Laptop — Mashhoor Sawalon Ke Jawab</h2><p data-u="Ye wohi sawal hain jo Pakistan mein log Google par sab se zyada search karte hain." data-e="These are the questions people in Pakistan search for most on Google.">Ye wohi sawal hain jo Pakistan mein log Google par sab se zyada search karte hain.</p></div></div>
  <div class="faq-list">
{M('faq')}
  </div>
  <div style="margin-top:18px"><a class="btn btn-ghost" href="/faq/" data-u="Saare Sawal Dekhein →" data-e="See All Questions →">Saare Sawal Dekhein →</a></div>
  <div style="margin-top:20px"><div class="kicker" style="font-size:.75rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:10px" data-u="Popular Searches — Jaldi Article Kholein" data-e="Popular Searches — Open an Article Fast">Popular Searches — Jaldi Article Kholein</div><div class="popular-links" id="popularLinks">
{M('popular')}
  </div></div>
</section>

{about}

{review}

<section class="wrap" aria-labelledby="wa-h">
  <div class="wa-block">
    <div>
      <h2 id="wa-h" data-u="WhatsApp Channel Par Updates Lein" data-e="Get Updates on Our WhatsApp Channel">WhatsApp Channel Par Updates Lein</h2>
      <p data-u="Naye articles aur tools ki khabar sab se pehle WhatsApp Channel par milegi." data-e="News of new articles and tools will reach you first on the WhatsApp Channel.">Naye articles aur tools ki khabar sab se pehle WhatsApp Channel par milegi.</p>
      <!-- TODO: Sir Kashif apne WhatsApp Channel ka asal URL yahan dein -->
      <p style="margin-top:8px;font-size:.85rem" data-u="TODO: WhatsApp Channel ka link jald yahan aayega." data-e="TODO: The WhatsApp Channel link will appear here soon.">TODO: WhatsApp Channel ka link jald yahan aayega.</p>
    </div>
    <a class="wa-btn" href="#" aria-disabled="true" data-u="WhatsApp Channel Join Karein" data-e="Join the WhatsApp Channel">WhatsApp Channel Join Karein</a>
  </div>
</section>
</main>

{footer}

{modals}

{cookie}
<script src="/assets/home.js?v=20261214c" defer></script>
</body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
print('index.html skeleton', len(page))
