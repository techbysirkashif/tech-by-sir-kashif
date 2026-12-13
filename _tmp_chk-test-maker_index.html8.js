
(function(){
  "use strict";
  var frame = document.getElementById('toolFrame');
  if(!frame) return;
  var lastH = 0, timer = null, wasOpen = false;
  function measure(){
    try{
      var d = frame.contentDocument; if(!d || !d.body) return 0;
      var top = d.querySelector('.topbar');
      var topH = top ? top.offsetHeight : 0;
      var wrap = d.querySelector('.wrap');
      var ed = d.querySelector('.editor-col');
      var pv = d.querySelector('.preview-col');
      var ft = d.querySelector('body > footer, footer');
      var w = frame.clientWidth || d.documentElement.clientWidth;
      var h = 0;
      if(w > 860 && ed && pv){
        h = topH + Math.max(ed.offsetHeight, pv.scrollHeight);
      } else if(wrap){
        h = topH + wrap.offsetHeight + (ft ? ft.offsetHeight : 0);
      } else {
        h = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
      }
      return h;
    }catch(e){ return 0; }
  }
  function fit(){
    var h = measure(); if(!h) return;
    h += 10;
    if(Math.abs(h - lastH) > 2){ lastH = h; frame.style.height = h + 'px'; }
  }
  function schedule(){ if(timer) clearTimeout(timer); timer = setTimeout(fit, 60); }
  function checkOpen(d){
    try{
      var open = false;
      var b = d.body;
      if(b && (b.classList.contains('expand-open') || b.classList.contains('print-mode'))) open = true;
      var ov = d.querySelector('.expand-overlay');
      if(ov && ov.classList.contains('open')) open = true;
      var modal = d.querySelector('.modal');
      if(modal && d.defaultView.getComputedStyle(modal).display !== 'none') open = true;
      if(open && !wasOpen){ frame.scrollIntoView({behavior:'smooth', block:'start'}); }
      wasOpen = open;
    }catch(e){}
  }
  function hook(){
    try{
      var d = frame.contentDocument; if(!d) return;
      fit();
      if(d.fonts && d.fonts.ready){ d.fonts.ready.then(schedule); }
      var mo = new MutationObserver(function(){ schedule(); checkOpen(d); });
      mo.observe(d.documentElement, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['class','style']});
      d.addEventListener('input', schedule, true);
      d.addEventListener('click', function(e){
        schedule();
        try{
          var t = e.target.closest ? e.target.closest('#btn-print,#expand-print') : null;
          if(t){
            setTimeout(function(){
              try{ frame.contentWindow.focus(); frame.contentWindow.print(); }catch(e2){}
            }, 350);
          }
        }catch(e3){}
      }, true);
      frame.contentWindow.addEventListener('resize', schedule);
    }catch(e){}
  }
  frame.addEventListener('load', hook);
  window.addEventListener('resize', schedule);
  setInterval(fit, 700);
})();
