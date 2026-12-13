
(function(){
  "use strict";
  function setLang(l){
    var isEn = l === "en";
    document.documentElement.lang = isEn ? "en" : "ur-PK";
    document.querySelectorAll("[data-site-lang]").forEach(function(b){
      var on = b.getAttribute("data-site-lang") === (isEn ? "en" : "ur");
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-u]").forEach(function(el){
      var v = el.getAttribute(isEn ? "data-e" : "data-u");
      if(v !== null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-ph-u]").forEach(function(el){
      var v = el.getAttribute(isEn ? "data-ph-e" : "data-ph-u");
      if(v !== null) el.setAttribute("placeholder", v);
    });
    document.querySelectorAll("[data-al-u]").forEach(function(el){
      var v = el.getAttribute(isEn ? "data-al-e" : "data-al-u");
      if(v !== null) el.setAttribute("aria-label", v);
    });
    if(window.tbsrCookieLang) window.tbsrCookieLang();
  }
  document.querySelectorAll("[data-site-lang]").forEach(function(b){
    b.addEventListener("click", function(){ setLang(b.getAttribute("data-site-lang")); });
  });
})();
