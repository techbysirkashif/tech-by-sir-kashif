
(function(){
  &quot;use strict&quot;;

  var SAMPLE = {
    school: &quot;Shah Bano Educational System Jaranwala&quot;,
    exam: &quot;Final Term Syllabus&quot;,
    grade: &quot;Grade II&quot;,
    subjects: [
      { name: &quot;ناظرہ&quot;, text: &quot;صفہ نمبر 17 تا صفہ نمبر 41&quot; },
      { name: &quot;اسلامیات&quot;, text: &quot;**باب چہارم:** اخلاق و آداب\n1۔ اسلامی آداب زندگی   2۔ بڑوں کا ادب   3۔ جانوروں سے اچھا سلوک\n**باب پنجم:** ہدایت کے سرچشمے اور مشاہیر اسلام\n1۔ انبیا کرام علیہم السلام&quot; },
      { name: &quot;اردو&quot;, text: &quot;**سبق نمبر 16:** ساری دنیا اپنا گھر\n**سبق نمبر 15:** علامہ اقبال\n**سبق نمبر 17:** کھلیں آنکھ مچولی\n**سبق نمبر 18:** دوستی ہو تو ایسی\n**سبق نمبر 19:** صبح کی سیر\n**سبق نمبر 20:** ایک سواری بڑی پیاری\n**سبق نمبر 21:** ٹوٹ بٹوٹ کی کار&quot; },
      { name: &quot;English&quot;, text: &quot;Unit #11 Adil and the Gold Chain, Unit #12 Chocko Gets a Little Help, Unit #13 Peter Rabbit\nUnit #14 Monkey See, Monkey Do, Unit #15 The Wish (Included All Exercises)\nEssay: My Best Friend\nUse of Is, Am, Are, Apostrophe, Opposite Words&quot; },
      { name: &quot;Math&quot;, text: &quot;Unit #6 Fraction, Unit #7 Measurement, Unit #8 Time, Unit #9 Geometry&quot; },
      { name: &quot;Computer&quot;, text: &quot;Unit #7 Meet the Robots, Unit #8 Coding and Robotics, Unit #9 Real-Life Coding Tools for Kids\nUnit #10 Artificial Intelligence and Its Uses (Included All Exercises)&quot; },
      { name: &quot;Science&quot;, text: &quot;Unit #8 Electricity and Magnetism, Unit #9 Force and Motion, Unit #10 The Earth, Rocks and Minerals (Included Exercises)&quot; },
      { name: &quot;Social Studies&quot;, text: &quot;Unit #8 Manners to Be a Good Student, Unit #9 How Do We Travel?, Unit #10 Quaid-e-Azam (Included Exercises)&quot; }
    ]
  };

  var DEFAULTS = { footer:&quot;&quot;, logoSize:66, logoPos:&quot;left&quot;, titleSize:27 };
  var state = {
    school: SAMPLE.school, exam: SAMPLE.exam, grade: SAMPLE.grade,
    logo: null,
    footer: DEFAULTS.footer,
    logoSize: DEFAULTS.logoSize, logoPos: DEFAULTS.logoPos, titleSize: DEFAULTS.titleSize,
    subjects: SAMPLE.subjects.map(function(s){ return { name:s.name, text:s.text }; })
  };

  var $ = function(id){ return document.getElementById(id); };
  var URDU_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

  function esc(s){
    return String(s == null ? &quot;&quot; : s)
      .replace(/&amp;/g,&quot;&amp;amp;&quot;).replace(/</g,&quot;&amp;lt;&quot;).replace(/>/g,&quot;&amp;gt;&quot;)
      .replace(/&quot;/g,&quot;&amp;quot;&quot;);
  }
  function richLine(line){
    return esc(line).replace(/\*\*([^*]+)\*\*/g, &quot;<b>$1</b>&quot;);
  }
  function isUrdu(line){ return URDU_RE.test(line); }

  function linesHtml(text){
    var lines = String(text || &quot;&quot;).split(&quot;\n&quot;);
    if (!lines.some(function(l){ return l.trim(); })) return '<div class=&quot;line-en&quot;>&amp;nbsp;</div>';
    return lines.map(function(line){
      if (!line.trim()) return '<div class=&quot;line-blank&quot;></div>';
      return isUrdu(line)
        ? '<div class=&quot;line-urdu&quot; dir=&quot;rtl&quot;>' + richLine(line) + '</div>'
        : '<div class=&quot;line-en&quot; dir=&quot;ltr&quot;>' + richLine(line) + '</div>';
    }).join(&quot;&quot;);
  }
  function nameHtml(name){
    var n = (name || &quot;&quot;).trim();
    if (!n) return &quot;&amp;nbsp;&quot;;
    return isUrdu(n)
      ? '<span class=&quot;urdu&quot; dir=&quot;rtl&quot;>' + esc(n) + '</span>'
      : esc(n);
  }
  function examHeading(){
    var exam = state.exam.trim(), grade = state.grade.trim();
    if (exam &amp;&amp; grade) return exam + &quot; (&quot; + grade + &quot;)&quot;;
    return exam || grade || &quot;Syllabus&quot;;
  }

  /* ---------- preview ---------- */
  function renderPreview(){
    var sheet = $(&quot;sheet&quot;);
    sheet.style.setProperty(&quot;--logo-size&quot;, state.logoSize + &quot;px&quot;);
    sheet.style.setProperty(&quot;--title-size&quot;, state.titleSize + &quot;px&quot;);
    var html = &quot;&quot;;
    html += '<tr><td class=&quot;school-cell&quot; colspan=&quot;2&quot;><div class=&quot;school-flex logo-' + state.logoPos + '&quot;>';
    if (state.logo) html += '<img class=&quot;school-logo&quot; src=&quot;' + state.logo + '&quot; alt=&quot;School logo&quot;>';
    html += '<div class=&quot;school-name&quot;>' + (esc(state.school.trim()) || &quot;&amp;nbsp;&quot;) + '</div>';
    html += '</div></td></tr>';
    html += '<tr class=&quot;head-row&quot;><td>Subject</td><td class=&quot;exam-title&quot;>' + esc(examHeading()) + '</td></tr>';
    if (!state.subjects.length){
      html += '<tr><td class=&quot;empty-note&quot; colspan=&quot;2&quot;>No subjects yet — add one with &quot;Add New Subject&quot;.</td></tr>';
    } else {
      state.subjects.forEach(function(s){
        html += '<tr><td class=&quot;subject-name&quot;>' + nameHtml(s.name) + '</td><td>' + linesHtml(s.text) + '</td></tr>';
      });
    }
    $(&quot;table-body&quot;).innerHTML = html;
    var foot = $(&quot;sheet-footer&quot;);
    if (state.footer.trim()){ foot.hidden = false; foot.innerHTML = linesHtml(state.footer); }
    else { foot.hidden = true; foot.innerHTML = &quot;&quot;; }
    $(&quot;subject-count&quot;).textContent = state.subjects.length
      ? &quot;(&quot; + state.subjects.length + &quot; subjects)&quot; : &quot;&quot;;
  }

  /* ---------- editor ---------- */
  /* Next unit number for a subject: one more than the highest &quot;Unit #N&quot;
     already written in its box, or 1 when there is none yet. */
  function nextUnitFor(text){
    var max = 0, m, re = /unit\s*#\s*(\d+)/gi;
    while ((m = re.exec(String(text || &quot;&quot;))) !== null){
      var n = parseInt(m[1], 10);
      if (n > max) max = n;
    }
    return String(max + 1);
  }
  /* Bump an editable unit value for the next unit: 11 -> 12, 1.2 -> 1.3,
     11A -> 12A. A value with no number in it is left as typed. */
  function bumpUnit(value){
    var m = String(value).match(/^(.*?)(\d+)(\D*)$/);
    if (!m) return value;
    return m[1] + (parseInt(m[2], 10) + 1) + m[3];
  }

  function autoGrow(ta){
    ta.style.height = &quot;auto&quot;;
    ta.style.height = Math.max(76, ta.scrollHeight + 2) + &quot;px&quot;;
  }

  function renderEditor(focusIndex){
    var box = $(&quot;subjects&quot;);
    box.innerHTML = &quot;&quot;;
    state.subjects.forEach(function(s, i){
      var card = document.createElement(&quot;div&quot;);
      card.className = &quot;card subject-card&quot;;

      var bar = document.createElement(&quot;div&quot;);
      bar.className = &quot;subject-bar&quot;;
      bar.innerHTML =
        '<span class=&quot;subject-num&quot;>' + (i + 1) + '</span>' +
        '<span class=&quot;bar-title&quot;>' + esc(s.name.trim() || &quot;New Subject&quot;) + '</span>';
      var mkBtn = function(label, svg, cls, disabled, fn){
        var b = document.createElement(&quot;button&quot;);
        b.type = &quot;button&quot;; b.className = &quot;icon-btn&quot; + (cls ? &quot; &quot; + cls : &quot;&quot;);
        b.title = label; b.setAttribute(&quot;aria-label&quot;, label);
        b.innerHTML = svg; b.disabled = !!disabled;
        b.addEventListener(&quot;click&quot;, fn);
        return b;
      };
      var upSvg = '<svg width=&quot;18&quot; height=&quot;18&quot; viewBox=&quot;0 0 24 24&quot; fill=&quot;none&quot; stroke=&quot;currentColor&quot; stroke-width=&quot;2.2&quot; stroke-linecap=&quot;round&quot; stroke-linejoin=&quot;round&quot;><path d=&quot;m18 15-6-6-6 6&quot;/></svg>';
      var dnSvg = '<svg width=&quot;18&quot; height=&quot;18&quot; viewBox=&quot;0 0 24 24&quot; fill=&quot;none&quot; stroke=&quot;currentColor&quot; stroke-width=&quot;2.2&quot; stroke-linecap=&quot;round&quot; stroke-linejoin=&quot;round&quot;><path d=&quot;m6 9 6 6 6-6&quot;/></svg>';
      var delSvg = '<svg width=&quot;18&quot; height=&quot;18&quot; viewBox=&quot;0 0 24 24&quot; fill=&quot;none&quot; stroke=&quot;currentColor&quot; stroke-width=&quot;2&quot; stroke-linecap=&quot;round&quot; stroke-linejoin=&quot;round&quot;><path d=&quot;M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6&quot;/></svg>';
      bar.appendChild(mkBtn(&quot;Move up&quot;, upSvg, &quot;&quot;, i === 0, function(){ move(i, -1); }));
      bar.appendChild(mkBtn(&quot;Move down&quot;, dnSvg, &quot;&quot;, i === state.subjects.length - 1, function(){ move(i, 1); }));
      bar.appendChild(mkBtn(&quot;Delete subject&quot;, delSvg, &quot;danger&quot;, false, function(){ removeSubject(i); }));
      card.appendChild(bar);

      var body = document.createElement(&quot;div&quot;);
      body.className = &quot;subject-body&quot;;

      var f1 = document.createElement(&quot;div&quot;); f1.className = &quot;field&quot;;
      var l1 = document.createElement(&quot;label&quot;); l1.textContent = &quot;Subject Name&quot;;
      var nameIn = document.createElement(&quot;input&quot;);
      nameIn.type = &quot;text&quot;; nameIn.value = s.name; nameIn.autocomplete = &quot;off&quot;;
      nameIn.placeholder = &quot;e.g. English / اردو&quot;;
      if (isUrdu(s.name)) nameIn.classList.add(&quot;urdu&quot;);
      nameIn.addEventListener(&quot;input&quot;, function(){
        state.subjects[i].name = nameIn.value;
        nameIn.classList.toggle(&quot;urdu&quot;, isUrdu(nameIn.value));
        bar.querySelector(&quot;.bar-title&quot;).textContent = nameIn.value.trim() || &quot;New Subject&quot;;
        renderPreview();
      });
      f1.appendChild(l1); f1.appendChild(nameIn);

      var f2 = document.createElement(&quot;div&quot;); f2.className = &quot;field&quot;;
      var l2 = document.createElement(&quot;label&quot;); l2.textContent = &quot;Syllabus (one line per row)&quot;;
      var ta = document.createElement(&quot;textarea&quot;);
      ta.value = s.text; ta.rows = 3;
      ta.placeholder = &quot;Enter this subject's syllabus here…&quot;;
      if (isUrdu(s.text)) ta.classList.add(&quot;urdu-text&quot;);
      ta.addEventListener(&quot;input&quot;, function(){
        state.subjects[i].text = ta.value;
        ta.classList.toggle(&quot;urdu-text&quot;, isUrdu(ta.value));
        autoGrow(ta);
        renderPreview();
      });

      /* Unit Number option above the syllabus box: type the number
         (pre-filled with the next one, still editable), press Enter or
         Add Unit, and &quot;Unit #N &quot; is written at the start of a new line
         in the box with the cursor right after it, ready for the unit
         title. The number then steps up ready for the next unit. */
      if (s.nextUnit == null || s.nextUnit === &quot;&quot;) s.nextUnit = nextUnitFor(s.text);
      var unitRow = document.createElement(&quot;div&quot;); unitRow.className = &quot;unit-row&quot;;
      var unitLabel = document.createElement(&quot;label&quot;);
      unitLabel.textContent = &quot;Unit Number&quot;;
      unitLabel.htmlFor = &quot;unit-num-&quot; + i;
      var unitIn = document.createElement(&quot;input&quot;);
      unitIn.type = &quot;text&quot;; unitIn.className = &quot;unit-input&quot;;
      unitIn.id = &quot;unit-num-&quot; + i;
      unitIn.value = s.nextUnit;
      unitIn.autocomplete = &quot;off&quot;;
      unitIn.setAttribute(&quot;inputmode&quot;, &quot;numeric&quot;);
      unitIn.setAttribute(&quot;aria-label&quot;, &quot;Unit number for &quot; + (s.name.trim() || &quot;this subject&quot;));
      unitIn.addEventListener(&quot;input&quot;, function(){
        state.subjects[i].nextUnit = unitIn.value;
      });
      var addUnitBtn = document.createElement(&quot;button&quot;);
      addUnitBtn.type = &quot;button&quot;; addUnitBtn.className = &quot;add-unit-btn&quot;;
      addUnitBtn.innerHTML =
        '<svg width=&quot;15&quot; height=&quot;15&quot; viewBox=&quot;0 0 24 24&quot; fill=&quot;none&quot; stroke=&quot;currentColor&quot; stroke-width=&quot;2.6&quot; stroke-linecap=&quot;round&quot;><path d=&quot;M12 5v14M5 12h14&quot;/></svg>' +
        &quot;Add Unit&quot;;
      var unitHint = document.createElement(&quot;span&quot;);
      unitHint.className = &quot;unit-hint&quot;;
      unitHint.textContent = &quot;Press Enter — written at the start of a new line&quot;;

      function insertUnit(){
        var num = unitIn.value.trim() || nextUnitFor(ta.value);
        var prefix = &quot;Unit #&quot; + num + &quot; &quot;;
        var cur = ta.value;
        if (cur &amp;&amp; !/\n\s*$/.test(cur)) cur += &quot;\n&quot;;
        else if (cur) cur = cur.replace(/[ \t]+$/, &quot;&quot;);
        ta.value = cur + prefix;
        state.subjects[i].text = ta.value;
        ta.classList.toggle(&quot;urdu-text&quot;, isUrdu(ta.value));
        autoGrow(ta);
        renderPreview();
        /* Step the number up for the next unit (still editable). */
        unitIn.value = bumpUnit(num);
        state.subjects[i].nextUnit = unitIn.value;
        /* Cursor right after &quot;Unit #N &quot; so only the title is left to type. */
        ta.focus();
        var end = ta.value.length;
        try { ta.setSelectionRange(end, end); } catch (e) {}
        ta.scrollTop = ta.scrollHeight;
      }
      addUnitBtn.addEventListener(&quot;click&quot;, insertUnit);
      unitIn.addEventListener(&quot;keydown&quot;, function(e){
        if (e.key === &quot;Enter&quot;){ e.preventDefault(); insertUnit(); }
      });
      unitRow.appendChild(unitLabel);
      unitRow.appendChild(unitIn);
      unitRow.appendChild(addUnitBtn);
      unitRow.appendChild(unitHint);

      f2.appendChild(l2); f2.appendChild(unitRow); f2.appendChild(ta);

      body.appendChild(f1); body.appendChild(f2);
      card.appendChild(body);
      box.appendChild(card);
      autoGrow(ta);

      if (focusIndex === i){
        nameIn.focus();
        card.scrollIntoView({ behavior:&quot;smooth&quot;, block:&quot;center&quot; });
      }
    });
  }

  function move(i, dir){
    var j = i + dir;
    if (j < 0 || j >= state.subjects.length) return;
    var tmp = state.subjects[i];
    state.subjects[i] = state.subjects[j];
    state.subjects[j] = tmp;
    renderEditor(); renderPreview();
  }

  /* ---------- toast / undo ---------- */
  var undoSnapshot = null, toastTimer = null;
  function snapshot(){
    return JSON.stringify({ school:state.school, exam:state.exam, grade:state.grade, logo:state.logo, footer:state.footer, logoSize:state.logoSize, logoPos:state.logoPos, titleSize:state.titleSize, subjects:state.subjects });
  }
  function showToast(msg, snap){
    undoSnapshot = snap;
    $(&quot;toast-text&quot;).textContent = msg;
    $(&quot;toast&quot;).classList.add(&quot;show&quot;);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 7000);
  }
  function hideToast(){ $(&quot;toast&quot;).classList.remove(&quot;show&quot;); undoSnapshot = null; }
  $(&quot;toast-undo&quot;).addEventListener(&quot;click&quot;, function(){
    if (!undoSnapshot) return;
    var s = JSON.parse(undoSnapshot);
    state.school = s.school; state.exam = s.exam; state.grade = s.grade;
    state.logo = s.logo; state.subjects = s.subjects;
    state.footer = s.footer;
    state.logoSize = s.logoSize; state.logoPos = s.logoPos; state.titleSize = s.titleSize;
    syncHeaderInputs(); renderEditor(); renderPreview(); hideToast();
  });

  function removeSubject(i){
    var snap = snapshot();
    var name = state.subjects[i].name.trim() || &quot;Subject&quot;;
    state.subjects.splice(i, 1);
    renderEditor(); renderPreview();
    showToast('&quot;' + name + '&quot; deleted.', snap);
  }

  $(&quot;btn-add&quot;).addEventListener(&quot;click&quot;, function(){
    state.subjects.push({ name:&quot;&quot;, text:&quot;&quot; });
    renderEditor(state.subjects.length - 1);
    renderPreview();
  });

  $(&quot;btn-reset&quot;).addEventListener(&quot;click&quot;, function(){
    var snap = snapshot();
    state.school = SAMPLE.school; state.exam = SAMPLE.exam; state.grade = SAMPLE.grade;
    state.footer = DEFAULTS.footer;
    state.logoSize = DEFAULTS.logoSize; state.logoPos = DEFAULTS.logoPos; state.titleSize = DEFAULTS.titleSize;
    state.subjects = SAMPLE.subjects.map(function(s){ return { name:s.name, text:s.text }; });
    syncHeaderInputs(); renderEditor(); renderPreview();
    showToast(&quot;Sample syllabus restored.&quot;, snap);
  });

  /* ---------- header fields ---------- */
  function syncHeaderInputs(){
    $(&quot;school-name&quot;).value = state.school;
    $(&quot;exam-title&quot;).value = state.exam;
    $(&quot;grade&quot;).value = state.grade;
    $(&quot;footer-note&quot;).value = state.footer;
    $(&quot;logo-pos&quot;).value = state.logoPos;
    $(&quot;logo-size&quot;).value = state.logoSize;
    $(&quot;title-size&quot;).value = state.titleSize;
    $(&quot;logo-size-val&quot;).textContent = state.logoSize + &quot;px&quot;;
    $(&quot;title-size-val&quot;).textContent = state.titleSize + &quot;px&quot;;
    updateLogoUI();
  }
  $(&quot;school-name&quot;).addEventListener(&quot;input&quot;, function(e){ state.school = e.target.value; renderPreview(); });
  $(&quot;exam-title&quot;).addEventListener(&quot;input&quot;, function(e){ state.exam = e.target.value; renderPreview(); });
  $(&quot;grade&quot;).addEventListener(&quot;input&quot;, function(e){ state.grade = e.target.value; renderPreview(); });
  $(&quot;footer-note&quot;).addEventListener(&quot;input&quot;, function(e){
    state.footer = e.target.value;
    e.target.classList.toggle(&quot;urdu-text&quot;, isUrdu(e.target.value));
    renderPreview();
  });
  $(&quot;logo-pos&quot;).addEventListener(&quot;change&quot;, function(e){ state.logoPos = e.target.value; renderPreview(); });
  $(&quot;logo-size&quot;).addEventListener(&quot;input&quot;, function(e){
    state.logoSize = +e.target.value;
    $(&quot;logo-size-val&quot;).textContent = state.logoSize + &quot;px&quot;;
    renderPreview();
  });
  $(&quot;title-size&quot;).addEventListener(&quot;input&quot;, function(e){
    state.titleSize = +e.target.value;
    $(&quot;title-size-val&quot;).textContent = state.titleSize + &quot;px&quot;;
    renderPreview();
  });

  function setLogoStatus(msg, kind){
    var el = $(&quot;logo-status&quot;);
    if (!el) return;
    el.textContent = msg;
    el.className = &quot;logo-status&quot; + (kind ? &quot; &quot; + kind : &quot;&quot;);
  }
  function updateLogoUI(){
    var thumb = $(&quot;logo-thumb&quot;);
    if (state.logo){
      thumb.innerHTML = '<img src=&quot;' + state.logo + '&quot; alt=&quot;School logo&quot;>';
      $(&quot;logo-remove&quot;).hidden = false;
      $(&quot;logo-upload-text&quot;).textContent = &quot;Change Logo&quot;;
    } else {
      thumb.innerHTML = &quot;No<br>logo&quot;;
      $(&quot;logo-remove&quot;).hidden = true;
      $(&quot;logo-upload-text&quot;).textContent = &quot;Upload Logo&quot;;
    }
  }

  /* Open the picker from a real button. A <label for> pointing at a
     hidden input does not open the picker in several phone browsers and
     in-app WebViews — that was the &quot;logo upload not working&quot; bug. */
  $(&quot;logo-upload-btn&quot;).addEventListener(&quot;click&quot;, function(){
    $(&quot;logo-input&quot;).click();
  });
  $(&quot;logo-thumb&quot;).addEventListener(&quot;click&quot;, function(){
    $(&quot;logo-input&quot;).click();
  });

  function logoError(msg){
    setLogoStatus(msg, &quot;err&quot;);
    showToast(msg, null);
    $(&quot;toast-undo&quot;).style.display = &quot;none&quot;;
    setTimeout(function(){ $(&quot;toast-undo&quot;).style.display = &quot;&quot;; }, 7200);
  }

  /* Decode the chosen image and shrink it to at most 800px on its longest
     side before storing it. A full-size phone photo as a data URL is
     several MB, which makes the preview sluggish and can break the PDF
     capture; a logo never needs to be that large. Decoding first also
     catches formats the browser cannot display (e.g. HEIC) so the user
     gets a clear message instead of a broken-image icon. */
  function handleLogoFile(file){
    if (!file) return;
    var name = file.name || &quot;logo&quot;;
    var looksImage = /^image\//.test(file.type || &quot;&quot;) ||
                     /\.(png|jpe?g|webp|gif|bmp)$/i.test(name);
    if (!looksImage){
      logoError('&quot;' + name + '&quot; is not an image. Please choose a JPG, PNG or WebP logo.');
      return;
    }
    setLogoStatus(&quot;Loading logo…&quot;, &quot;&quot;);
    var reader = new FileReader();
    reader.onerror = function(){
      logoError(&quot;The logo file could not be read. Please try choosing it again.&quot;);
    };
    reader.onload = function(){
      var img = new Image();
      img.onerror = function(){
        logoError(&quot;This image could not be opened in the browser (HEIC photos do this). Please choose a JPG, PNG or WebP logo instead.&quot;);
      };
      img.onload = function(){
        try {
          var maxSide = 800;
          var scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var c = document.createElement(&quot;canvas&quot;);
          c.width = w; c.height = h;
          c.getContext(&quot;2d&quot;).drawImage(img, 0, 0, w, h);
          state.logo = c.toDataURL(&quot;image/png&quot;);
        } catch (e) {
          state.logo = reader.result;
        }
        updateLogoUI();
        renderPreview();
        setLogoStatus(&quot;Logo added — it is showing in the preview header. Use Logo Position and Logo Size below to adjust it.&quot;, &quot;ok&quot;);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  $(&quot;logo-input&quot;).addEventListener(&quot;change&quot;, function(e){
    var file = e.target.files &amp;&amp; e.target.files[0];
    /* Clear the input so choosing the same file again still fires change. */
    e.target.value = &quot;&quot;;
    handleLogoFile(file);
  });
  $(&quot;logo-remove&quot;).addEventListener(&quot;click&quot;, function(){
    state.logo = null;
    updateLogoUI(); renderPreview();
    setLogoStatus(&quot;Logo removed. Tap Upload Logo to add one again.&quot;, &quot;&quot;);
  });

  /* ---------- mobile view switch ---------- */
  function setView(v){
    document.body.setAttribute(&quot;data-view&quot;, v);
    $(&quot;view-edit&quot;).setAttribute(&quot;aria-pressed&quot;, v === &quot;edit&quot; ? &quot;true&quot; : &quot;false&quot;);
    $(&quot;view-preview&quot;).setAttribute(&quot;aria-pressed&quot;, v === &quot;preview&quot; ? &quot;true&quot; : &quot;false&quot;);
    var target = v === &quot;preview&quot;
      ? document.querySelector(&quot;.preview-col&quot;)
      : document.querySelector(&quot;.editor-col&quot;);
    if (target) target.scrollIntoView({ behavior:&quot;smooth&quot;, block:&quot;start&quot; });
    else window.scrollTo({ top:0, behavior:&quot;smooth&quot; });
  }
  $(&quot;view-edit&quot;).addEventListener(&quot;click&quot;, function(){ setView(&quot;edit&quot;); });
  $(&quot;view-preview&quot;).addEventListener(&quot;click&quot;, function(){ setView(&quot;preview&quot;); });

  /* ---------- on-demand library loading ----------
     html2canvas / jsPDF / JSZip are fetched only when a download button is
     tapped, so the editor and preview render instantly even on slow mobile
     data or if the CDN is unreachable. */
  var LIB_URLS = {
    html2canvas: &quot;https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js&quot;,
    jspdf: &quot;https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js&quot;,
    jszip: &quot;https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js&quot;
  };
  var libPromises = {};
  function loadLib(name, globalName){
    if (window[globalName]) return Promise.resolve();
    if (libPromises[name]) return libPromises[name];
    libPromises[name] = new Promise(function(resolve, reject){
      var s = document.createElement(&quot;script&quot;);
      var timer = setTimeout(function(){ cleanup(); reject(new Error(&quot;timeout&quot;)); }, 25000);
      function cleanup(){ clearTimeout(timer); }
      s.src = LIB_URLS[name];
      s.async = true;
      s.onload = function(){
        cleanup();
        if (window[globalName]) resolve();
        else { delete libPromises[name]; reject(new Error(&quot;missing&quot;)); }
      };
      s.onerror = function(){ cleanup(); delete libPromises[name]; reject(new Error(&quot;load&quot;)); };
      document.head.appendChild(s);
    });
    return libPromises[name];
  }
  function loadPdfLibs(){
    return Promise.all([loadLib(&quot;html2canvas&quot;, &quot;html2canvas&quot;), loadLib(&quot;jspdf&quot;, &quot;jspdf&quot;)]);
  }
  function loadZipLib(){ return loadLib(&quot;jszip&quot;, &quot;JSZip&quot;); }

  /* ---------- downloads ---------- */
  function fileBase(){
    var base = (examHeading() + &quot; &quot; + state.school).replace(/[^\w\- ]+/g, &quot; &quot;).trim().replace(/\s+/g, &quot;-&quot;);
    return base || &quot;Syllabus&quot;;
  }
  function saveBlob(blob, filename){
    var a = document.createElement(&quot;a&quot;);
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  $(&quot;btn-print&quot;).addEventListener(&quot;click&quot;, function(){
    document.body.classList.add(&quot;print-mode&quot;);
    document.body.setAttribute(&quot;data-view&quot;, &quot;preview&quot;);
    $(&quot;view-edit&quot;).setAttribute(&quot;aria-pressed&quot;, &quot;false&quot;);
    $(&quot;view-preview&quot;).setAttribute(&quot;aria-pressed&quot;, &quot;true&quot;);
    window.scrollTo({ top:0, behavior:&quot;smooth&quot; });
  });
  $(&quot;btn-print-back&quot;).addEventListener(&quot;click&quot;, function(){
    document.body.classList.remove(&quot;print-mode&quot;);
    setView(&quot;edit&quot;);
  });
  $(&quot;btn-print-pdf&quot;).addEventListener(&quot;click&quot;, function(){ $(&quot;btn-pdf&quot;).click(); });
  /* Print View from inside the expanded view: close the overlay first so
     the sheet returns to the preview column, then open the print view. */
  $(&quot;expand-print&quot;).addEventListener(&quot;click&quot;, function(){
    closeExpand();
    $(&quot;btn-print&quot;).click();
  });

  /* Main-toolbar and expanded-view download buttons share one handler;
     busy state and label stay in sync on both copies. */
  function setDownloadBusy(kind, busy, busyText, idleText){
    var btns = document.querySelectorAll('[data-download=&quot;' + kind + '&quot;]');
    Array.prototype.forEach.call(btns, function(b){
      b.disabled = busy;
      var s = b.querySelector(&quot;span&quot;);
      if (s) s.textContent = busy ? busyText : idleText;
    });
  }
  /* Capture the sheet for the PDF. Inside the expanded view the sheet sits
     under a fit-to-screen scale transform, which would shrink/crop the
     capture — so unscale it to its true 794px A4 width while capturing,
     then restore the zoom and scroll position exactly as they were. */
  function captureSheetCanvas(){
    var sheet = $(&quot;sheet&quot;);
    var overlayOpen = $(&quot;expand-overlay&quot;).classList.contains(&quot;open&quot;);
    var scaler = $(&quot;expand-scale&quot;), stage = $(&quot;expand-stage&quot;), scroller = $(&quot;expand-scroll&quot;);
    var prevTransform, prevStageW, prevStageH, prevTop, prevLeft;
    if (overlayOpen){
      prevTransform = scaler.style.transform;
      prevStageW = stage.style.width; prevStageH = stage.style.height;
      prevTop = scroller.scrollTop; prevLeft = scroller.scrollLeft;
      scaler.style.transform = &quot;none&quot;;
      stage.style.width = &quot;794px&quot;;
      stage.style.height = sheet.offsetHeight + &quot;px&quot;;
    }
    function restore(){
      if (!overlayOpen) return;
      scaler.style.transform = prevTransform;
      stage.style.width = prevStageW; stage.style.height = prevStageH;
      scroller.scrollTop = prevTop; scroller.scrollLeft = prevLeft;
    }
    var capture;
    try {
      capture = html2canvas(sheet, { scale: 2, backgroundColor: &quot;#ffffff&quot;, useCORS: true });
    } catch (e) {
      restore();
      return Promise.reject(e);
    }
    return capture.then(function(canvas){ restore(); return canvas; },
                        function(err){ restore(); throw err; });
  }

  var pdfBusy = false;
  function downloadPdf(){
    if (pdfBusy) return;
    pdfBusy = true;
    setDownloadBusy(&quot;pdf&quot;, true, &quot;Creating PDF…&quot;, &quot;Download PDF&quot;);
    loadPdfLibs().then(function(){
      return captureSheetCanvas();
    }).then(function(canvas){
      var jsPDF = window.jspdf.jsPDF;
      var pdf = new jsPDF({ unit:&quot;mm&quot;, format:&quot;a4&quot;, orientation:&quot;portrait&quot; });
      var pageW = 210, pageH = 297, margin = 11;
      var imgW = pageW - margin * 2;
      var imgH = canvas.height * imgW / canvas.width;
      var usableH = pageH - margin * 2;
      if (imgH <= usableH){
        pdf.addImage(canvas.toDataURL(&quot;image/png&quot;), &quot;PNG&quot;, margin, margin, imgW, imgH);
      } else {
        var pxPerMm = canvas.width / imgW;
        var slicePx = Math.floor(usableH * pxPerMm);
        var y = 0, first = true;
        while (y < canvas.height){
          var h = Math.min(slicePx, canvas.height - y);
          var part = document.createElement(&quot;canvas&quot;);
          part.width = canvas.width; part.height = h;
          part.getContext(&quot;2d&quot;).drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
          if (!first) pdf.addPage();
          pdf.addImage(part.toDataURL(&quot;image/png&quot;), &quot;PNG&quot;, margin, margin, imgW, h / pxPerMm);
          y += h; first = false;
        }
      }
      pdf.save(fileBase() + &quot;.pdf&quot;);
    }).catch(function(){
      showToast(&quot;Could not create the PDF — check your internet connection and try again, or download the Word file instead.&quot;, null);
      $(&quot;toast-undo&quot;).style.display = &quot;none&quot;;
      setTimeout(function(){ $(&quot;toast-undo&quot;).style.display = &quot;&quot;; }, 7200);
    }).then(function(){
      pdfBusy = false;
      setDownloadBusy(&quot;pdf&quot;, false, &quot;Creating PDF…&quot;, &quot;Download PDF&quot;);
    });
  }
  $(&quot;btn-pdf&quot;).addEventListener(&quot;click&quot;, downloadPdf);
  $(&quot;expand-pdf&quot;).addEventListener(&quot;click&quot;, downloadPdf);

  /* ---------- Word download: real .docx (Office Open XML) ----------
     Builds a standards-compliant .docx package (zip of XML parts) so the
     file opens properly in Microsoft Word and WPS Office. */
  function xmlEsc(s){
    return String(s == null ? &quot;&quot; : s)
      .replace(/&amp;/g,&quot;&amp;amp;&quot;).replace(/</g,&quot;&amp;lt;&quot;).replace(/>/g,&quot;&amp;gt;&quot;)
      .replace(/&quot;/g,&quot;&amp;quot;&quot;).replace(/'/g,&quot;&amp;apos;&quot;);
  }
  function runXml(text, opts){
    opts = opts || {};
    var half = Math.round((opts.sizePt || 13) * 2);
    var rPr = '<w:rFonts w:ascii=&quot;Georgia&quot; w:hAnsi=&quot;Georgia&quot; w:cs=&quot;Noto Nastaliq Urdu&quot;/>';
    if (opts.bold) rPr += '<w:b/><w:bCs/>';
    if (opts.urdu) rPr += '<w:rtl/>';
    rPr += '<w:sz w:val=&quot;' + half + '&quot;/><w:szCs w:val=&quot;' + half + '&quot;/>';
    return '<w:r><w:rPr>' + rPr + '</w:rPr><w:t xml:space=&quot;preserve&quot;>' + xmlEsc(text) + '</w:t></w:r>';
  }
  function paraXml(runs, opts){
    opts = opts || {};
    var pPr = '';
    if (opts.urdu) pPr += '<w:bidi/>';
    pPr += '<w:spacing w:after=&quot;' + (opts.after || 0) + '&quot; w:line=&quot;' + (opts.urdu ? 420 : 300) + '&quot; w:lineRule=&quot;auto&quot;/>';
    if (opts.align) pPr += '<w:jc w:val=&quot;' + opts.align + '&quot;/>';
    return '<w:p><w:pPr>' + pPr + '</w:pPr>' + runs + '</w:p>';
  }
  // One syllabus line -> paragraph, honouring **bold** and Urdu RTL.
  function richParaXml(line, sizePt, boldAll){
    if (!String(line).trim()) return paraXml(runXml(&quot; &quot;, { sizePt:sizePt }), {});
    var urdu = isUrdu(line);
    var runs = &quot;&quot;, re = /\*\*([^*]+)\*\*/g, last = 0, m;
    while ((m = re.exec(line)) !== null){
      if (m.index > last) runs += runXml(line.slice(last, m.index), { sizePt:sizePt, urdu:urdu, bold:!!boldAll });
      runs += runXml(m[1], { sizePt:sizePt, urdu:urdu, bold:true });
      last = m.index + m[0].length;
    }
    if (last < line.length) runs += runXml(line.slice(last), { sizePt:sizePt, urdu:urdu, bold:!!boldAll });
    return paraXml(runs, { urdu:urdu, align: urdu ? &quot;right&quot; : &quot;left&quot; });
  }
  function cellXml(paras, widthDxa, gridSpan){
    var tcPr = '<w:tcW w:w=&quot;' + widthDxa + '&quot; w:type=&quot;dxa&quot;/>';
    if (gridSpan) tcPr += '<w:gridSpan w:val=&quot;' + gridSpan + '&quot;/>';
    tcPr += '<w:vAlign w:val=&quot;center&quot;/>';
    return '<w:tc><w:tcPr>' + tcPr + '</w:tcPr>' + paras + '</w:tc>';
  }
  function logoDrawingXml(cx, cy){
    return '<w:r><w:drawing><wp:inline distT=&quot;0&quot; distB=&quot;0&quot; distL=&quot;0&quot; distR=&quot;0&quot;>' +
      '<wp:extent cx=&quot;' + cx + '&quot; cy=&quot;' + cy + '&quot;/>' +
      '<wp:docPr id=&quot;1&quot; name=&quot;School logo&quot;/>' +
      '<a:graphic xmlns:a=&quot;http://schemas.openxmlformats.org/drawingml/2006/main&quot;>' +
      '<a:graphicData uri=&quot;http://schemas.openxmlformats.org/drawingml/2006/picture&quot;>' +
      '<pic:pic xmlns:pic=&quot;http://schemas.openxmlformats.org/drawingml/2006/picture&quot;>' +
      '<pic:nvPicPr><pic:cNvPr id=&quot;0&quot; name=&quot;logo.png&quot;/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed=&quot;rIdLogo&quot;/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x=&quot;0&quot; y=&quot;0&quot;/><a:ext cx=&quot;' + cx + '&quot; cy=&quot;' + cy + '&quot;/></a:xfrm>' +
      '<a:prstGeom prst=&quot;rect&quot;><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  // Convert the uploaded logo to PNG bytes (Word/WPS-safe) at display size.
  function logoPng(){
    return new Promise(function(resolve, reject){
      if (!state.logo) return resolve(null);
      var img = new Image();
      img.onload = function(){
        try {
          var scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var c = document.createElement(&quot;canvas&quot;); c.width = w; c.height = h;
          c.getContext(&quot;2d&quot;).drawImage(img, 0, 0, w, h);
          var dataUrl = c.toDataURL(&quot;image/png&quot;);
          resolve({ base64: dataUrl.split(&quot;,&quot;)[1], w: w, h: h });
        } catch (e) { reject(e); }
      };
      img.onerror = function(){ reject(new Error(&quot;logo&quot;)); };
      img.src = state.logo;
    });
  }
  function documentXml(logo){
    var pageW = 10658, colA = 2451, colB = pageW - colA;
    var border = '<w:tblBorders>' +
      [&quot;top&quot;,&quot;left&quot;,&quot;bottom&quot;,&quot;right&quot;,&quot;insideH&quot;,&quot;insideV&quot;].map(function(s){
        return '<w:' + s + ' w:val=&quot;single&quot; w:sz=&quot;12&quot; w:space=&quot;0&quot; w:color=&quot;111111&quot;/>';
      }).join(&quot;&quot;) + '</w:tblBorders>';
    var rows = &quot;&quot;;

    // School header row (logo + name), spanning both columns.
    var titlePt = Math.round(state.titleSize * 0.75);
    var titleRun = runXml(state.school.trim() || &quot; &quot;, { sizePt:titlePt, bold:true, urdu:isUrdu(state.school) });
    var headerParas;
    if (logo){
      /* Same rule as the preview: logoSize is the largest side, aspect
         ratio preserved (9525 EMU = 1px at 96dpi). */
      var fit = state.logoSize / Math.max(logo.w, logo.h);
      var cx = Math.round(logo.w * fit * 9525);
      var cy = Math.round(logo.h * fit * 9525);
      var logoRun = logoDrawingXml(cx, cy);
      if (state.logoPos === &quot;top&quot;){
        headerParas = paraXml(logoRun, { align:&quot;center&quot; }) +
                      paraXml(titleRun, { align:&quot;center&quot;, urdu:isUrdu(state.school) });
      } else if (state.logoPos === &quot;below&quot;){
        headerParas = paraXml(titleRun, { align:&quot;center&quot;, urdu:isUrdu(state.school) }) +
                      paraXml(logoRun, { align:&quot;center&quot; });
      } else if (state.logoPos === &quot;right&quot;){
        headerParas = paraXml(titleRun + runXml(&quot;  &quot;, { sizePt:titlePt }) + logoRun,
                              { align:&quot;center&quot;, urdu:isUrdu(state.school) });
      } else {
        headerParas = paraXml(logoRun + runXml(&quot;  &quot;, { sizePt:titlePt }) + titleRun,
                              { align:&quot;center&quot;, urdu:isUrdu(state.school) });
      }
    } else {
      headerParas = paraXml(titleRun, { align:&quot;center&quot;, urdu:isUrdu(state.school) });
    }
    rows += '<w:tr>' + cellXml(headerParas, pageW, 2) + '</w:tr>';

    // Subject | exam title row.
    rows += '<w:tr>' +
      cellXml(paraXml(runXml(&quot;Subject&quot;, { sizePt:14, bold:true }),
                      { align:&quot;center&quot; }), colA) +
      cellXml(paraXml(runXml(examHeading(), { sizePt:14, bold:true }), { align:&quot;center&quot; }), colB) +
      '</w:tr>';

    // One row per subject.
    if (!state.subjects.length){
      rows += '<w:tr>' + cellXml(paraXml(runXml(&quot;No subjects yet.&quot;, { sizePt:13, bold:true }), { align:&quot;center&quot; }), pageW, 2) + '</w:tr>';
    }
    state.subjects.forEach(function(s){
      var name = (s.name || &quot;&quot;).trim() || &quot; &quot;;
      var namePara = paraXml(runXml(name, { sizePt: isUrdu(name) ? 15 : 13.5, bold:true, urdu:isUrdu(name) }),
                             { align:&quot;center&quot;, urdu:isUrdu(name) });
      var lines = String(s.text || &quot;&quot;).split(&quot;\n&quot;).map(function(line){
        return richParaXml(line, 13, false);
      }).join(&quot;&quot;);
      rows += '<w:tr>' + cellXml(namePara, colA) + cellXml(lines, colB) + '</w:tr>';
    });

    var table = '<w:tbl><w:tblPr><w:tblW w:w=&quot;' + pageW + '&quot; w:type=&quot;dxa&quot;/>' + border +
      '<w:tblLayout w:type=&quot;fixed&quot;/>' +
      '<w:tblCellMar><w:top w:w=&quot;70&quot; w:type=&quot;dxa&quot;/><w:left w:w=&quot;140&quot; w:type=&quot;dxa&quot;/>' +
      '<w:bottom w:w=&quot;70&quot; w:type=&quot;dxa&quot;/><w:right w:w=&quot;140&quot; w:type=&quot;dxa&quot;/></w:tblCellMar></w:tblPr>' +
      '<w:tblGrid><w:gridCol w:w=&quot;' + colA + '&quot;/><w:gridCol w:w=&quot;' + colB + '&quot;/></w:tblGrid>' +
      rows + '</w:tbl>';

    var footer = &quot;&quot;;
    if (state.footer.trim()){
      footer = String(state.footer).split(&quot;\n&quot;).map(function(line, i){
        return i === 0
          ? paraXml(runXml(line.replace(/\*\*/g, &quot;&quot;), { sizePt:11, urdu:isUrdu(line) }),
                    { urdu:isUrdu(line), align: isUrdu(line) ? &quot;right&quot; : &quot;left&quot; })
          : richParaXml(line, 11, false);
      }).join(&quot;&quot;);
      footer = paraXml(runXml(&quot; &quot;, { sizePt:6 }), {}) + footer;
    }

    return '<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>' +
      '<w:document xmlns:w=&quot;http://schemas.openxmlformats.org/wordprocessingml/2006/main&quot; ' +
      'xmlns:r=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships&quot; ' +
      'xmlns:wp=&quot;http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing&quot;>' +
      '<w:body>' + table + footer +
      '<w:sectPr><w:pgSz w:w=&quot;11906&quot; w:h=&quot;16838&quot;/>' +
      '<w:pgMar w:top=&quot;624&quot; w:right=&quot;624&quot; w:bottom=&quot;624&quot; w:left=&quot;624&quot; w:header=&quot;360&quot; w:footer=&quot;360&quot; w:gutter=&quot;0&quot;/>' +
      '</w:sectPr></w:body></w:document>';
  }
  function createDocxBlob(){
    return loadZipLib().then(function(){ return logoPng(); }).then(function(logo){
      var zip = new JSZip();
      zip.file(&quot;[Content_Types].xml&quot;,
        '<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>' +
        '<Types xmlns=&quot;http://schemas.openxmlformats.org/package/2006/content-types&quot;>' +
        '<Default Extension=&quot;rels&quot; ContentType=&quot;application/vnd.openxmlformats-package.relationships+xml&quot;/>' +
        '<Default Extension=&quot;xml&quot; ContentType=&quot;application/xml&quot;/>' +
        (logo ? '<Default Extension=&quot;png&quot; ContentType=&quot;image/png&quot;/>' : '') +
        '<Override PartName=&quot;/word/document.xml&quot; ContentType=&quot;application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml&quot;/>' +
        '<Override PartName=&quot;/word/styles.xml&quot; ContentType=&quot;application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml&quot;/>' +
        '</Types>');
      zip.file(&quot;_rels/.rels&quot;,
        '<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>' +
        '<Relationships xmlns=&quot;http://schemas.openxmlformats.org/package/2006/relationships&quot;>' +
        '<Relationship Id=&quot;rId1&quot; Type=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument&quot; Target=&quot;word/document.xml&quot;/>' +
        '</Relationships>');
      zip.file(&quot;word/styles.xml&quot;,
        '<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>' +
        '<w:styles xmlns:w=&quot;http://schemas.openxmlformats.org/wordprocessingml/2006/main&quot;>' +
        '<w:docDefaults><w:rPrDefault><w:rPr>' +
        '<w:rFonts w:ascii=&quot;Georgia&quot; w:hAnsi=&quot;Georgia&quot; w:cs=&quot;Noto Nastaliq Urdu&quot;/>' +
        '<w:sz w:val=&quot;26&quot;/><w:szCs w:val=&quot;26&quot;/>' +
        '</w:rPr></w:rPrDefault>' +
        '<w:pPrDefault><w:pPr><w:spacing w:after=&quot;0&quot; w:line=&quot;300&quot; w:lineRule=&quot;auto&quot;/></w:pPr></w:pPrDefault>' +
        '</w:docDefaults>' +
        '<w:style w:type=&quot;paragraph&quot; w:default=&quot;1&quot; w:styleId=&quot;Normal&quot;><w:name w:val=&quot;Normal&quot;/></w:style>' +
        '</w:styles>');
      var docRels =
        '<?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot; standalone=&quot;yes&quot;?>' +
        '<Relationships xmlns=&quot;http://schemas.openxmlformats.org/package/2006/relationships&quot;>' +
        '<Relationship Id=&quot;rIdStyles&quot; Type=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles&quot; Target=&quot;styles.xml&quot;/>' +
        (logo ? '<Relationship Id=&quot;rIdLogo&quot; Type=&quot;http://schemas.openxmlformats.org/officeDocument/2006/relationships/image&quot; Target=&quot;media/logo.png&quot;/>' : '') +
        '</Relationships>';
      zip.file(&quot;word/_rels/document.xml.rels&quot;, docRels);
      if (logo) zip.file(&quot;word/media/logo.png&quot;, logo.base64, { base64:true });
      zip.file(&quot;word/document.xml&quot;, documentXml(logo));
      return zip.generateAsync({
        type: &quot;blob&quot;,
        mimeType: &quot;application/vnd.openxmlformats-officedocument.wordprocessingml.document&quot;,
        compression: &quot;DEFLATE&quot;
      });
    });
  }
  window.SyllabusMakerWord = { createDocxBlob: createDocxBlob };

  function showErrorToast(msg){
    showToast(msg, null);
    $(&quot;toast-undo&quot;).style.display = &quot;none&quot;;
    setTimeout(function(){ $(&quot;toast-undo&quot;).style.display = &quot;&quot;; }, 7200);
  }

  var wordBusy = false;
  function downloadWord(){
    if (wordBusy) return;
    wordBusy = true;
    setDownloadBusy(&quot;word&quot;, true, &quot;Creating Word file…&quot;, &quot;Download Word&quot;);
    createDocxBlob().then(function(blob){
      saveBlob(blob, fileBase() + &quot;.docx&quot;);
      showErrorToast(&quot;Word file downloaded — it opens in Microsoft Word and WPS Office.&quot;);
    }).catch(function(){
      showErrorToast(&quot;Could not create the Word file — check your internet connection and try again, or download the PDF instead.&quot;);
    }).then(function(){
      wordBusy = false;
      setDownloadBusy(&quot;word&quot;, false, &quot;Creating Word file…&quot;, &quot;Download Word&quot;);
    });
  }
  $(&quot;btn-word&quot;).addEventListener(&quot;click&quot;, downloadWord);
  $(&quot;expand-word&quot;).addEventListener(&quot;click&quot;, downloadWord);

  /* ---------- expanded A4 full view ----------
     Moves the real preview sheet into a full-screen portrait overlay at its
     true desktop A4 width (794px = 210mm), scaled to fit the screen like a
     Word page on a laptop. Zoom in/out or Fit Width; Close puts it back. */
  var expandScale = 1, expandOpen = false;
  function fitScale(){
    var avail = $(&quot;expand-scroll&quot;).clientWidth - 24;
    return Math.min(1, Math.max(0.2, avail / 794));
  }
  function applyExpandScale(){
    var sheet = $(&quot;sheet&quot;), stage = $(&quot;expand-stage&quot;), scaler = $(&quot;expand-scale&quot;);
    scaler.style.transform = &quot;scale(&quot; + expandScale + &quot;)&quot;;
    stage.style.width = Math.ceil(794 * expandScale) + &quot;px&quot;;
    stage.style.height = Math.ceil(sheet.offsetHeight * expandScale) + &quot;px&quot;;
    $(&quot;zoom-level&quot;).textContent = Math.round(expandScale * 100) + &quot;%&quot;;
  }
  function openExpand(){
    if (expandOpen) return;
    expandOpen = true;
    var overlay = $(&quot;expand-overlay&quot;);
    overlay.hidden = false;
    overlay.classList.add(&quot;open&quot;);
    document.body.classList.add(&quot;expand-open&quot;);
    $(&quot;expand-scale&quot;).appendChild($(&quot;sheet&quot;));
    expandScale = fitScale();
    applyExpandScale();
    $(&quot;expand-scroll&quot;).scrollTop = 0;
    $(&quot;expand-close&quot;).focus();
  }
  function closeExpand(){
    if (!expandOpen) return;
    expandOpen = false;
    document.querySelector(&quot;.sheet-scroll&quot;).appendChild($(&quot;sheet&quot;));
    var overlay = $(&quot;expand-overlay&quot;);
    overlay.classList.remove(&quot;open&quot;);
    overlay.hidden = true;
    document.body.classList.remove(&quot;expand-open&quot;);
    $(&quot;btn-expand&quot;).focus();
  }
  $(&quot;btn-expand&quot;).addEventListener(&quot;click&quot;, openExpand);
  $(&quot;expand-close&quot;).addEventListener(&quot;click&quot;, closeExpand);
  $(&quot;zoom-in&quot;).addEventListener(&quot;click&quot;, function(){
    expandScale = Math.min(2.5, expandScale * 1.2); applyExpandScale();
  });
  $(&quot;zoom-out&quot;).addEventListener(&quot;click&quot;, function(){
    expandScale = Math.max(0.2, expandScale / 1.2); applyExpandScale();
  });
  $(&quot;zoom-fit&quot;).addEventListener(&quot;click&quot;, function(){
    expandScale = fitScale(); applyExpandScale();
    $(&quot;expand-scroll&quot;).scrollTop = 0;
  });
  document.addEventListener(&quot;keydown&quot;, function(e){
    if (expandOpen &amp;&amp; e.key === &quot;Escape&quot;) closeExpand();
  });
  window.addEventListener(&quot;resize&quot;, function(){
    if (expandOpen) applyExpandScale();
  });
  window.addEventListener(&quot;beforeprint&quot;, function(){
    if (expandOpen) closeExpand();
  });

  /* ---------- init ----------
     Each step is isolated: if one fails on an older phone browser, the
     static preview already in the HTML stays visible instead of a blank
     page, and the remaining steps still run. */
  try { syncHeaderInputs(); } catch (e) {}
  try { renderEditor(); } catch (e) {}
  try { renderPreview(); } catch (e) {}
})();
