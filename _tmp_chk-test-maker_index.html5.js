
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
  e.preventDefault();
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
  var payload={name:name||STR[L].anon,stars:String(stars),comment:comment,page:page,
    page_url:location.href,_subject:'New Review - Tech by Sir Kashif - '+page,
    _template:'table',_captcha:'false'};
  function doSend(retried){
  var ac=(typeof AbortController!=='undefined')?new AbortController():null;
  var to=setTimeout(function(){if(ac){try{ac.abort();}catch(e){}}},45000);
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:ac?ac.signal:undefined})
  .then(function(res){clearTimeout(to);return res.json().then(function(d){return{ok:res.ok,d:d};});})
  .then(function(r){
    if(!r.ok||!r.d||!(r.d.success===true||r.d.success==='true')){throw new Error('send failed');}
    form.dataset.sending='';btn.disabled=false;applyReviewLang();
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
    if(!retried){setTimeout(function(){doSend(true);},1500);return;}
    var L2=lang();
    form.dataset.sending='';btn.disabled=false;applyReviewLang();
    err.textContent=STR[L2].errSend;err.hidden=false;
  });
  }
  doSend(false);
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
