
/* ---------- expand / copy / clear ---------- */
$(&quot;expandBtn&quot;).onclick=function(){zoomMode=&quot;fit&quot;;$(&quot;expandModal&quot;).classList.add(&quot;open&quot;);renderPaper();$(&quot;expandModal&quot;).scrollTop=0};
$(&quot;zoomFit&quot;).onclick=function(){zoomMode=&quot;fit&quot;;fitPapers()};
$(&quot;zoom100&quot;).onclick=function(){zoomMode=&quot;manual&quot;;zoomScale=1;fitPapers()};
$(&quot;zoomIn&quot;).onclick=function(){zoomMode=&quot;manual&quot;;zoomScale=Math.min(2,Math.round((zoomScale+0.1)*100)/100);fitPapers()};
$(&quot;zoomOut&quot;).onclick=function(){zoomMode=&quot;manual&quot;;zoomScale=Math.max(0.3,Math.round((zoomScale-0.1)*100)/100);fitPapers()};
$(&quot;printBtn&quot;).onclick=function(){$(&quot;expandBtn&quot;).click();toast(&quot;Full paper view — Download PDF or Word from here.&quot;)};
$(&quot;closeExpand&quot;).onclick=function(){$(&quot;expandModal&quot;).classList.remove(&quot;open&quot;)};
$(&quot;expandModal&quot;).addEventListener(&quot;click&quot;,function(e){if(e.target===this)this.classList.remove(&quot;open&quot;)});
function paperText(){
 var L=state.lang,lines=[];
 lines.push($(&quot;fSchool&quot;).value);
 lines.push(&quot;Subject: &quot;+$(&quot;fSubject&quot;).value+&quot;    Class: &quot;+$(&quot;fClass&quot;).value+&quot;    &quot;+$(&quot;fType&quot;).value+&quot;    Date: &quot;+fmtDate($(&quot;fDate&quot;).value)+&quot;    Time: &quot;+$(&quot;fTime&quot;).value+&quot;    Total Marks: &quot;+fmt(totals()));
 lines.push(&quot;Student Name: &quot;+($(&quot;fStudent&quot;).value||&quot;____________________&quot;)+&quot;    Roll #: ____________    Teacher: &quot;+$(&quot;fTeacher&quot;).value+($(&quot;fGroup&quot;).value.trim()?&quot;    Group: &quot;+$(&quot;fGroup&quot;).value.trim():&quot;&quot;));
 if(mcqs.length){lines.push(&quot;&quot;,L===&quot;ur&quot;?&quot;معروضی حصہ&quot;:L===&quot;both&quot;?&quot;OBJECTIVE PART — معروضی حصہ&quot;:&quot;OBJECTIVE PART&quot;);
  if(state.bubble===&quot;on&quot;){lines.push(&quot;BUBBLE SHEET — OBJECTIVE ANSWER SHEET&quot;);
   lines.push(mcqs.map(function(q){return q.no+&quot;  (A) (B) (C) (D)&quot;}).join(&quot;    &quot;))}
  lines.push(&quot;Q1. Choose the correct answer. (&quot;+fmt(num(&quot;mcqMarks&quot;))+&quot;X&quot;+mcqs.length+&quot;=&quot;+fmt(num(&quot;mcqMarks&quot;)*mcqs.length)+&quot;)&quot;);
  mcqs.forEach(function(q){if(L!==&quot;ur&quot;)lines.push(q.no+&quot;. &quot;+q.en);if(L!==&quot;en&quot;)lines.push(q.no+&quot;. &quot;+q.ur);
   if(L!==&quot;ur&quot;)q.opts.forEach(function(o,i){lines.push(&quot;   (&quot;+&quot;ABCD&quot;[i]+&quot;) &quot;+o)});
   if(L!==&quot;en&quot;)q.optsUr.forEach(function(o,i){var t=o||q.opts[i];if(t)lines.push(&quot;   (&quot;+&quot;ABCD&quot;[i]+&quot;) &quot;+t)});
   if(state.answers===&quot;show&quot;)lines.push(&quot;   ✓ Correct answer: &quot;+q.ans+&quot;) &quot;+q.opts[&quot;ABCD&quot;.indexOf(q.ans)]);});}
 if(shorts.length||longs.length)lines.push(&quot;&quot;,L===&quot;ur&quot;?&quot;انشائی حصہ&quot;:L===&quot;both&quot;?&quot;SUBJECTIVE PART — انشائی حصہ&quot;:&quot;SUBJECTIVE PART&quot;);
 if(shorts.length){lines.push(&quot;Q2. Write short answers of the following questions. (Any &quot;+fmt(effAttempt())+&quot;) (&quot;+fmt(num(&quot;shortMarks&quot;))+&quot;X&quot;+fmt(effAttempt())+&quot;=&quot;+fmt(num(&quot;shortMarks&quot;)*effAttempt())+&quot;)&quot;);
  shorts.forEach(function(q){if(L!==&quot;ur&quot;)lines.push(q.no+&quot;. &quot;+q.en);if(L!==&quot;en&quot;)lines.push(q.no+&quot;. &quot;+q.ur)});}
 if(longs.length){lines.push(&quot;Q3. Write detailed answers of the following questions. (&quot;+fmt(num(&quot;longMarks&quot;))+&quot;X&quot;+longs.length+&quot;=&quot;+fmt(num(&quot;longMarks&quot;)*longs.length)+&quot;)&quot;);
  longs.forEach(function(q){if(L!==&quot;ur&quot;)lines.push(q.no+&quot; &quot;+q.en);if(L!==&quot;en&quot;)lines.push(q.no+&quot; &quot;+q.ur)});}
 lines.push(&quot;&quot;,L===&quot;ur&quot;?$(&quot;noteUr&quot;).value:$(&quot;noteEn&quot;).value);
 if(L===&quot;both&quot;)lines.push($(&quot;noteUr&quot;).value);
 return lines.join(&quot;\n&quot;);
}
$(&quot;copyBtn&quot;).onclick=function(){
 var text=paperText();
 function done(){toast(&quot;Paper copied as text — paste it anywhere.&quot;)}
 if(navigator.clipboard&amp;&amp;navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,function(){fallback()});
 else fallback();
 function fallback(){var ta=document.createElement(&quot;textarea&quot;);ta.value=text;document.body.appendChild(ta);ta.select();
  try{document.execCommand(&quot;copy&quot;);done()}catch(e){toast(&quot;Copy did not work in this browser.&quot;)}
  ta.remove()}
};
var clearArmed=false;
$(&quot;clearBtn&quot;).onclick=function(){
 if(!clearArmed){clearArmed=true;this.textContent=&quot;Tap again to clear everything&quot;;toast(&quot;Tap Clear once more to remove all questions.&quot;);
  var b=this;setTimeout(function(){clearArmed=false;b.textContent=&quot;Clear all questions&quot;},4000);return}
 mcqs=[];shorts=[];longs=[];clearArmed=false;this.textContent=&quot;Clear all questions&quot;;renderAll();toast(&quot;All questions cleared.&quot;);
};
function downloadBlob(blob,name){var a=document.createElement(&quot;a&quot;);a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},800)}
function fileBase(){return ($(&quot;fSubject&quot;).value||&quot;Paper&quot;).replace(/[^\w\- ]/g,&quot;&quot;).trim().replace(/\s+/g,&quot;-&quot;)+&quot;-Class-&quot;+($(&quot;fClass&quot;).value||&quot;&quot;).replace(/[^\w]/g,&quot;&quot;)+&quot;-&quot;+($(&quot;fType&quot;).value||&quot;Test&quot;).replace(/\s+/g,&quot;-&quot;)}
/* ---------- PDF (library loads only on tap) ---------- */
var pdfLoading=null;
function loadPdfLib(){
 if(window.html2pdf)return Promise.resolve();
 if(pdfLoading)return pdfLoading;
 pdfLoading=new Promise(function(res,rej){
  var s=document.createElement(&quot;script&quot;);
  s.src=&quot;https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js&quot;;
  s.onload=function(){window.html2pdf?res():rej(new Error(&quot;lib&quot;))};
  s.onerror=function(){pdfLoading=null;rej(new Error(&quot;net&quot;))};
  document.head.appendChild(s);
 });
 return pdfLoading;
}
function downloadPDF(btn){
 var old=btn.innerHTML;btn.disabled=true;btn.textContent=&quot;Preparing PDF…&quot;;
 loadPdfLib().then(function(){
  var host=document.createElement(&quot;div&quot;);
  host.style.cssText=&quot;position:fixed;left:-10000px;top:0;width:794px;background:#fff&quot;;
  host.innerHTML=paperHTML();
  var paper=host.firstChild;paper.style.width=&quot;794px&quot;;paper.style.minHeight=&quot;1123px&quot;;paper.style.boxShadow=&quot;none&quot;;
  document.body.appendChild(host);
  return window.html2pdf().set({margin:0,filename:fileBase()+&quot;.pdf&quot;,
    image:{type:&quot;jpeg&quot;,quality:0.98},
    html2canvas:{scale:2,useCORS:true,backgroundColor:&quot;#ffffff&quot;},
    jsPDF:{unit:&quot;mm&quot;,format:&quot;a4&quot;,orientation:&quot;portrait&quot;}}).from(paper).save()
   .then(function(){host.remove();toast(&quot;PDF downloaded.&quot;)});
 }).catch(function(){toast(&quot;PDF could not be made — check your internet and tap Download PDF again, or use Full Paper View.&quot;)})
 .then(function(){btn.disabled=false;btn.innerHTML=old});
}
$(&quot;topPrint&quot;).onclick=function(){$(&quot;printBtn&quot;).click()};
$(&quot;topPdf&quot;).onclick=function(){downloadPDF(this)};
$(&quot;pdfBtn&quot;).onclick=function(){downloadPDF(this)};
$(&quot;pdfBtn2&quot;).onclick=function(){downloadPDF(this)};
/* ---------- Word (.docx built in-page, no library) ---------- */
var CRC_TABLE=null;
function crc32(bytes){
 if(!CRC_TABLE){CRC_TABLE=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&amp;1?0xEDB88320^(c>>>1):c>>>1;CRC_TABLE[n]=c>>>0}}
 var crc=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)crc=CRC_TABLE[(crc^bytes[i])&amp;0xFF]^(crc>>>8);
 return (crc^0xFFFFFFFF)>>>0;
}
function zipStore(files){
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 files.forEach(function(f){
  var name=enc.encode(f.name),data=f.data,crc=crc32(data);
  var h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,0,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
  h.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(h.buffer),name,data);
  var c=new DataView(new ArrayBuffer(46));
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
  c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
  c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
  central.push(new Uint8Array(c.buffer),name);
  offset+=30+name.length+data.length;
 });
 var cdSize=central.reduce(function(a,b){return a+b.length},0);
 var end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
 end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
 return new Blob(chunks.concat(central,[new Uint8Array(end.buffer)]),
  {type:&quot;application/vnd.openxmlformats-officedocument.wordprocessingml.document&quot;});
}
function xesc(s){return esc(s)}
function wp(text,o){
 o=o||{};var sz=o.size||24,rtl=o.rtl||UR.test(text||&quot;&quot;);
 var rpr=&quot;<w:rPr>&quot;+'<w:rFonts w:ascii=&quot;Times New Roman&quot; w:hAnsi=&quot;Times New Roman&quot; w:cs=&quot;Jameel Noori Nastaleeq&quot;/>'+(o.bold?&quot;<w:b/><w:bCs/>&quot;:&quot;&quot;)+(o.italic?&quot;<w:i/>&quot;:&quot;&quot;)+
  (o.color?'<w:color w:val=&quot;'+o.color+'&quot;/>':&quot;&quot;)+
  '<w:sz w:val=&quot;'+sz+'&quot;/><w:szCs w:val=&quot;'+sz+'&quot;/>'+(rtl?&quot;<w:rtl/>&quot;:&quot;&quot;)+&quot;</w:rPr>&quot;;
 var ppr=&quot;<w:pPr>&quot;+(o.border?'<w:pBdr><w:bottom w:val=&quot;single&quot; w:sz=&quot;10&quot; w:space=&quot;4&quot;/></w:pBdr>':&quot;&quot;)+(o.align?'<w:jc w:val=&quot;'+o.align+'&quot;/>':&quot;&quot;)+(rtl?&quot;<w:bidi/>&quot;:&quot;&quot;)+
  '<w:spacing w:after=&quot;'+(o.after==null?80:o.after)+'&quot;/></w:pPr>';
 return &quot;<w:p>&quot;+ppr+&quot;<w:r>&quot;+rpr+'<w:t xml:space=&quot;preserve&quot;>'+xesc(text)+&quot;</w:t></w:r></w:p>&quot;;
}
function downloadWord(){
 try{
  var L=state.lang,body=[];
  var hasLogo=state.logoData&amp;&amp;/^image\/(png|jpeg)$/.test(state.logoMime);
  var ext=state.logoMime===&quot;image/png&quot;?&quot;png&quot;:&quot;jpg&quot;;
  var logoPara=&quot;&quot;;
  if(hasLogo){
   var px=+$(&quot;logoSize&quot;).value,emu=px*9525,pos=$(&quot;logoPos&quot;).value;
   var align=pos===&quot;left&quot;?&quot;left&quot;:pos===&quot;right&quot;?&quot;right&quot;:&quot;center&quot;;
   logoPara='<w:p><w:pPr><w:jc w:val=&quot;'+align+'&quot;/></w:pPr><w:r><w:drawing>'+
    '<wp:inline xmlns:wp=&quot;http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing&quot;>'+
    '<wp:extent cx=&quot;'+emu+'&quot; cy=&quot;'+emu+'&quot;/><wp:docPr id=&quot;1&quot; name=&quot;Logo&quot;/>'+
    '<a:graphic xmlns:a=&quot;http://schemas.openxmlformats.org/drawingml/2006/main&quot;><a:graphicData uri=&quot;http://schemas.openxmlformats.org/drawingml/2006/picture&quot;>'+
    '<pic:pic xmlns:pic=&quot;http://schemas.openxmlformats.org/drawingml/2006/picture&quot;><pic:nvPicPr><pic:cNvPr id=&quot;0&quot; name=&quot;logo.'+ext+'&quot;/><pic:cNvPicPr/></pic:nvPicPr>'+
    '<pic:blipFill><a:blip r:embed=&quot;rId1&quot; xmlns:r=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships&quot;/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
    '<pic:spPr><a:xfrm><a:off x=&quot;0&quot; y=&quot;0&quot;/><a:ext cx=&quot;'+emu+'&quot; cy=&quot;'+emu+'&quot;/></a:xfrm><a:prstGeom prst=&quot;rect&quot;/></pic:spPr></pic:pic>'+
    '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }
  if($(&quot;logoPos&quot;).value!==&quot;below&quot;&amp;&amp;logoPara)body.push(logoPara);
  body.push(wp($(&quot;fSchool&quot;).value,{bold:true,size:36,align:&quot;center&quot;,after:60}));
  if($(&quot;logoPos&quot;).value===&quot;below&quot;&amp;&amp;logoPara)body.push(logoPara);
  body.push(wp(&quot;Subject: &quot;+$(&quot;fSubject&quot;).value+&quot;      Class: &quot;+$(&quot;fClass&quot;).value+&quot;      &quot;+$(&quot;fType&quot;).value+&quot;      Date: &quot;+fmtDate($(&quot;fDate&quot;).value)+&quot;      Time: &quot;+$(&quot;fTime&quot;).value+&quot;      Total Marks: &quot;+fmt(totals()),{size:22,after:30}));
  body.push(wp(&quot;Student Name: &quot;+($(&quot;fStudent&quot;).value||&quot;____________________&quot;)+&quot;      Roll #: ____________      Teacher: &quot;+$(&quot;fTeacher&quot;).value+($(&quot;fGroup&quot;).value.trim()?&quot;      Group: &quot;+$(&quot;fGroup&quot;).value.trim():&quot;&quot;),{size:22,after:160,border:true}));
  if(mcqs.length){
   if(L!==&quot;ur&quot;)body.push(wp(&quot;OBJECTIVE PART&quot;,{bold:true,size:28,align:&quot;center&quot;,after:20}));
   if(L!==&quot;en&quot;)body.push(wp(&quot;معروضی حصہ&quot;,{bold:true,size:28,align:&quot;center&quot;,rtl:true,after:120}));
   if(state.bubble===&quot;on&quot;){
    body.push(wp(&quot;BUBBLE SHEET — OBJECTIVE ANSWER SHEET&quot;,{bold:true,size:24,align:&quot;center&quot;,after:20}));
    body.push(wp(&quot;Fill ONE bubble completely for each question with a blue / black pen.&quot;,{size:19,align:&quot;center&quot;}));
    body.push(wp(mcqs.map(function(q){return q.no+&quot;  (A) (B) (C) (D)&quot;}).join(&quot;      &quot;),{size:22,align:&quot;center&quot;,after:200}));
   }
   body.push(wp(&quot;Q1. Choose the correct answer. (&quot;+fmt(num(&quot;mcqMarks&quot;))+&quot;X&quot;+mcqs.length+&quot;=&quot;+fmt(num(&quot;mcqMarks&quot;)*mcqs.length)+&quot;)&quot;,{bold:true,size:24}));
   mcqs.forEach(function(q){
    if(L!==&quot;ur&quot;)body.push(wp(q.no+&quot;.  &quot;+q.en,{size:24,after:20}));
    if(L!==&quot;en&quot;)body.push(wp(q.no+&quot;.  &quot;+q.ur,{size:26,after:20,rtl:true}));
    if(L!==&quot;ur&quot;)q.opts.forEach(function(o,i){body.push(wp(&quot;      (&quot;+&quot;ABCD&quot;[i]+&quot;) &quot;+o,{size:23,after:10}))});
    if(L!==&quot;en&quot;)q.optsUr.forEach(function(o,i){var t=o||q.opts[i];if(t)body.push(wp(&quot;      (&quot;+&quot;ABCD&quot;[i]+&quot;) &quot;+t,{size:25,after:10,rtl:true,align:&quot;right&quot;}))});
    if(state.answers===&quot;show&quot;)body.push(wp(&quot;      ✓ Correct answer: &quot;+q.ans+&quot;) &quot;+q.opts[&quot;ABCD&quot;.indexOf(q.ans)],{bold:true,size:22,color:&quot;0B6B4F&quot;,after:140}));
   });
  }
  if(shorts.length||longs.length){
   if(L!==&quot;ur&quot;)body.push(wp(&quot;SUBJECTIVE PART&quot;,{bold:true,size:28,align:&quot;center&quot;,after:20}));
   if(L!==&quot;en&quot;)body.push(wp(&quot;انشائی حصہ&quot;,{bold:true,size:28,align:&quot;center&quot;,rtl:true,after:120}));
  }
  if(shorts.length){
   body.push(wp(&quot;Q2. Write short answers of the following questions. (Any &quot;+fmt(effAttempt())+&quot;) (&quot;+fmt(num(&quot;shortMarks&quot;))+&quot;X&quot;+fmt(effAttempt())+&quot;=&quot;+fmt(num(&quot;shortMarks&quot;)*effAttempt())+&quot;)&quot;,{bold:true,size:24}));
   shorts.forEach(function(q){if(L!==&quot;ur&quot;)body.push(wp(q.no+&quot;.  &quot;+q.en,{size:24}));
    if(L!==&quot;en&quot;)body.push(wp(q.no+&quot;.  &quot;+q.ur,{size:26,rtl:true}))});
  }
  if(longs.length){
   body.push(wp(&quot;Q3. Write detailed answers of the following questions. (&quot;+fmt(num(&quot;longMarks&quot;))+&quot;X&quot;+longs.length+&quot;=&quot;+fmt(num(&quot;longMarks&quot;)*longs.length)+&quot;)&quot;,{bold:true,size:24}));
   longs.forEach(function(q){if(L!==&quot;ur&quot;)body.push(wp(q.no+&quot;  &quot;+q.en,{size:24}));
    if(L!==&quot;en&quot;)body.push(wp(q.no+&quot;  &quot;+q.ur,{size:26,rtl:true}))});
  }
  if(L!==&quot;ur&quot;)body.push(wp($(&quot;noteEn&quot;).value,{italic:true,size:21}));
  if(L!==&quot;en&quot;)body.push(wp($(&quot;noteUr&quot;).value,{size:24,rtl:true}));
  var doc='<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>'+
   '<w:document xmlns:w=&quot;http://schemas.openxmlformats.org/wordprocessingml/2006/main&quot;><w:body>'+
   body.join(&quot;&quot;)+
   '<w:sectPr><w:pgSz w:w=&quot;11906&quot; w:h=&quot;16838&quot;/><w:pgMar w:top=&quot;720&quot; w:right=&quot;720&quot; w:bottom=&quot;720&quot; w:left=&quot;720&quot;/></w:sectPr>'+
   '</w:body></w:document>';
  var enc=new TextEncoder();
  var files=[
   {name:&quot;[Content_Types].xml&quot;,data:enc.encode('<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?><Types xmlns=&quot;http://schemas.openxmlformats.org/package/2006/content-types&quot;><Default Extension=&quot;rels&quot; ContentType=&quot;application/vnd.openxmlformats-package.relationships+xml&quot;/><Default Extension=&quot;xml&quot; ContentType=&quot;application/xml&quot;/>'+(hasLogo?'<Default Extension=&quot;'+ext+'&quot; ContentType=&quot;image/'+(ext===&quot;jpg&quot;?&quot;jpeg&quot;:&quot;png&quot;)+'&quot;/>':&quot;&quot;)+'<Override PartName=&quot;/word/document.xml&quot; ContentType=&quot;application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml&quot;/></Types>')},
   {name:&quot;_rels/.rels&quot;,data:enc.encode('<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?><Relationships xmlns=&quot;http://schemas.openxmlformats.org/package/2006/relationships&quot;><Relationship Id=&quot;rId1&quot; Type=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument&quot; Target=&quot;word/document.xml&quot;/></Relationships>')},
   {name:&quot;word/document.xml&quot;,data:enc.encode(doc)}
  ];
  if(hasLogo){
   files.push({name:&quot;word/_rels/document.xml.rels&quot;,data:enc.encode('<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?><Relationships xmlns=&quot;http://schemas.openxmlformats.org/package/2006/relationships&quot;><Relationship Id=&quot;rId1&quot; Type=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships/image&quot; Target=&quot;media/logo.'+ext+'&quot;/></Relationships>')});
   var b64=state.logoData.split(&quot;,&quot;)[1],bin=atob(b64),bytes=new Uint8Array(bin.length);
   for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
   files.push({name:&quot;word/media/logo.&quot;+ext,data:bytes});
  }
  downloadBlob(zipStore(files),fileBase()+&quot;.docx&quot;);
  toast(&quot;Word file downloaded — it opens in Word / WPS.&quot;);
 }catch(e){toast(&quot;Word file could not be made in this browser. Try Copy paper as text instead.&quot;)}
}
$(&quot;topWord&quot;).onclick=downloadWord;
$(&quot;wordBtn&quot;).onclick=downloadWord;
$(&quot;wordBtn2&quot;).onclick=downloadWord;
/* ---------- init ---------- */
(function(){
 var d=new Date(),iso=d.getFullYear()+&quot;-&quot;+String(d.getMonth()+1).padStart(2,&quot;0&quot;)+&quot;-&quot;+String(d.getDate()).padStart(2,&quot;0&quot;);
 $(&quot;fDate&quot;).value=iso;
 syncHeader();syncBubbleUI();renderAll();
})();
