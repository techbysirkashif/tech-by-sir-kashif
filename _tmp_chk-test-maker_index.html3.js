
/* ---------- paper preview ---------- */
function fmtDate(v){if(!v)return &quot;&quot;;var d=new Date(v+&quot;T00:00:00&quot;);if(isNaN(d))return v;
 return d.toLocaleDateString(&quot;en-GB&quot;,{day:&quot;numeric&quot;,month:&quot;long&quot;,year:&quot;numeric&quot;})}
function urduStyle(){return 'font-family:'+$(&quot;stUrFont&quot;).value+';line-height:2'}
function logoHTML(size){
 if(state.logoData)return '<img class=&quot;school-logo&quot; src=&quot;'+state.logoData+'&quot; alt=&quot;School logo&quot; style=&quot;max-width:'+size+'px;max-height:'+size+'px&quot;>';
 return '<div class=&quot;p-crest&quot; style=&quot;font-size:'+Math.max(13,size*0.3)+'px&quot;>SB<small>SHAH BANO</small></div>';
}
function qBody(en,ur){
 var L=state.lang;
 if(L===&quot;ur&quot;)return '<div class=&quot;urdu ur-block&quot; style=&quot;'+urduStyle()+'&quot;>'+esc(ur||en)+'</div>';
 if(L===&quot;both&quot;){
  var out=&quot;&quot;;
  if(en)out+='<div class=&quot;en-block&quot;>'+esc(en)+'</div>';
  if(ur)out+='<div class=&quot;urdu ur-block&quot; style=&quot;'+urduStyle()+'&quot;>'+esc(ur)+'</div>';
  return out||'<div class=&quot;en-block&quot;></div>';
 }
 return '<div class=&quot;en-block&quot;>'+esc(en||ur)+'</div>';
}
function optsHTML(q){
 var L=state.lang;
 function grid(list,urdu){
  return '<div class=&quot;popts'+(urdu?&quot; urdu&quot;:&quot;&quot;)+'&quot;'+(urdu?' style=&quot;'+urduStyle()+'&quot;':&quot;&quot;)+'>'+
   list.map(function(o,i){return '<div class=&quot;popt&quot;><span class=&quot;opt-letter&quot;>('+&quot;ABCD&quot;[i]+')</span><span class=&quot;opt-text&quot;>'+esc(o)+'</span></div>'}).join(&quot;&quot;)+'</div>';
 }
 if(L===&quot;ur&quot;)return grid(q.optsUr.map(function(o,i){return o||q.opts[i]}),true);
 if(L===&quot;both&quot;){
  var out=q.opts.some(function(o){return o})?grid(q.opts,false):&quot;&quot;;
  if(q.optsUr.some(function(o){return o}))out+=grid(q.optsUr,true);
  return out;
 }
 return grid(q.opts,false);
}
function partTitle(en,ur){
 var L=state.lang;
 if(L===&quot;ur&quot;)return '<div class=&quot;part-title&quot;><div class=&quot;ur-line&quot;>'+ur+'</div></div>';
 if(L===&quot;both&quot;)return '<div class=&quot;part-title&quot;><div class=&quot;en-line&quot;>'+en+'</div><div class=&quot;ur-line&quot;>'+ur+'</div></div>';
 return '<div class=&quot;part-title&quot;><div class=&quot;en-line&quot;>'+en+'</div></div>';
}
function paperHTML(screen){
 var L=state.lang,rtl=L===&quot;ur&quot;;
 var spacing={compact:[&quot;1.38&quot;,&quot;10px&quot;],normal:[&quot;1.55&quot;,&quot;16px&quot;],relaxed:[&quot;1.8&quot;,&quot;24px&quot;]}[$(&quot;stSpacing&quot;).value];
 var margin={narrow:&quot;22px&quot;,normal:&quot;34px&quot;,wide:&quot;48px&quot;}[$(&quot;stMargins&quot;).value];
 var fs={small:&quot;13.5px&quot;,normal:&quot;15px&quot;,large:&quot;17px&quot;}[$(&quot;stFontSize&quot;).value];
 var logoSize=+$(&quot;logoSize&quot;).value,pos=$(&quot;logoPos&quot;).value;
 var titles='<div class=&quot;p-titles&quot;><div class=&quot;p-school&quot;>'+esc($(&quot;fSchool&quot;).value)+'</div></div>';
 var head='<div class=&quot;school-flex logo-'+pos+'&quot;>'+logoHTML(logoSize)+titles+'</div>';
 var wm=&quot;&quot;;
 if($(&quot;stWm&quot;).value===&quot;on&quot;){
  var op=$(&quot;stWmLight&quot;).value,sz=$(&quot;stWmSize&quot;).value;
  wm='<div class=&quot;watermark&quot; style=&quot;opacity:'+op+'&quot;>'+(state.logoData
    ?'<img src=&quot;'+state.logoData+'&quot; alt=&quot;&quot; style=&quot;width:'+sz+'px;height:'+sz+'px&quot;>'
    :'<div class=&quot;wm-text&quot; style=&quot;font-size:'+(sz/7.5)+'px&quot;>'+esc($(&quot;fSchool&quot;).value)+'</div>')+'</div>';
 }
 var student=$(&quot;fStudent&quot;).value.trim(),group=$(&quot;fGroup&quot;).value.trim();
 var meta='<div class=&quot;p-head&quot;>'+head+
  '<div class=&quot;p-meta&quot;>'+
  '<div class=&quot;p-meta-row&quot;>'+
  '<span><b>Subject:</b> '+esc($(&quot;fSubject&quot;).value)+'</span>'+
  '<span><b>Class:</b> '+esc($(&quot;fClass&quot;).value)+'</span>'+
  '<span><b>'+esc($(&quot;fType&quot;).value)+'</b></span>'+
  '<span><b>Date:</b> '+esc(fmtDate($(&quot;fDate&quot;).value))+'</span>'+
  '<span><b>Time:</b> '+esc($(&quot;fTime&quot;).value)+'</span>'+
  '<span><b>Total Marks:</b> '+fmt(totals())+'</span></div>'+
  '<div class=&quot;p-meta-row&quot;>'+
  '<span><b>Student Name:</b> '+(student?esc(student):'<span class=&quot;blank&quot;>&amp;nbsp;</span>')+'</span>'+
  '<span><b>Roll #:</b> <span class=&quot;blank blank-sm&quot;>&amp;nbsp;</span></span>'+
  '<span><b>Teacher:</b> '+esc($(&quot;fTeacher&quot;).value)+'</span>'+
  (group?'<span><b>Group:</b> '+esc(group)+'</span>':&quot;&quot;)+
  '</div></div></div>';
 var bubble=&quot;&quot;;
 if(state.bubble===&quot;on&quot;&amp;&amp;mcqs.length){
  bubble='<div class=&quot;bubble&quot;><h4>BUBBLE SHEET — OBJECTIVE ANSWER SHEET</h4>'+
   '<p>Board pattern · Fill ONE bubble completely for each question with a blue / black pen · Do not tick, cross or half-fill</p>'+
   '<div class=&quot;bub-row&quot;>'+mcqs.map(function(q){return '<span class=&quot;bub&quot;><b>'+esc(q.no)+'</b>'+[&quot;A&quot;,&quot;B&quot;,&quot;C&quot;,&quot;D&quot;].map(function(x){return &quot;<i>&quot;+x+&quot;</i>&quot;}).join(&quot;&quot;)+'</span>'}).join(&quot;&quot;)+'</div></div>';
 }
 var m=num(&quot;mcqMarks&quot;),s=num(&quot;shortMarks&quot;),a=effAttempt(),l=num(&quot;longMarks&quot;);
 var obj=&quot;&quot;;
 if(mcqs.length){
  obj=partTitle(&quot;Objective Part&quot;,&quot;معروضی حصہ&quot;)+bubble+
   '<div class=&quot;qhead&quot;><span>Q1. '+(rtl?&quot;درست جواب منتخب کریں۔&quot;:&quot;Choose the correct answer.&quot;)+'</span><span class=&quot;qmarks&quot;>('+fmt(m)+&quot;X&quot;+mcqs.length+&quot;=&quot;+fmt(m*mcqs.length)+')</span></div>'+
   mcqs.map(function(q,idx){
    var opts=optsHTML(q);
    var ai=&quot;ABCD&quot;.indexOf(q.ans);
    var ans=state.answers===&quot;show&quot;?'<div class=&quot;ans&quot;>✓ Correct answer: '+q.ans+&quot;) &quot;+esc(L===&quot;ur&quot;?(q.optsUr[ai]||q.opts[ai]):q.opts[ai])+'</div>':&quot;&quot;;
    return '<div class=&quot;pq&quot;><div class=&quot;line&quot;><span class=&quot;no&quot;>'+esc(q.no)+'</span><div class=&quot;body&quot;>'+qBody(q.en,q.ur)+opts+ans+'</div>'+(screen?'<button type=&quot;button&quot; class=&quot;q-remove&quot; data-remove data-kind=&quot;mcq&quot; data-idx=&quot;'+idx+'&quot; aria-label=&quot;Remove this MCQ&quot; title=&quot;Remove&quot;>✕</button>':&quot;&quot;)+'</div></div>';
   }).join(&quot;&quot;);
 }
 var subj=&quot;&quot;;
 if(shorts.length||longs.length){
  subj=partTitle(&quot;Subjective Part&quot;,&quot;انشائی حصہ&quot;);
  if(shorts.length)subj+='<div class=&quot;qhead&quot;><span>Q2. '+(rtl?&quot;مندرجہ ذیل سوالات کے مختصر جواب لکھیں۔&quot;:&quot;Write short answers of the following questions.&quot;)+' (Any '+fmt(a)+')</span><span>('+fmt(s)+&quot;X&quot;+fmt(a)+&quot;=&quot;+fmt(s*a)+')</span></div>'+
   shorts.map(function(q,idx){return '<div class=&quot;pq&quot;><div class=&quot;line&quot;><span class=&quot;no&quot;>'+esc(q.no)+'.</span><div class=&quot;body&quot;>'+qBody(q.en,q.ur)+'</div>'+(screen?'<button type=&quot;button&quot; class=&quot;q-remove&quot; data-remove data-kind=&quot;short&quot; data-idx=&quot;'+idx+'&quot; aria-label=&quot;Remove this short question&quot; title=&quot;Remove&quot;>✕</button>':&quot;&quot;)+'</div></div>'}).join(&quot;&quot;);
  if(longs.length)subj+='<div class=&quot;qhead&quot;><span>Q3. '+(rtl?&quot;مندرجہ ذیل سوالات کے تفصیلی جواب لکھیں۔&quot;:&quot;Write detailed answers of the following questions.&quot;)+'</span><span class=&quot;qmarks&quot;>('+fmt(l)+&quot;X&quot;+longs.length+&quot;=&quot;+fmt(l*longs.length)+')</span></div>'+
   longs.map(function(q,idx){return '<div class=&quot;pq&quot;><div class=&quot;line&quot;><span class=&quot;no&quot;>'+esc(q.no)+'</span><div class=&quot;body&quot;>'+qBody(q.en,q.ur)+'</div>'+(screen?'<button type=&quot;button&quot; class=&quot;q-remove&quot; data-remove data-kind=&quot;long&quot; data-idx=&quot;'+idx+'&quot; aria-label=&quot;Remove this long question&quot; title=&quot;Remove&quot;>✕</button>':&quot;&quot;)+'</div></div>'}).join(&quot;&quot;);
 }
 var note=L===&quot;ur&quot;?'<div class=&quot;p-note urdu&quot; style=&quot;'+urduStyle()+'&quot;>'+esc($(&quot;noteUr&quot;).value)+'</div>'
   :L===&quot;both&quot;?'<div class=&quot;p-note&quot;>'+esc($(&quot;noteEn&quot;).value)+'</div><div class=&quot;p-note urdu&quot; style=&quot;'+urduStyle()+'&quot;>'+esc($(&quot;noteUr&quot;).value)+'</div>'
   :'<div class=&quot;p-note&quot;>'+esc($(&quot;noteEn&quot;).value)+'</div>';
 return '<div class=&quot;paper b-'+$(&quot;stBorder&quot;).value+'&quot; style=&quot;--pfont:'+$(&quot;stEnFont&quot;).value+';--pfs:'+fs+';--plh:'+spacing[0]+';--pqgap:'+spacing[1]+';--pmargin:'+margin+'&quot;>'+
  wm+'<div class=&quot;inner'+(rtl?&quot; rtl&quot;:&quot;&quot;)+'&quot;>'+meta+obj+subj+note+'</div></div>';
}
var zoomMode=&quot;fit&quot;,zoomScale=1;
function wrapA4(html,kind){return '<div class=&quot;a4-fit&quot; data-kind=&quot;'+kind+'&quot;><div class=&quot;a4-scale&quot;>'+html+'</div></div>'}
function fitPapers(){
 [].forEach.call(document.querySelectorAll(&quot;.a4-fit&quot;),function(fit){
  var paper=fit.querySelector(&quot;.paper&quot;);if(!paper)return;
  var avail=fit.parentElement.clientWidth;if(!avail)return;
  var scale;
  if(fit.dataset.kind===&quot;expand&quot;&amp;&amp;zoomMode!==&quot;fit&quot;)scale=zoomScale;
  else scale=Math.min(avail/794,1.6);
  if(fit.dataset.kind===&quot;expand&quot;){zoomScale=scale;var zv=$(&quot;zoomVal&quot;);if(zv)zv.textContent=Math.round(scale*100)+&quot;%&quot;}
  fit.style.width=(794*scale)+&quot;px&quot;;
  fit.style.height=(paper.offsetHeight*scale)+&quot;px&quot;;
  fit.firstChild.style.transform=&quot;scale(&quot;+scale+&quot;)&quot;;
 });
}
window.addEventListener(&quot;resize&quot;,fitPapers);
function renderPaper(){
 var html=paperHTML(true);
 $(&quot;paperHost&quot;).innerHTML=wrapA4(html,&quot;preview&quot;);
 if($(&quot;expandModal&quot;).classList.contains(&quot;open&quot;))$(&quot;expandHost&quot;).innerHTML=wrapA4(html,&quot;expand&quot;);
 $(&quot;printArea&quot;).innerHTML=paperHTML(false);
 requestAnimationFrame(fitPapers);
}
/* ---------- paste parsing ---------- */
/* Bulk paste must split however the questions are written: numbered
   (1. 2. / Q1 Q2 / Question 1 / (1) / I. II. III. / a. b. / (a) (b) /
   Urdu digits / bullets), one question per line with no numbering,
   blank-line separated, or several numbered questions on one line.
   An English line followed by its Urdu line (or the reverse) stays
   together as one dual-language question. */
function scriptCounts(s){return{ur:(s.match(/[\u0600-\u06FF]/g)||[]).length,en:(s.match(/[A-Za-z]/g)||[]).length}}
function isUrduText(s){var c=scriptCounts(s);return c.ur>0&amp;&amp;c.ur>=c.en}
function digitVal(s){
 var out=&quot;&quot;;
 for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
  if(c>=0x6F0&amp;&amp;c<=0x6F9)out+=c-0x6F0;
  else if(c>=0x660&amp;&amp;c<=0x669)out+=c-0x660;
  else out+=s[i];}
 return parseInt(out,10)||0;
}
function romanToNum(s){
 var map={I:1,V:5,X:10,L:50,C:100},n=0,u=s.toUpperCase(),i,v,next;
 for(i=0;i<u.length;i++){v=map[u[i]];if(!v)return 0;next=map[u[i+1]]||0;n+=v<next?-v:v}
 return n>0&amp;&amp;romanLabel(n-1)===u?n:0;
}
function isHeadingLine(line){
 var t=line.trim();
 if(/^(معروضی حصہ|انشائی حصہ)/.test(t))return true;
 if(/^(objective part|subjective part)\b/i.test(t))return true;
 if(/^(?:q\.?\s*[123]\s*[\.\)\:\-]?\s*)?(?:write short answers|write detailed answers|write long answers|choose the correct answer|select the correct answer|attempt any)\b/i.test(t))return true;
 if(/^(?:short questions?|long questions?|mcqs?|multiple choice questions?)\s*[:\-]?\s*(?:\(.*\))?$/i.test(t))return true;
 return false;
}
/* A numbering marker at the start of a line, or null. For MCQs the
   option letters A-D are never a new-question marker. */
function lineMarker(line,kind){
 var t=line.trim(),m;
 if(!t||isHeadingLine(t))return null;
 m=t.match(/^[-•*▪◦·]\s+(.+)$/);
 if(m)return{rest:m[1].trim(),val:1};
 m=t.match(/^(?:question|ques|q)\.?\s*[-#]?\s*(\d{1,3}|[۰-۹٠-٩]{1,3})\s*(?:[\.\)\:\-]\s*)?(.+)$/i);
 if(m&amp;&amp;m[2].trim().length>1)return{rest:m[2].trim(),val:digitVal(m[1])};
 m=t.match(/^[\(\[]\s*(\d{1,3}|[۰-۹٠-٩]{1,3}|[A-Za-z]|[ivxIVX]{1,5})\s*[\)\]]\s*[\.\)\:\-]?\s*(.+)$/);
 if(m){
  if(kind===&quot;mcq&quot;&amp;&amp;/^[A-Da-d]$/.test(m[1]))return null;
  var v=/^[A-Za-z]$/.test(m[1])?m[1].toLowerCase().charCodeAt(0)-96
       :/[0-9۰-۹٠-٩]/.test(m[1])?digitVal(m[1]):romanToNum(m[1]);
  return{rest:m[2].trim(),val:v};
 }
 m=t.match(/^(\d{1,3}|[۰-۹٠-٩]{1,3})\s*([\.\)\:\-]|\u06D4)\s*(.+)$/);
 if(m){
  if(m[2]===&quot;.&quot;&amp;&amp;/^\d/.test(m[3]))return null; /* 1.5 is a decimal, not Q1 */
  return{rest:m[3].trim(),val:digitVal(m[1])};
 }
 m=t.match(/^([IVXivx]{1,5})\s*[\.\)]\s+(.+)$/);
 if(m&amp;&amp;romanToNum(m[1])&amp;&amp;!/^[a-z]\./i.test(m[2]))return{rest:m[2].trim(),val:romanToNum(m[1])};
 if(kind!==&quot;mcq&quot;){
  m=t.match(/^([A-Za-z])\s*[\)\.]\s+(.+)$/);
  if(m&amp;&amp;!/^[a-z]\./i.test(m[2]))return{rest:m[2].trim(),val:m[1].toLowerCase().charCodeAt(0)-96};
 }
 return null;
}
function isOptionLine(line){
 return /^\s*\(?[A-D]\s*[\)\.]\s+/.test(line)||/^\s*\((?:الف|ب|ج|د)\)/.test(line)||/^\s*ans(?:wer)?\s*[:\-]/i.test(line);
}
var QSTART=/^(?:what|why|how|when|where|who|which|define|explain|describe|discuss|state|write|calculate|find|derive|prove|draw|list|name|give|show|compare|differentiate|distinguish|mention|solve|determine|convert|identify|complete|fill|choose|select|justify|elaborate|illustrate|analyse|analyze|evaluate|construct|sketch|verify|the|a|an)\b/i;
var QSTART_STRONG=/^(?:what|why|how|when|where|who|which|define|explain|describe|discuss|state|write|calculate|find|derive|prove|draw|list|name|give|show|compare|differentiate|distinguish|mention|solve|determine|convert|identify|complete|fill|choose|select|justify|elaborate|illustrate|analyse|analyze|evaluate|construct|sketch|verify)\b/i;
/* No numbering anywhere: each line is a question, except a translation
   line, an option/answer line, or a wrapped continuation line. A blank
   line always starts the next question (translation lines excepted). */
function splitUnnumberedLines(lines,kind){
 var blocks=[],cur=null,blank=false;
 lines.forEach(function(line){
  var t=line.trim();
  if(!t){blank=true;return}
  if(isHeadingLine(t)){blank=false;return}
  if(!cur){cur=[t];blank=false;return}
  var curText=cur.join(&quot;\n&quot;),cc=scriptCounts(curText),tc=scriptCounts(t),append=false;
  if(isOptionLine(t))append=true;
  else if(tc.ur>0&amp;&amp;tc.en===0&amp;&amp;cc.en>0&amp;&amp;cc.ur===0)append=true; /* Urdu translation */
  else if(tc.en>0&amp;&amp;tc.ur===0&amp;&amp;cc.ur>0&amp;&amp;cc.en===0)append=true; /* English translation */
  else if(kind===&quot;mcq&quot;&amp;&amp;tc.ur>0&amp;&amp;tc.en===0&amp;&amp;t.split(/\s+/).length<=2)append=true; /* Urdu option word */
  else if(blank)append=false;
  else if(kind===&quot;mcq&quot;&amp;&amp;/(?:^|\s)\(?D\s*[\)\.]\s+/.test(curText))append=false; /* options done: next stem */
  else{
   var prev=cur[cur.length-1].trim();
   if(/[\?؟]$/.test(prev))append=false;
   else if(/^[a-z]/.test(t)&amp;&amp;!QSTART_STRONG.test(t))append=true; /* wrapped line */
   else if(!/[\.\!۔]$/.test(prev)&amp;&amp;!QSTART.test(t))append=true; /* wrapped line */
   else append=false;
  }
  if(append)cur.push(t);else{blocks.push(cur);cur=[t]}
  blank=false;
 });
 if(cur)blocks.push(cur);
 return blocks.map(function(b){return b.join(&quot;\n&quot;).trim()}).filter(Boolean);
}
/* Several numbered questions pasted on one line / in one paragraph:
   &quot;1. What is physics? 2. What is chemistry? 3. ...&quot; (also I. II. III.
   and (a) (b) (c)). Takes the longest in-order numbering run, so a stray
   number inside a question does not break the split. */
function splitInlineNumbered(text,kind){
 var flat=text.replace(/\s*\n\s*/g,&quot; &quot;).replace(/\s+/g,&quot; &quot;).trim(),matches=[],m;
 /* marker may follow a space OR sentence punctuation, so glued
    numbering (&quot;...photosynthesis.2. What...&quot;) still splits */
 var re=kind===&quot;mcq&quot;
  ?/(?:^|(?<=[\s.!?؟۔]))(?:(?:[Qq]uestion|[Qq]ues|[Qq])\.?\s*[-#]?\s*)?\(?(\d{1,3})(?:\)\s*[\.\)]?\s+|[\.\)]\s+)(?=[A-Z\u0600-\u06FF])/gi
  :/(?:^|(?<=[\s.!?؟۔]))(?:(?:[Qq]uestion|[Qq]ues|[Qq])\.?\s*[-#]?\s*)?\(?(\d{1,3}|[IVXivx]{1,5})(?:\)\s*[\.\)]?\s+|[\.\)]\s+)(?=[A-Z\u0600-\u06FF])/g;
 while((m=re.exec(flat))!==null){
  var val=/^\d+$/.test(m[1])?parseInt(m[1],10):romanToNum(m[1]),end=re.lastIndex;
  if(val)matches.push({val:val,start:m.index,end:end,prev:m.index>0?flat.charAt(m.index-1):&quot;&quot;,letter:false});
  re.lastIndex=m.index+1; /* a marker right after &quot;(Any 5)&quot; must not be skipped */
 }
 if(kind!==&quot;mcq&quot;){
  var re2=/(?:^|(?<=[\s.!?؟۔]))\(([a-z])\)\s+(?=[A-Z\u0600-\u06FF])/g;
  while((m=re2.exec(flat))!==null){
   var end2=re2.lastIndex;
   matches.push({val:m[1].charCodeAt(0)-96,start:m.index,end:end2,prev:m.index>0?flat.charAt(m.index-1):&quot;&quot;,letter:true});
   re2.lastIndex=m.index+1;
  }
  matches.sort(function(a,b){return a.start-b.start});
 }
 var dp=[],par=[],bestIdx=-1,i,j;
 for(i=0;i<matches.length;i++){
  dp[i]=1;par[i]=-1;
  for(j=0;j<i;j++){
   var x=matches[i],y=matches[j];
   if(x.letter!==y.letter)continue;
   if(x.val>y.val&amp;&amp;(x.val===y.val+1||/[\?\.\!؟۔]/.test(x.prev))&amp;&amp;dp[j]+1>dp[i]){dp[i]=dp[j]+1;par[i]=j}
  }
  if(bestIdx<0||dp[i]>dp[bestIdx])bestIdx=i;
 }
 if(bestIdx<0||dp[bestIdx]<2)return null;
 var best=[];
 for(var k=bestIdx;k>=0;k=par[k])best.unshift(matches[k]);
 if(best[0].start>220)return null; /* numbering buried in one long text */
 var blocks=[],pre=flat.slice(0,best[0].start).trim();
 if(pre&amp;&amp;!isHeadingLine(pre)&amp;&amp;(/[\?؟]/.test(pre)||best[0].val>1))blocks.push(pre);
 best.forEach(function(x,idx){
  var end=idx+1<best.length?best[idx+1].start:flat.length;
  var b=flat.slice(x.end,end).trim();
  if(b&amp;&amp;!isHeadingLine(b))blocks.push(b);
 });
 return blocks.length>=2?blocks:null;
}
function mergeScriptParts(parts){
 var out=[];
 parts.forEach(function(p){
  var pc=scriptCounts(p),last=out[out.length-1],lc=last?scriptCounts(last):null;
  if(last&amp;&amp;((pc.ur>0&amp;&amp;pc.en===0&amp;&amp;lc.en>0&amp;&amp;lc.ur===0)||(pc.en>0&amp;&amp;pc.ur===0&amp;&amp;lc.ur>0&amp;&amp;lc.en===0)))
   out[out.length-1]+=&quot; &quot;+p;
  else out.push(p);
 });
 return out.length>=2?out:null;
}
/* One unnumbered line holding several questions:
   &quot;What is physics? What is chemistry?&quot; or &quot;Define force. Define velocity.&quot; */
function splitInlineQuestions(text){
 var flat=text.replace(/\s*\n\s*/g,&quot; &quot;).replace(/\s+/g,&quot; &quot;).trim();
 if((flat.match(/[\?؟]/g)||[]).length>=2){
  var parts=(flat.match(/[^?؟]+[?؟]+/g)||[]).map(function(s){return s.trim()}).filter(Boolean);
  var rest=flat.slice(parts.join(&quot; &quot;).length).trim();
  if(rest&amp;&amp;parts.length){
   if(QSTART_STRONG.test(rest))parts.push(rest);
   else parts[parts.length-1]+=&quot; &quot;+rest;
  }
  return mergeScriptParts(parts);
 }
 var sents=(flat.match(/[^.!?؟۔]+[.!?؟۔]+/g)||[]).map(function(s){return s.trim()}).filter(Boolean);
 if(sents.length>=2&amp;&amp;sents.every(function(s){return QSTART_STRONG.test(s)||isUrduText(s)}))
  return mergeScriptParts(sents);
 return null;
}
function splitBlocks(text,kind){
 text=String(text||&quot;&quot;).replace(/\r/g,&quot;&quot;).trim();
 if(!text)return[];
 var lines=text.split(&quot;\n&quot;),markerCount=0;
 lines.forEach(function(l){if(lineMarker(l,kind))markerCount++});
 var inline=splitInlineNumbered(text,kind);
 if(inline&amp;&amp;(markerCount<=1?inline.length>1:inline.length>=markerCount+2))return inline;
 if(markerCount){
  var blocks=[],cur=null,preamble=[];
  lines.forEach(function(line){
   var t=line.trim();
   if(!t||isHeadingLine(t))return;
   var mk=lineMarker(line,kind);
   if(mk){
    if(cur)blocks.push(cur);
    else if(preamble.length){
     var pre=preamble.join(&quot;\n&quot;).trim();
     /* keep an unnumbered first question; drop a title/instruction line */
     if(pre&amp;&amp;(/[\?؟]/.test(pre)||mk.val>1))blocks.push([pre]);
     preamble=[];
    }
    cur=[mk.rest];
   }else if(cur)cur.push(t);
   else preamble.push(t);
  });
  if(cur)blocks.push(cur);
  else if(preamble.length)blocks.push(preamble);
  return blocks.map(function(b){return b.join(&quot;\n&quot;).trim()}).filter(Boolean);
 }
 if(lines.filter(function(l){return l.trim()}).length<=1&amp;&amp;kind!==&quot;mcq&quot;){
  var iq=splitInlineQuestions(text);
  if(iq)return iq;
 }
 return splitUnnumberedLines(lines,kind);
}
function parseBlock(block,kind){
 var ans=&quot;A&quot;,m=block.match(/ans(?:wer)?\s*[:\-]\s*\(?([A-Da-d])\)?/i);
 if(m){ans=m[1].toUpperCase();block=block.replace(m[0],&quot;&quot;)}
 var opts=[&quot;&quot;,&quot;&quot;,&quot;&quot;,&quot;&quot;],optsUr=[&quot;&quot;,&quot;&quot;,&quot;&quot;,&quot;&quot;];
 var flat=block.replace(/\s*\n\s*/g,&quot; &quot;).replace(/[ \t]+/g,&quot; &quot;).trim();
 var qtext=flat;
 /* Options are parsed for MCQs only. In a Short/Long question the
    (a) (b) parts are part of the question and must stay in its text. */
 if(kind===&quot;mcq&quot;){
  var cands=[],mm;
  var enRe=/(?:^|[\s,;\(])\(?([A-D])(?:\)\s*[\.\)]?\s*|[\.\:]\s+)/g;
  while((mm=enRe.exec(flat))!==null)
   cands.push({idx:&quot;ABCD&quot;.indexOf(mm[1]),i:mm.index,end:enRe.lastIndex,ur:false});
  var urMap={&quot;الف&quot;:0,&quot;ب&quot;:1,&quot;ج&quot;:2,&quot;د&quot;:3};
  var urRe=/(?:^|[\s,;\(])\(?(الف|ب|ج|د)\)\s*[\.\)]?\s*|(?:^|[\s,;])(الف|ب|ج|د)[\.\:]\s+/g;
  while((mm=urRe.exec(flat))!==null)
   cands.push({idx:urMap[mm[1]||mm[2]],i:mm.index,end:urRe.lastIndex,ur:true});
  /* keep only the A,B,C,D sequence (and الف،ب،ج،د) in order */
  var seq=[],expect={en:0,ur:0};
  cands.sort(function(a,b){return a.i-b.i});
  cands.forEach(function(c){
   var key=c.ur?&quot;ur&quot;:&quot;en&quot;;
   if(c.idx===expect[key]){seq.push(c);expect[key]++}
  });
  if(seq.length>=2){
   qtext=flat.slice(0,seq[0].i).trim();
   seq.forEach(function(c,k){
    var end=k+1<seq.length?seq[k+1].i:flat.length;
    var val=flat.slice(c.end,end).trim().replace(/[,;]$/,&quot;&quot;).trim();
    if(c.ur||(UR.test(val)&amp;&amp;!/[A-Za-z]{3,}/.test(val.replace(/m\/s/g,&quot;&quot;))))optsUr[c.idx]=val;
    else opts[c.idx]=val;
   });
  }
 }
 var enLines=[],urLines=[],segs=[],cur=&quot;&quot;,curCls=&quot;&quot;;
 function cls(ch){if(/[\u0600-\u06FF]/.test(ch))return &quot;ur&quot;;if(/[A-Za-z]/.test(ch))return &quot;en&quot;;return &quot;&quot;}
 for(var ci=0;ci<qtext.length;ci++){
  var ch=qtext[ci],c=cls(ch);
  if(c&amp;&amp;curCls&amp;&amp;c!==curCls){segs.push({cls:curCls,text:cur.trim()});cur=&quot;&quot;;curCls=c}
  else if(c&amp;&amp;!curCls)curCls=c;
  cur+=ch;
 }
 if(cur.trim())segs.push({cls:curCls||&quot;en&quot;,text:cur.trim()});
 segs=segs.filter(function(sg){return sg.text});
 for(var si=0;si<segs.length;si++){
  var sg=segs[si];
  /* a short Latin word inside an Urdu sentence (e.g. SI) stays with the Urdu block */
  if(sg.cls===&quot;en&quot;&amp;&amp;sg.text.replace(/[^A-Za-z]/g,&quot;&quot;).length<=4&amp;&amp;si>0&amp;&amp;si<segs.length-1&amp;&amp;segs[si-1].cls===&quot;ur&quot;&amp;&amp;segs[si+1].cls===&quot;ur&quot;){
   urLines.push(sg.text);
  }else if(sg.cls===&quot;ur&quot;)urLines.push(sg.text);
  else enLines.push(sg.text);
 }
 if(!enLines.length&amp;&amp;!urLines.length)enLines=[qtext];
 return {en:enLines.join(&quot; &quot;),ur:urLines.join(&quot; &quot;),opts:opts,optsUr:optsUr,ans:ans};
}
function addFromPaste(kind){
 var text=$(&quot;pasteBox&quot;).value.trim();
 var label=kind===&quot;mcq&quot;?&quot;MCQ&quot;:kind===&quot;short&quot;?&quot;Short&quot;:&quot;Long&quot;;
 if(!text){toast(&quot;Paste some questions in the box first.&quot;);return}
 var parsed=splitBlocks(text,kind).map(function(b){return parseBlock(b,kind)})
  .filter(function(p){return p.en||p.ur||p.opts.some(function(o){return o})||p.optsUr.some(function(o){return o})});
 if(!parsed.length){
  toast(&quot;No &quot;+label+&quot; questions could be split from this text — nothing was added. Number each question (1. 2. 3…) or put each question on a new line, then tap Split again.&quot;,7000);
  return;
 }
 parsed.forEach(function(p){
  if(kind===&quot;mcq&quot;)mcqs.push({no:String(mcqs.length+1),en:p.en,ur:p.ur,ans:p.ans,opts:p.opts,optsUr:p.optsUr});
  else if(kind===&quot;short&quot;)shorts.push({no:romanLabel(shorts.length),en:p.en,ur:p.ur});
  else longs.push({no:longLabel(longs.length),en:p.en,ur:p.ur});
 });
 $(&quot;pasteBox&quot;).value=&quot;&quot;;renderAll();
 var looksBulk=text.split(&quot;\n&quot;).filter(function(l){return l.trim()}).length>1||(text.match(/[\?؟]/g)||[]).length>1;
 if(parsed.length===1&amp;&amp;looksBulk)
  toast(&quot;Only 1 &quot;+label+&quot; question could be split from this text — added as 1. For bulk, number each question (1. 2. 3…) or put each question on a new line.&quot;,7000);
 else if(parsed.length===1)
  toast(&quot;1 &quot;+label+&quot; question added — see it in the paper preview below.&quot;);
 else
  toast(parsed.length+&quot; &quot;+label+&quot; questions added — MCQs: &quot;+mcqs.length+&quot; · Short: &quot;+shorts.length+&quot; · Long: &quot;+longs.length+&quot;. See them in the paper preview below.&quot;,6000);
 var pc=$(&quot;previewCard&quot;);if(pc)pc.scrollIntoView({behavior:&quot;smooth&quot;,block:&quot;start&quot;});
}
$(&quot;splitMcq&quot;).onclick=function(){addFromPaste(&quot;mcq&quot;)};
$(&quot;splitShort&quot;).onclick=function(){addFromPaste(&quot;short&quot;)};
$(&quot;splitLong&quot;).onclick=function(){addFromPaste(&quot;long&quot;)};
$(&quot;txtFile&quot;).addEventListener(&quot;change&quot;,function(){
 var f=this.files&amp;&amp;this.files[0];if(!f)return;
 var r=new FileReader();
 r.onload=function(){$(&quot;pasteBox&quot;).value=String(r.result||&quot;&quot;);toast(&quot;File loaded into the paste box — now tap Split &amp; add.&quot;)};
 r.onerror=function(){toast(&quot;Could not read that file. Please try a .txt file.&quot;)};
 r.readAsText(f);
});
/* ---------- logo ---------- */
function setLogo(data,mime,name){
 state.logoData=data;state.logoMime=mime||&quot;&quot;;state.logoName=name||&quot;&quot;;
 $(&quot;logoThumb&quot;).innerHTML=data?'<img src=&quot;'+data+'&quot; alt=&quot;Uploaded logo&quot;>':&quot;SB<br>SHAH BANO&quot;;
 renderPaper();
}
$(&quot;logoFile&quot;).addEventListener(&quot;change&quot;,function(){
 var f=this.files&amp;&amp;this.files[0];if(!f)return;
 if(!/^image\//.test(f.type)){toast(&quot;Please choose an image file (JPG, PNG or WebP).&quot;);return}
 var r=new FileReader();
 r.onload=function(){setLogo(String(r.result),f.type,f.name);toast(&quot;Logo added — adjust its size and position if needed.&quot;)};
 r.onerror=function(){toast(&quot;Could not read that image. Please try another file.&quot;)};
 r.readAsDataURL(f);
});
$(&quot;changeLogo&quot;).onclick=function(){$(&quot;logoFile&quot;).click()};
$(&quot;removeLogo&quot;).onclick=function(){$(&quot;logoFile&quot;).value=&quot;&quot;;setLogo(&quot;&quot;,&quot;&quot;,&quot;&quot;);toast(&quot;Logo removed — the SB crest is showing again.&quot;)};
