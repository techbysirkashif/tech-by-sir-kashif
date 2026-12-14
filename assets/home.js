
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

/*BUILD:mobiles-data*/
var PHONES=[{"id": "hot50i", "brand": "Infinix", "name": "Infinix Hot 50i", "img": "assets/phone-legacy-4.webp", "gallery": ["assets/phone-legacy-4.webp", "assets/phone-legacy-1.webp", "assets/phone-legacy-9.webp"], "article": 4, "price": 27999, "score": 8.2, "ribbon": "Budget King", "ribbonCls": "green", "specs": [["RAM", "6GB"], ["Storage", "128GB"], ["Battery", "5000mAh"], ["Best For", "Roz ke kaam"]], "pros": ["Is qeemat mein sab se balanced mobile", "Battery aaram se poora din nikalti hai"], "articleSlug": "best-mobile-under-30000-in-pakistan"}, {"id": "redmi14", "brand": "Xiaomi", "name": "Xiaomi Redmi Note 14", "img": "assets/phone-legacy-1.webp", "gallery": ["assets/phone-legacy-1.webp", "assets/phone-legacy-4.webp", "assets/phone-legacy-3.webp"], "article": 1, "price": 53999, "score": 9, "ribbon": "Top Pick", "ribbonCls": "", "specs": [["RAM", "8GB"], ["Storage", "256GB"], ["Camera", "108MP"], ["Best For", "Camera + All-round"]], "pros": ["108MP camera is range mein best class", "Tez charging aur bara storage"], "articleSlug": "best-mobile-under-50000-in-pakistan-2026"}, {"id": "a16", "brand": "Samsung", "name": "Samsung Galaxy A16", "img": "assets/phone-legacy-3.webp", "gallery": ["assets/phone-legacy-3.webp", "assets/phone-legacy-1.webp", "assets/phone-legacy-2.webp"], "article": 3, "price": 54999, "score": 8.4, "ribbon": "Brand Value", "ribbonCls": "amber", "specs": [["RAM", "6GB"], ["Storage", "128GB"], ["Display", "Super AMOLED"], ["Best For", "Lamba istemal"]], "pros": ["Samsung ki bharose wali quality", "Super AMOLED display is qeemat mein"], "articleSlug": "samsung-galaxy-a36-price-in-pakistan"}, {"id": "note50", "brand": "Infinix", "name": "Infinix Note 50", "img": "assets/phone-legacy-2.webp", "gallery": ["assets/phone-legacy-2.webp", "assets/phone-legacy-1.webp", "assets/phone-legacy-4.webp"], "article": 2, "price": 74999, "score": 8.8, "ribbon": "Gaming Choice", "ribbonCls": "", "specs": [["RAM", "8GB"], ["Storage", "256GB"], ["Display", "144Hz"], ["Battery", "5200mAh"]], "pros": ["144Hz smooth display — gaming ke liye best", "256GB storage, photos ki tension khatam"], "articleSlug": "infinix-note-50-price-in-pakistan-review-urdu"}, {"id": "v40e", "brand": "Vivo", "name": "Vivo V40e", "img": "assets/phone-legacy-1.webp", "gallery": ["assets/phone-legacy-1.webp", "assets/phone-legacy-3.webp", "assets/phone-legacy-4.webp"], "article": 1, "price": 99999, "score": 8.6, "ribbon": "Battery Star", "ribbonCls": "green", "specs": [["RAM", "8GB"], ["Storage", "256GB"], ["Battery", "5500mAh"], ["Best For", "Battery + Camera"]], "pros": ["5500mAh — sab se bari battery is list mein", "Premium look aur halka design"], "articleSlug": "best-mobile-under-50000-in-pakistan-2026"}, {"id": "a36", "brand": "Samsung", "name": "Samsung Galaxy A36", "img": "assets/phone-legacy-3.webp", "gallery": ["assets/phone-legacy-3.webp", "assets/phone-legacy-2.webp", "assets/phone-legacy-1.webp"], "article": 3, "price": 109999, "score": 9.2, "ribbon": "Best Overall", "ribbonCls": "amber", "specs": [["RAM", "8GB"], ["Storage", "256GB"], ["Network", "5G"], ["Display", "Super AMOLED"]], "pros": ["5G ke saath 4–5 saal ki update support", "Camera aur display dono top class"], "articleSlug": "samsung-galaxy-a36-price-in-pakistan"}];
var PHONE_EN={"hot50i": {"specs": [["RAM", "6GB"], ["Storage", "128GB"], ["Battery", "5000mAh"], ["Best For", "Everyday use"]], "pros": ["The most balanced phone at this price", "Battery easily lasts a full day"]}, "redmi14": {"pros": ["108MP camera — best in its class in this range", "Fast charging and big storage"]}, "a16": {"specs": [["RAM", "6GB"], ["Storage", "128GB"], ["Display", "Super AMOLED"], ["Best For", "Long-term use"]], "pros": ["Samsung's trusted quality", "Super AMOLED display at this price"]}, "note50": {"pros": ["144Hz smooth display — best for gaming", "256GB storage — no more photo worries"]}, "v40e": {"pros": ["5500mAh — the biggest battery on this list", "Premium look and a light design"]}, "a36": {"pros": ["4–5 years of update support, with 5G", "Camera and display both top class"]}};
/*BUILD:/mobiles-data*/
/* ===== PRICE CARDS — English pros/specs (toggle ke saath switch) ===== */
for(var pei=0;pei<PHONES.length;pei++){var pen=PHONE_EN[PHONES[pei].id];if(pen){if(pen.pros)PHONES[pei].prosEn=pen.pros;if(pen.specs)PHONES[pei].specsEn=pen.specs;}}
function phoneSpecs(p){return (siteLang==='en'&&p.specsEn)?p.specsEn:p.specs;}
function phonePros(p){return (siteLang==='en'&&p.prosEn)?p.prosEn:p.pros;}
function phoneById(id){for(var i=0;i<PHONES.length;i++){if(PHONES[i].id===id)return PHONES[i];}return null;}
var rhCompareSet=[];
function rhFmt(n){return 'Rs '+n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function rhStars(score){var full=Math.round(score/2);var s='';for(var i=0;i<5;i++){s+=(i<full?'★':'☆');}return s;}
function renderPhones(){
  var mode=document.getElementById('rhSort').value;
  var list=PHONES.slice();
  if(mode==='low')list.sort(function(a,b){return a.price-b.price;});
  else if(mode==='high')list.sort(function(a,b){return b.price-a.price;});
  else if(mode==='name')list.sort(function(a,b){return a.name.localeCompare(b.name);});
  else list.sort(function(a,b){return b.score-a.score;});
  var isEnP=siteLang==='en';
  document.getElementById('rehubGrid').innerHTML=list.map(function(p){
    var on=rhCompareSet.indexOf(p.id)>-1;
    var specs=phoneSpecs(p).map(function(s){return '<div><span>'+s[0]+'</span><b>'+s[1]+'</b></div>';}).join('');
    var pros=phonePros(p).map(function(x){return '<li>'+x+'</li>';}).join('');
    return '<article class="rh-card'+(on?' selected':'')+'">'
      +'<span class="rh-ribbon '+p.ribbonCls+'">'+p.ribbon+'</span>'
      +'<div class="rh-media" data-rh-view="'+p.id+'" role="button" tabindex="0" aria-label="'+p.name+(isEnP?' — see the full-view photo and details':' ki full view tasveer aur details dekhein')+'" title="'+(isEnP?'Click — Full View and Details':'Click karein — Full View aur Details')+'"><img src="'+p.img+'" alt="'+p.name+(isEnP?' — price in Pakistan, click for full view':' — price in Pakistan, full view ke liye click karein')+'" loading="lazy" /><span class="view-hint">🔍 Full View • Details</span><span class="rh-score"><b>'+p.score.toFixed(1)+'</b><span>Score</span></span></div>'
      +'<div class="rh-body"><span class="rh-brand">'+p.brand+' • PTA Approved</span><h3><button type="button" class="rh-title-btn" data-rh-view="'+p.id+'" aria-label="'+p.name+(isEnP?' — see details':' details dekhein')+'">'+p.name+'</button></h3>'
      +'<div class="rh-stars"><span class="stars" aria-label="Rating '+p.score+' out of 10">'+rhStars(p.score)+'</span><span>'+p.score.toFixed(1)+'/10 Sir Kashif Score</span></div>'
      +'<div class="rh-specs">'+specs+'</div>'
      +'<ul class="rh-pros">'+pros+'</ul>'
      +'<div class="rh-pricebox"><div class="lbl"><span>Price in Pakistan</span><em>✓ Market Rate</em></div><div class="rh-price">'+rhFmt(p.price)+' <small>/ PTA</small></div>'
      +'<div class="rh-actions"><button class="rh-btn rh-btn-main" type="button" data-rh-review="'+p.articleSlug+'">'+(isEnP?'Read Full Review →':'Full Review Parhein →')+'</button><button class="rh-btn rh-btn-compare'+(on?' on':'')+'" type="button" data-rh-compare="'+p.id+'" aria-pressed="'+on+'">'+(on?(isEnP?'✓ In Compare':'✓ Compare mein hai'):'+ Compare')+'</button></div>'
      +'</div></div></article>';
  }).join('');
  var rev=document.querySelectorAll('[data-rh-review]');
  for(var i=0;i<rev.length;i++){rev[i].addEventListener('click',function(){location.href='/'+this.getAttribute('data-rh-review')+'/';});}
  var cmp=document.querySelectorAll('[data-rh-compare]');
  for(var j=0;j<cmp.length;j++){cmp[j].addEventListener('click',function(e){e.stopPropagation();toggleCompare(this.getAttribute('data-rh-compare'));});}
  var views=document.querySelectorAll('[data-rh-view]');
  for(var v=0;v<views.length;v++){views[v].addEventListener('click',function(){openPhoneDetail(this.getAttribute('data-rh-view'));});views[v].addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openPhoneDetail(this.getAttribute('data-rh-view'));}});}
  renderCompareTable();
  updateCompareBar();
}
function updateCompareBar(){
  var bar=document.getElementById('compareBar'); var txt=document.getElementById('compareBarText'); var viewBtn=document.getElementById('compareBarView');
  if(!bar)return;
  if(rhCompareSet.length===0){bar.classList.remove('show');return;}
  bar.classList.add('show');
  var names=rhCompareSet.map(function(id){var p=phoneById(id);return p?p.name:id;});
  var isEnB=siteLang==='en';
  if(rhCompareSet.length===1){txt.textContent=isEnB?('⚖️ 1 selected: '+names[0]+' — select one more'):('⚖️ 1 selected: '+names[0]+' — ek aur select karein'); viewBtn.textContent=isEnB?'Choose one more ↑':'Ek aur chunein ↑';}
  else{txt.textContent=isEnB?('⚖️ '+rhCompareSet.length+' mobiles ready to compare'):('⚖️ '+rhCompareSet.length+' mobiles compare ke liye tayyar'); viewBtn.textContent=isEnB?'View Comparison ⚖️':'Comparison Dekhein ⚖️';}
}
function toggleCompare(id){
  var idx=rhCompareSet.indexOf(id);
  if(idx>-1){rhCompareSet.splice(idx,1);}
  else{
    if(rhCompareSet.length>=3){rhCompareSet.shift();}
    rhCompareSet.push(id);
  }
  renderPhones();
  syncPhoneModalCompare();
}
function renderCompareTable(){
  var box=document.getElementById('rhCompare');
  var empty=document.getElementById('rhCompareEmpty');
  var isEnC=siteLang==='en';
  var sel=PHONES.filter(function(p){return rhCompareSet.indexOf(p.id)>-1;});
  if(sel.length===1){box.classList.remove('open'); if(empty){empty.style.display='block'; empty.innerHTML=isEnC?('⚖️ <b>'+sel[0].name+'</b> has been added to Compare.<br>Press <b>+ Compare</b> on one more phone — the comparison table will open right here.'):('⚖️ <b>'+sel[0].name+'</b> compare mein add ho gaya hai.<br>Ek aur mobile par <b>+ Compare</b> dabayein — comparison table foran yahin khul jayegi.');} return;}
  if(sel.length<2){box.classList.remove('open'); if(empty){empty.style.display='block'; empty.innerHTML=isEnC?'⚖️ <b>Comparison is empty right now.</b><br>Press <b>+ Compare</b> on any 2 phones above — a side-by-side comparison of price, score, RAM and storage will open right here.':'⚖️ <b>Comparison abhi khali hai.</b><br>Upar kisi 2 mobiles par <b>+ Compare</b> dabayein — qeemat, score, RAM aur storage ka side-by-side comparison yahin khul jayega.';} return;}
  if(empty)empty.style.display='none';
  box.classList.add('open');
  function specVal(p,label){var sp=phoneSpecs(p);for(var i=0;i<sp.length;i++){if(sp[i][0]===label)return sp[i][1];}return '—';}
  var minPrice=Math.min.apply(null,sel.map(function(p){return p.price;}));
  var maxScore=Math.max.apply(null,sel.map(function(p){return p.score;}));
  var rows=[
    [isEnC?'Photo — Full View':'Tasveer — Full View',sel.map(function(p){return '<button type="button" data-cmp-view="'+p.id+'" style="border:0;background:none;padding:0;cursor:pointer;width:100%;text-align:left" aria-label="'+p.name+(isEnC?' — see full view':' full view dekhein')+'"><img src="'+p.img+'" alt="'+p.name+(isEnC?' — comparison photo, click for full view':' — comparison tasveer, full view ke liye click karein')+'" style="width:100%;height:110px;object-fit:cover;border-radius:12px;border:1.5px solid var(--line)" loading="lazy" /><span style="display:inline-block;margin-top:6px;font-size:.8rem;font-weight:800;color:var(--rehub)">'+(isEnC?'🔍 See Full View →':'🔍 Full View dekhein →')+'</span></button>';})],
    ['Mobile',sel.map(function(p){return '<b>'+p.name+'</b><br><button type="button" data-cmp-view="'+p.id+'" style="background:none;border:0;padding:4px 0 0;cursor:pointer;font:inherit;font-size:.84rem;font-weight:800;color:var(--rehub)">'+(isEnC?'Open Details →':'Details kholein →')+'</button>';})],
    [isEnC?'Price':'Qeemat',sel.map(function(p){return '<span class="'+(p.price===minPrice?'best':'')+'">'+rhFmt(p.price)+(p.price===minPrice?(isEnC?' — the cheapest':' — sab se sasta'):'')+'</span>';})],
    ['Sir Kashif Score',sel.map(function(p){return '<span class="'+(p.score===maxScore?'best':'')+'">'+p.score.toFixed(1)+'/10'+(p.score===maxScore?' — best score':'')+'</span>';})],
    ['RAM',sel.map(function(p){return specVal(p,'RAM');})],
    ['Storage',sel.map(function(p){return specVal(p,'Storage');})],
    [isEnC?'Highlight':'Khaas Baat',sel.map(function(p){return phonePros(p)[0];})]
  ];
  document.getElementById('rhTable').innerHTML=rows.map(function(r){
    return '<tr><td>'+r[0]+'</td>'+r[1].map(function(c){return '<td>'+c+'</td>';}).join('')+'</tr>';
  }).join('');
  var cv=document.querySelectorAll('[data-cmp-view]');
  for(var ci=0;ci<cv.length;ci++){cv[ci].addEventListener('click',function(){openPhoneDetail(this.getAttribute('data-cmp-view'));});}
}
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  var box=document.getElementById('rhCompare');
  if(box&&box.classList.contains('open')){rhCompareSet=[];renderPhones();syncPhoneModalCompare();updateCompareBar();}
});
document.getElementById('rhSort').addEventListener('change',renderPhones);
document.getElementById('rhClear').addEventListener('click',function(){rhCompareSet=[];renderPhones();});
document.getElementById('compareBarClear').addEventListener('click',function(){rhCompareSet=[];renderPhones();syncPhoneModalCompare();});
document.getElementById('compareBarView').addEventListener('click',function(){
  if(rhCompareSet.length>=2){document.getElementById('rhCompare').scrollIntoView({behavior:'smooth',block:'center'});}
  else{document.getElementById('prices').scrollIntoView({behavior:'smooth'});}
});
/* ===== PHONE DETAILS MODAL ===== */
var currentPhone=null; var currentGalleryIdx=0;
function syncPhoneModalCompare(){
  if(!currentPhone)return;
  var btn=document.getElementById('pmCompare'); if(!btn)return;
  var on=rhCompareSet.indexOf(currentPhone.id)>-1;
  btn.textContent=siteLang==='en'?(on?'✓ In Compare — tap to remove':'+ Add to Compare'):(on?'✓ Compare mein hai — hatayein':' + Compare mein add karein');
  btn.classList.toggle('on',on);
}
function openPhoneDetail(id){
  var p=phoneById(id); if(!p)return;
  currentPhone=p; currentGalleryIdx=0;
  document.getElementById('pmBrand').textContent=p.brand+' • PTA Approved • '+p.ribbon;
  document.getElementById('pmTitle').textContent=p.name;
  document.getElementById('pmStars').textContent=rhStars(p.score);
  document.getElementById('pmScoreText').textContent=p.score.toFixed(1)+'/10 Sir Kashif Score';
  document.getElementById('pmPrice').textContent=rhFmt(p.price);
  document.getElementById('pmSpecs').innerHTML=phoneSpecs(p).map(function(s){return '<div><span>'+s[0]+'</span><b>'+s[1]+'</b></div>';}).join('');
  document.getElementById('pmPros').innerHTML=phonePros(p).map(function(x){return '<li>'+x+'</li>';}).join('');
  setPmImage(0);
  document.getElementById('pmReview').onclick=function(){closePhoneDetail();location.href='/'+p.articleSlug+'/';};
  document.getElementById('pmCompare').onclick=function(){toggleCompare(p.id);};
  document.getElementById('pmFullView').onclick=function(){openLightbox(phoneGalleryItems(p),currentGalleryIdx,p.name);};
  syncPhoneModalCompare();
  document.getElementById('phoneModal').classList.add('open');
  document.body.style.overflow='hidden';
  document.getElementById('pmClose').focus();
}
function phoneGalleryItems(p){var isEnG=siteLang==='en';return (p.gallery||[p.img]).map(function(src,i){return {src:src,caption:p.name+' — '+(isEnG?'Photo ':'Tasveer ')+(i+1)+' / '+(p.gallery||[p.img]).length+' • '+rhFmt(p.price)+' • '+phoneSpecs(p).map(function(s){return s[0]+': '+s[1];}).join(' • ')};});}
function setPmImage(idx){
  if(!currentPhone)return;
  var gal=currentPhone.gallery||[currentPhone.img];
  currentGalleryIdx=Math.max(0,Math.min(idx,gal.length-1));
  var isEnM=siteLang==='en';
  var img=document.getElementById('pmImg');
  img.src=gal[currentGalleryIdx]; img.alt=currentPhone.name+' — '+(isEnM?'full-view photo ':'full view tasveer ')+(currentGalleryIdx+1);
  img.onclick=function(){openLightbox(phoneGalleryItems(currentPhone),currentGalleryIdx,currentPhone.name);};
  img.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();img.onclick();}};
  document.getElementById('pmThumbs').innerHTML=gal.map(function(src,i){return '<button type="button" class="'+(i===currentGalleryIdx?'active':'')+'" data-pm-thumb="'+i+'" aria-label="'+(isEnM?('See photo '+(i+1)+' enlarged'):('Tasveer '+(i+1)+' bari karke dekhein'))+'"><img src="'+src+'" alt="'+currentPhone.name+' '+(isEnM?'photo ':'tasveer ')+(i+1)+'" loading="lazy" /></button>';}).join('')+'<span>'+(isEnM?('Photo '+(currentGalleryIdx+1)+' / '+gal.length+'<br>Tap a thumbnail'):('Tasveer '+(currentGalleryIdx+1)+' / '+gal.length+'<br>Thumbnail par click karein'))+'</span>';
  var th=document.querySelectorAll('[data-pm-thumb]');
  for(var i=0;i<th.length;i++){th[i].addEventListener('click',function(){setPmImage(parseInt(this.getAttribute('data-pm-thumb'),10));});}
}
function closePhoneDetail(){document.getElementById('phoneModal').classList.remove('open'); if(!document.getElementById('lightbox').classList.contains('open'))document.body.style.overflow='';}
document.getElementById('pmClose').addEventListener('click',closePhoneDetail);
document.getElementById('phoneModal').addEventListener('click',function(e){if(e.target===this)closePhoneDetail();});
/* ===== LIGHTBOX FULL VIEW ===== */
var lbItems=[]; var lbIdx=0; var lbTitleText='';
function openLightbox(items,idx,title){
  lbItems=items||[]; lbIdx=idx||0; lbTitleText=title||'Full View';
  if(!lbItems.length)return;
  document.getElementById('lightbox').classList.add('open');
  document.getElementById('lbClose').focus();
  document.body.style.overflow='hidden';
  showLb();
}
function showLb(){
  var it=lbItems[lbIdx]; if(!it)return;
  document.getElementById('lbImg').src=it.src;
  document.getElementById('lbImg').alt=lbTitleText+' — full view';
  document.getElementById('lbTitle').textContent=lbTitleText+' — Full View ('+(lbIdx+1)+'/'+lbItems.length+')';
  document.getElementById('lbCaption').textContent=it.caption||'';
  var hasMany=lbItems.length>1;
  document.getElementById('lbPrev').style.display=hasMany?'grid':'none';
  document.getElementById('lbNext').style.display=hasMany?'grid':'none';
}
function closeLightbox(){document.getElementById('lightbox').classList.remove('open'); if(!document.getElementById('phoneModal').classList.contains('open'))document.body.style.overflow='';}
document.getElementById('lbClose').addEventListener('click',closeLightbox);
document.getElementById('lbPrev').addEventListener('click',function(){lbIdx=(lbIdx-1+lbItems.length)%lbItems.length;showLb();});
document.getElementById('lbNext').addEventListener('click',function(){lbIdx=(lbIdx+1)%lbItems.length;showLb();});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){closeLightbox();closePhoneDetail();}
  if(document.getElementById('lightbox').classList.contains('open')){
    if(e.key==='ArrowLeft')document.getElementById('lbPrev').click();
    if(e.key==='ArrowRight')document.getElementById('lbNext').click();
  }
});

renderPhones();


(function(){
if(window.__tbsrReviewInit)return; window.__tbsrReviewInit=true;
var ENDPOINT='https://api.techbysirkashif.com/review';
/* ---- Shared aggregate ratings (tbsr-agg) ---- */
/* Count 0 => line stays hidden entirely. Only count>=1 shows stars + avg + count. */
var RATINGS_API='https://api.techbysirkashif.com';
var ratingsCache={};
var ratingsInflight={};
var aggScheduled=false;
function starsText(avg){
  var full=Math.round(avg);var s='';
  for(var i=0;i<5;i++){s+=i<full?'★':'☆';}
  return s;
}
function paintAgg(el){
  if(!el)return;
  var slug=el.getAttribute('data-rating-slug')||'';
  var d=slug?ratingsCache[slug]:null;
  if(!d||!d.count){el.hidden=true;if(el.innerHTML!=='')el.innerHTML='';return;}
  var html='<span class="tbsr-stars" aria-label="'+d.avg.toFixed(1)+' out of 5 stars">'+starsText(d.avg)+'</span><span class="tbsr-nums">'+d.avg.toFixed(1)+' ('+d.count+')</span>';
  if(el.innerHTML!==html)el.innerHTML=html;
  el.hidden=false;
}
function paintAllAgg(){
  var els=document.querySelectorAll('[data-rating-slug]');
  for(var i=0;i<els.length;i++){paintAgg(els[i]);}
}
function fetchRatings(slugs){
  if(typeof fetch!=='function')return;
  var todo=[];
  for(var i=0;i<slugs.length;i++){var s=slugs[i];if(s&&todo.indexOf(s)===-1&&!ratingsCache[s])todo.push(s);}
  if(!todo.length){paintAllAgg();return;}
  var key=todo.slice().sort().join(',');
  if(ratingsInflight[key])return;
  ratingsInflight[key]=true;
  fetch(RATINGS_API+'/ratings?slugs='+encodeURIComponent(todo.slice(0,30).join(',')),{cache:'no-store'})
  .then(function(r){return r.json();})
  .then(function(d){
    delete ratingsInflight[key];
    var map=(d&&d.ratings)||{};
    for(var s in map){ratingsCache[s]={avg:Number(map[s].avg)||0,count:map[s].count|0};}
    paintAllAgg();
  })
  .catch(function(){delete ratingsInflight[key];/* API down: lines stay hidden */});
}
function collectAggSlugs(){
  var out=[];var els=document.querySelectorAll('[data-rating-slug]');
  for(var i=0;i<els.length;i++){var s=els[i].getAttribute('data-rating-slug');if(s&&out.indexOf(s)===-1)out.push(s);}
  return out;
}
function cardSlug(card){
  try{
    if(card.classList.contains('card')){
      var id=card.getAttribute('id')||'';
      return id.indexOf('card-')===0?id.slice(5):'';
    }
    if(card.classList.contains('feat-card')){
      var m=card.querySelector('[data-feat-open]');
      var fid=m?parseInt(m.getAttribute('data-feat-open'),10):NaN;
      var meta=window.SEO_META&&window.SEO_META[fid];
      return meta?meta.slug:'';
    }
    if(card.classList.contains('related-card')){
      var href=card.getAttribute('href')||'';
      var mm=href.match(/^\/([a-z0-9-]+)\/$/);
      if(mm)return mm[1];
      var rel=card.getAttribute('data-rel');
      if(rel){var meta2=window.SEO_META&&window.SEO_META[parseInt(rel,10)];return meta2?meta2.slug:'';}
      return '';
    }
  }catch(e){return '';}
  return '';
}
function ensureCardAgg(card,slug){
  if(!card||!slug)return null;
  var el=card.querySelector('.tbsr-agg');
  if(el)return el;
  el=document.createElement('div');
  el.className='tbsr-agg tbsr-agg-card';
  el.setAttribute('data-rating-slug',slug);
  el.hidden=true;
  var anchor=card.querySelector('h3')||card.querySelector('b');
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(el,anchor.nextSibling);}
  else{card.appendChild(el);}
  return el;
}
function applyCardRatings(){
  var slugs=[];
  var cards=document.querySelectorAll('.card, .feat-card, .related-card');
  for(var i=0;i<cards.length;i++){
    var slug=cardSlug(cards[i]);
    if(!slug)continue;
    ensureCardAgg(cards[i],slug);
    slugs.push(slug);
  }
  paintAllAgg();
  fetchRatings(slugs.concat(collectAggSlugs()));
}
function currentReaderSlug(){
  var m=(location.hash||'').match(/#article\/([a-z0-9-]+)/);
  return m?m[1]:'';
}
function syncReaderAgg(){
  var slug=currentReaderSlug();
  var head=document.getElementById('readerAgg');
  if(head){
    if(slug){head.setAttribute('data-rating-slug',slug);}else{head.hidden=true;}
  }
  var rb=document.querySelector('.rv-review[data-reader="1"] .tbsr-agg');
  if(rb){
    if(slug){rb.setAttribute('data-rating-slug',slug);}else{rb.hidden=true;}
  }
  paintAllAgg();
  fetchRatings(collectAggSlugs());
}
function scheduleAgg(){
  if(aggScheduled)return;aggScheduled=true;
  setTimeout(function(){aggScheduled=false;try{applyCardRatings();syncReaderAgg();}catch(e){}},120);
}
function postRating(slug,stars){
  if(!slug||!/^[a-z0-9][a-z0-9-]*$/.test(slug))return;
  if(!stars||stars<1||stars>5)return;
  if(typeof fetch!=='function')return;
  try{
    fetch(RATINGS_API+'/rating',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:slug,stars:stars})})
    .then(function(r){return r.json();})
    .then(function(d){if(d&&d.count){ratingsCache[slug]={avg:Number(d.avg)||0,count:d.count|0};paintAllAgg();}})
    .catch(function(){});
  }catch(e){}
}
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',function(){setTimeout(function(){try{scheduleAgg();}catch(e){}},250);});
  window.addEventListener('hashchange',function(){setTimeout(function(){try{syncReaderAgg();}catch(e){}},60);});
  window.addEventListener('load',function(){setTimeout(function(){try{applyCardRatings();syncReaderAgg();}catch(e){}},400);});
  try{
    var __obs=new MutationObserver(function(){scheduleAgg();});
    __obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  }catch(e){}
  setTimeout(function(){try{applyCardRatings();syncReaderAgg();}catch(e){}},600);
}

var STR={
ur:{errStars:'Pehle star select karein (1 se 5).',errComment:'Apni raye kam se kam 3 harf mein likhein.',errSend:'Kuch ghalat ho gaya, dobara try karein.',sending:'Submit',mineTitle:'Aapka review',anon:'Gumnam',starAria:' star'},
en:{errStars:'Please pick stars first (1 to 5).',errComment:'Please write your review in at least 3 characters.',errSend:'Something went wrong, please try again.',sending:'Submit',mineTitle:'Your review',anon:'Anonymous',starAria:' star'}
};
function lang(){return document.documentElement.lang==='en'?'en':'ur';}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function applyReviewLang(){
  var L=lang();
  document.querySelectorAll('.rv-review').forEach(function(block){
    block.querySelectorAll('[data-u]').forEach(function(el){
      if(el.classList.contains('rv-submit')&&el.closest('form')&&el.closest('form').dataset.sending==='1')return;
      var v=el.getAttribute(L==='en'?'data-e':'data-u');
      if(v!==null)el.innerHTML=v;
    });
    block.querySelectorAll('[data-ph-u]').forEach(function(el){
      var v=el.getAttribute(L==='en'?'data-ph-e':'data-ph-u');
      if(v!==null)el.setAttribute('placeholder',v);
    });
  });
}
window.__applyReviewLang=applyReviewLang;
 function keyFor(page){return 'tbsr_review_'+page;}
function loadMine(page){try{return JSON.parse(localStorage.getItem(keyFor(page))||'[]');}catch(e){return[];}}
function renderMine(block){
  var page=block.getAttribute('data-review-page')||'Homepage';
  var list=loadMine(page);
  var mine=block.querySelector('.rv-mine');
  if(!mine)return;
  var box=block.querySelector('.rv-mine-list');
  if(!list.length){mine.hidden=true;box.innerHTML='';return;}
  var L=lang();
  mine.hidden=false;
  box.innerHTML='';
  list.forEach(function(r){
    var card=document.createElement('div');card.className='rv-mine-card';
    var stars='';for(var i=0;i<5;i++){stars+=i<r.stars?'★':'☆';}
    var nm=(r.name||'').trim()||STR[L].anon;
    var dt='';try{dt=new Date(r.date).toLocaleDateString();}catch(e){}
    card.innerHTML='<div class="rv-mine-stars" aria-label="'+r.stars+STR[L].starAria+'">'+stars+'</div>'
      +'<div class="rv-mine-meta"><b></b> &middot; <span></span></div>'
      +'<p class="rv-mine-comment"></p>';
    card.querySelector('.rv-mine-meta b').textContent=nm;
    card.querySelector('.rv-mine-meta span').textContent=dt;
    card.querySelector('.rv-mine-comment').textContent=r.comment;
    box.appendChild(card);
  });
}
function paintStars(form,val){
  form.querySelectorAll('.rv-star').forEach(function(b){
    b.classList.toggle('on',parseInt(b.getAttribute('data-val'),10)<=val);
  });
}
document.addEventListener('click',function(e){
  var star=e.target.closest?e.target.closest('.rv-star'):null;
  if(star){
    var form=star.closest('form');
    var v=parseInt(star.getAttribute('data-val'),10);
    form.dataset.stars=String(v);
    paintStars(form,v);
    var err=form.querySelector('.rv-error');if(err)err.hidden=true;
    return;
  }
  var langBtn=e.target.closest?e.target.closest('[data-site-lang],.lang-btn'):null;
  if(langBtn){setTimeout(function(){applyReviewLang();document.querySelectorAll('.rv-review').forEach(renderMine);},0);return;}
  var opener=e.target.closest?e.target.closest('[data-article],a[href^="#article/"],button'):null;
  if(opener){setTimeout(syncReaderPage,120);}
});
document.addEventListener('mouseover',function(e){
  var star=e.target.closest?e.target.closest('.rv-star'):null;
  if(!star)return;
  var form=star.closest('form');
  paintStars(form,parseInt(star.getAttribute('data-val'),10));
});
document.addEventListener('mouseout',function(e){
  var star=e.target.closest?e.target.closest('.rv-star'):null;
  if(!star)return;
  var form=star.closest('form');
  paintStars(form,parseInt(form.dataset.stars||'0',10));
});
document.addEventListener('submit',function(e){
  var form=e.target.closest?e.target.closest('.rv-form'):null;
  if(!form)return;
  e.preventDefault();   var hpEl=form.querySelector('[name="rv-website"]');   if(hpEl&&hpEl.value){var th=form.closest('.rv-review').querySelector('.rv-thanks');if(th)th.hidden=false;form.hidden=true;return;}
  var L=lang();
  var block=form.closest('.rv-review');
  var page=block.getAttribute('data-review-page')||'Homepage';
  var err=form.querySelector('.rv-error');
  var stars=parseInt(form.dataset.stars||'0',10);
  var nameEl=form.querySelector('[name="rv-name"]');
  var comEl=form.querySelector('[name="rv-comment"]');
  var name=nameEl? nameEl.value.trim():'';
  var comment=comEl? comEl.value.trim():'';
  if(!stars){err.textContent=STR[L].errStars;err.hidden=false;return;}
  if(comment.length<3){err.textContent=STR[L].errComment;err.hidden=false;return;}
  err.hidden=true;
  var btn=form.querySelector('.rv-submit');
  form.dataset.sending='1';btn.disabled=true;btn.textContent=STR[L].sending;
  var payload={name:name||STR[L].anon,stars:String(stars),comment:comment,page:page,website:(hpEl?hpEl.value:''),
    page_url:location.href,_subject:'New Review - Tech by Sir Kashif - '+page,
    _template:'table',_captcha:'false'};
  var ac=(typeof AbortController!=='undefined')?new AbortController():null;
  var to=setTimeout(function(){if(ac){try{ac.abort();}catch(e){}}},45000);
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:ac?ac.signal:undefined})
  .then(function(res){clearTimeout(to);return res.json().then(function(d){return{ok:res.ok,d:d};});})
  .then(function(r){
    form.dataset.sending='';btn.disabled=false;applyReviewLang();
    if(!r.ok||!r.d||!(r.d.success===true||r.d.success==='true')){throw new Error('send failed');}
    var arr=loadMine(page);
    arr.unshift({stars:stars,name:name,comment:comment,date:new Date().toISOString()});
    try{localStorage.setItem(keyFor(page),JSON.stringify(arr.slice(0,5)));}catch(e2){}
    form.hidden=true;
    block.querySelector('.rv-thanks').hidden=false;
    renderMine(block);
    postRating(page, stars);
  })
  .catch(function(){
    try{clearTimeout(to);}catch(e){}
    var L2=lang();
    form.dataset.sending='';btn.disabled=false;applyReviewLang();
    err.textContent=STR[L2].errSend;err.hidden=false;
  });
});
function syncReaderPage(){
  var rb=document.querySelector('.rv-review[data-reader="1"]');
  if(!rb)return;
  var m=location.hash.match(/#article\/([A-Za-z0-9\-_]+)/);
  if(m&&m[1]){rb.setAttribute('data-review-page',m[1]);renderMine(rb);}
}
window.addEventListener('hashchange',function(){setTimeout(syncReaderPage,50);});
applyReviewLang();
document.querySelectorAll('.rv-review').forEach(renderMine);
syncReaderPage();
})();

(function(){try{var b=document.getElementById('cookieBanner');if(!b)return;if(localStorage.getItem('tbsr-cookie')==='yes'||sessionStorage.getItem('tbsr-cookie-hide')==='1')return;function curLang(){return document.documentElement.lang==='en'?'en':'ur';}function applyLang(){var L=curLang();var t=document.getElementById('cookieBannerText');if(t)t.textContent=t.getAttribute(L==='en'?'data-e':'data-u');var l=document.querySelector('#cookieBanner a[href="/cookie-policy/"]');if(l)l.textContent=l.getAttribute(L==='en'?'data-e':'data-u');var a=document.getElementById('cookieAccept');if(a)a.textContent=a.getAttribute(L==='en'?'data-e':'data-u');}applyLang();b.style.display='block';document.body.style.paddingBottom=(b.offsetHeight+16)+'px';document.getElementById('cookieAccept').addEventListener('click',function(){try{localStorage.setItem('tbsr-cookie','yes');}catch(e){}b.style.display='none';document.body.style.paddingBottom='';});document.getElementById('cookieClose').addEventListener('click',function(){try{sessionStorage.setItem('tbsr-cookie-hide','1');}catch(e){}b.style.display='none';document.body.style.paddingBottom='';});}catch(e){}})();
