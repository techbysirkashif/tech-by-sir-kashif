
&quot;use strict&quot;;
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?&quot;&quot;:s).replace(/&amp;/g,&quot;&amp;amp;&quot;).replace(/</g,&quot;&amp;lt;&quot;).replace(/>/g,&quot;&amp;gt;&quot;).replace(/&quot;/g,&quot;&amp;quot;&quot;)};
var UR=/[\u0600-\u06FF]/;
var state={lang:&quot;en&quot;,bubble:&quot;on&quot;,answers:&quot;show&quot;,logoData:&quot;&quot;,logoMime:&quot;&quot;,logoName:&quot;&quot;};
var mcqs=[];
var shorts=[];
var longs=[];
var ROMAN=[&quot;I&quot;,&quot;II&quot;,&quot;III&quot;,&quot;IV&quot;,&quot;V&quot;,&quot;VI&quot;,&quot;VII&quot;,&quot;VIII&quot;,&quot;IX&quot;,&quot;X&quot;,&quot;XI&quot;,&quot;XII&quot;,&quot;XIII&quot;,&quot;XIV&quot;,&quot;XV&quot;,&quot;XVI&quot;,&quot;XVII&quot;,&quot;XVIII&quot;,&quot;XIX&quot;,&quot;XX&quot;];
function toast(msg,ms){var t=$(&quot;toast&quot;);t.textContent=msg;t.style.display=&quot;block&quot;;clearTimeout(t._h);t._h=setTimeout(function(){t.style.display=&quot;none&quot;},ms||3600)}
function num(id){var v=parseFloat($(id).value);return isNaN(v)?0:v}
function fmt(n){return (Math.round(n*100)/100).toString()}
function effAttempt(){return Math.min(num(&quot;shortAttempt&quot;),shorts.length)}
function totals(){
 var m=num(&quot;mcqMarks&quot;),s=num(&quot;shortMarks&quot;),a=effAttempt(),l=num(&quot;longMarks&quot;);
 $(&quot;mcqTotal&quot;).textContent=fmt(m)+&quot;X&quot;+mcqs.length+&quot;=&quot;+fmt(m*mcqs.length);
 $(&quot;shortTotal&quot;).textContent=fmt(s)+&quot;X&quot;+fmt(a)+&quot;=&quot;+fmt(s*a);
 $(&quot;longTotal&quot;).textContent=fmt(l)+&quot;X&quot;+longs.length+&quot;=&quot;+fmt(l*longs.length);
 var g=m*mcqs.length+s*a+l*longs.length;
 $(&quot;grandTotal&quot;).textContent=&quot;Total Marks: &quot;+fmt(g);
 var qc=$(&quot;qCounts&quot;);if(qc)qc.textContent=&quot;MCQs: &quot;+mcqs.length+&quot; · Short: &quot;+shorts.length+&quot; · Long: &quot;+longs.length;
 var eh=$(&quot;emptyHint&quot;);if(eh)eh.style.display=(mcqs.length||shorts.length||longs.length)?&quot;none&quot;:&quot;block&quot;;
 return g;
}
/* ---------- render (preview only, no editor boxes) ---------- */
function renderAll(){totals();renderPaper()}
document.addEventListener(&quot;input&quot;,function(e){
 if(e.target.id&amp;&amp;/^(f|note|mcqMarks|shortMarks|shortAttempt|longMarks|logoSize)/.test(e.target.id)){syncHeader();totals();renderPaper()}
});
document.addEventListener(&quot;change&quot;,function(e){
 if(e.target.id&amp;&amp;/^(f|st|logoPos)/.test(e.target.id)){syncHeader();renderPaper()}
});
document.addEventListener(&quot;click&quot;,function(e){
 var rm=e.target.closest?e.target.closest(&quot;[data-remove]&quot;):null;
 if(rm){var list=rm.dataset.kind===&quot;mcq&quot;?mcqs:rm.dataset.kind===&quot;short&quot;?shorts:longs;
  list.splice(+rm.dataset.idx,1);renumber();renderAll();toast(&quot;Question removed from the paper.&quot;);}
});
function romanLabel(i){
 var table=[[1000,&quot;M&quot;],[900,&quot;CM&quot;],[500,&quot;D&quot;],[400,&quot;CD&quot;],[100,&quot;C&quot;],[90,&quot;XC&quot;],[50,&quot;L&quot;],[40,&quot;XL&quot;],[10,&quot;X&quot;],[9,&quot;IX&quot;],[5,&quot;V&quot;],[4,&quot;IV&quot;],[1,&quot;I&quot;]],n=i+1,out=&quot;&quot;;
 table.forEach(function(p){while(n>=p[0]){out+=p[1];n-=p[0]}});
 return out;
}
function longLabel(i){
 var s=&quot;&quot;,n=i;
 do{s=String.fromCharCode(65+(n%26))+s;n=Math.floor(n/26)-1}while(n>=0);
 return &quot;(&quot;+s+&quot;)&quot;;
}
function renumber(){
 mcqs.forEach(function(q,i){q.no=String(i+1)});
 shorts.forEach(function(q,i){q.no=romanLabel(i)});
 longs.forEach(function(q,i){q.no=longLabel(i)});
}
function seg(id,key,cb){$(id).addEventListener(&quot;click&quot;,function(e){var b=e.target.closest(&quot;button&quot;);if(!b)return;
 [].forEach.call($(id).children,function(x){x.classList.toggle(&quot;on&quot;,x===b)});state[key]=b.dataset.v;renderPaper();if(cb)cb()})}
seg(&quot;segLang&quot;,&quot;lang&quot;);
seg(&quot;segBubble&quot;,&quot;bubble&quot;,function(){syncBubbleUI();toast(state.bubble===&quot;on&quot;?&quot;Bubble sheet enabled — it will show on the paper.&quot;:&quot;Bubble sheet disabled — removed from the paper, print, PDF and Word.&quot;)});
seg(&quot;segAns&quot;,&quot;answers&quot;);
function syncBubbleUI(){
 var on=state.bubble===&quot;on&quot;,b=$(&quot;bubbleToggle2&quot;);
 if(b){b.textContent=&quot;Bubble Sheet: &quot;+(on?&quot;Enabled&quot;:&quot;Disabled&quot;);b.classList.toggle(&quot;on&quot;,on)}
 var h=$(&quot;bubbleHint&quot;);
 if(h)h.textContent=on?&quot;Enabled — the bubble sheet will show on the paper, print, PDF and Word. Disable it to remove the bubble sheet completely.&quot;
  :&quot;Disabled — no bubble sheet on the paper, print, PDF or Word. Enable it whenever you need the bubble sheet.&quot;;
}
$(&quot;bubbleToggle2&quot;).onclick=function(){
 state.bubble=state.bubble===&quot;on&quot;?&quot;off&quot;:&quot;on&quot;;
 [].forEach.call($(&quot;segBubble&quot;).children,function(x){x.classList.toggle(&quot;on&quot;,x.dataset.v===state.bubble)});
 syncBubbleUI();renderPaper();
 toast(state.bubble===&quot;on&quot;?&quot;Bubble sheet enabled — it will show on the paper.&quot;:&quot;Bubble sheet disabled — removed from the paper, print, PDF and Word.&quot;);
};
function syncHeader(){
 $(&quot;topSub&quot;).textContent=($(&quot;fSubject&quot;).value||&quot;Subject&quot;)+&quot; Tests by &quot;+($(&quot;fTeacher&quot;).value||&quot;Teacher&quot;)+&quot; · Class &quot;+($(&quot;fClass&quot;).value||&quot;&quot;)+&quot; · Punjab Textbook&quot;;
 $(&quot;logoSizeVal&quot;).textContent=&quot;(&quot;+$(&quot;logoSize&quot;).value+&quot;px)&quot;;
}
