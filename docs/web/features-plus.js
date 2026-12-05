/* features-plus.js — إضافات: تلاوة وتكرار، تلوين التجويد، حفظ بمراجعة متباعدة،
   رياض الصالحين وأذكاري، تذكير الكهف، عدم الإزعاج وقت الصلاة.
   يُحمَّل بعد index.html ولا يغيّر منطقه الأساسي. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ar = function (n) { return Number(n).toLocaleString('ar-EG'); };
  var ld = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var sv = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var K = { tj: 'plus_tajweed_v1', audio: 'plus_audio_v1', srs: 'plus_srs_v1', custom: 'plus_custom_adhkar_v1',
            kahf: 'plus_kahf_v1', dnd: 'plus_dnd_v1', qiraat: 'plus_qiraat_sel_v1' };

  /* ---------- أنماط ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.tj-gh{color:#d98a0b}.tj-idg{color:#2f9e5e}.tj-idn{color:#8ea0b5}.tj-ikh{color:#9d5cd6}.tj-iqlab{color:#0e93ab}',
    '.tj-qal{color:#d6403f}.tj-ml{color:#2a4fc4}.tj-mt{color:#3a6ee0}.tj-mf{color:#139fd8}.tj-md{color:#5fb9ee}.tj-silent{color:#a0a4aa}',
    'body.dark .tj-ml{color:#6b8cff}body.dark .tj-mt{color:#7aa2ff}',
    '.pl-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.pl-row>*{flex:1;min-width:0}',
    '.pl-sel{width:100%;box-sizing:border-box;min-height:42px;border-radius:12px;border:1px solid var(--card-border);background:var(--card-bg);color:inherit;font:inherit;font-size:15px;padding:6px 8px}',
    '.pl-card{border:1px solid var(--card-border);border-radius:14px;padding:10px 12px;background:rgba(128,128,128,.06)}',
    '.pl-ayah{font-family:"Aref Ruqaa","Amiri",serif;font-size:24px;line-height:2.1;text-align:center}',
    '.pl-mini{min-height:38px!important;font-size:14px!important;flex:0 0 auto!important;padding:0 12px!important}',
    '.pl-bar{height:8px;border-radius:5px;background:rgba(128,128,128,.25);overflow:hidden}.pl-bar>i{display:block;height:100%;width:0;background:var(--primary)}',
    '.pl-legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13px}.pl-legend b{font-weight:800}',
    '.pl-list{display:grid;gap:8px}.pl-h{border:1px solid var(--card-border);border-radius:14px;padding:10px 12px}',
    '.pl-h p{margin:0 0 6px;line-height:2;font-size:17px}.pl-h small{color:var(--text-muted)}',
    '#tjBtn.on{background:var(--primary);color:#fff}',
    '#listContainer>*{content-visibility:auto;contain-intrinsic-size:auto 92px}',
    '#autoScrollRow{flex-wrap:wrap!important;gap:6px!important;margin:4px 0!important}',
    '#autoScrollRow #autoScrollBtn{flex:1 1 55%!important}#autoScrollRow #autoScrollSpeed{flex:1 1 35%!important;min-width:0}',
    '#autoScrollRow #tjBtn{flex:1 1 100%!important;font-weight:700!important;border-radius:12px;min-height:36px}',
    '#tjLegend.pl-legend{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:2px 2px 6px;margin:0 0 4px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '#tjLegend.pl-legend::-webkit-scrollbar{display:none}#tjLegend[hidden]{display:none}',
    '#tjLegend .tjc{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;font-size:11.5px;line-height:1;padding:5px 9px;border-radius:999px;background:rgba(128,128,128,.10);border:1px solid rgba(128,128,128,.18);white-space:nowrap}',
    '#tjLegend .tjd{width:8px;height:8px;border-radius:50%;background:currentColor;display:inline-block}',
    '#tjLegend .tjn{flex:0 0 auto;font-size:11px;color:var(--text-muted);padding:5px 4px;white-space:nowrap}',
    '.quran-tools-extra .q-btn,.quran-toolbar .q-btn{border-radius:10px}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- الوصول لنص المصحف ---------- */
  var quranP = null;
  function getQuran() {
    if (quranP) return quranP;
    quranP = new Promise(function (res, rej) {
      try { if (typeof quranSurahsData !== 'undefined' && quranSurahsData.length === 114) return res(quranSurahsData); } catch (e) {}
      fetch('data/quran.json').then(function (r) { return r.json(); }).then(function (j) { res(j.data.surahs); }).catch(rej);
    });
    return quranP;
  }
  function surahName(s) { try { if (typeof getSurahDisplayName === 'function') return getSurahDisplayName(s); } catch (e) {} return String(s.name || s.number).replace(/^سورة\s*/, ''); }
  function cleanAyah(s, i) {   // إزالة علامة BOM والبسملة المدمجة في أول آية
    var t = String(s.ayahs[i].text || '').replace(/^\uFEFF/, '');
    if (s.number !== 1 && s.number !== 9 && i === 0) { var w = t.split(' '); if (w.length > 4 && w[0].replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') === 'بسم') t = w.slice(4).join(' ').trim(); }
    return t;
  }
  var tjOn = !!ld(K.tj, false);
  function ayahHtml(text) { return tjOn && window.AzkarTajweed ? window.AzkarTajweed.render(text) : esc(text); }

  /* ================= تلوين التجويد في المصحف ================= */
  function applyTajweed(span) {
    if (span.dataset.tj === '1' || !window.AzkarTajweed) return;
    var node = span.firstChild;
    if (!node || node.nodeType !== 3) return;
    var raw = node.nodeValue, w = document.createElement('span');
    w.className = 'tj-wrap'; w.dataset.raw = raw; w.innerHTML = window.AzkarTajweed.render(raw);
    span.replaceChild(w, node); span.dataset.tj = '1';
  }
  function removeTajweed(span) {
    var w = span.querySelector(':scope > .tj-wrap');
    if (w) span.replaceChild(document.createTextNode(w.dataset.raw), w);
    delete span.dataset.tj;
  }
  var tjQueue = [], tjBusy = false;
  function pump() {   // دفعة واحدة كل ربع ثانية: إعادة تخطيط واحدة بدل إعادة تخطيط كل إطار
    if (tjBusy) return; tjBusy = true;
    setTimeout(function () {
      var n = 0;
      while (tjQueue.length && n < 80) { var s = tjQueue.shift(); n++; if (tjOn && s.isConnected) applyTajweed(s); }
      tjBusy = false;
      if (tjQueue.length) pump();
    }, 250);
  }
  function queueSpans(root) {
    if (!tjOn || !root) return;
    var list = (root.matches && root.matches('.ayah-span')) ? [root] : (root.querySelectorAll ? root.querySelectorAll('.ayah-span') : []);
    Array.prototype.forEach.call(list, function (s) { if (s.dataset.tj !== '1' && !s.__tjo) { s.__tjo = 1; tjIO().observe(s); } });
  }
  var tjIOo = null;
  function tjIO() {
    if (tjIOo) return tjIOo;
    tjIOo = new IntersectionObserver(function (es) {
      var any = false;
      es.forEach(function (e) { if (e.isIntersecting) { tjIOo.unobserve(e.target); e.target.__tjo = 0; if (e.target.dataset.tj !== '1') { tjQueue.push(e.target); any = true; } } });
      if (any) pump();
    }, { root: $('quranScrollBody'), rootMargin: '500px 0px 500px 0px' });
    return tjIOo;
  }
  function setTajweed(on) {
    tjOn = on; sv(K.tj, on);
    var b = $('tjBtn'); if (b) { b.classList.toggle('on', on); b.textContent = on ? '🎨 التجويد: يعمل' : '🎨 تلوين التجويد'; }
    var lg = $('tjLegend'); if (lg) lg.hidden = !on;
    var body = $('quranScrollBody');
    if (!body) return;
    if (on) queueSpans(body); else { tjQueue.length = 0; if (tjIOo) { tjIOo.disconnect(); tjIOo = null; } body.querySelectorAll('.ayah-span').forEach(function (x) { x.__tjo = 0; }); body.querySelectorAll('.ayah-span[data-tj="1"]').forEach(removeTajweed); }
  }
  function initTajweed() {
    var row = $('autoScrollRow'); if (!row || $('tjBtn')) return;
    var b = document.createElement('button'); b.id = 'tjBtn'; b.type = 'button'; b.className = 'q-btn'; b.style.cssText = 'flex:1.2;font-weight:800';
    b.textContent = '🎨 تلوين التجويد'; row.appendChild(b);
    var lg = document.createElement('div'); lg.id = 'tjLegend'; lg.className = 'pl-legend'; lg.hidden = true; 
    lg.innerHTML = window.AzkarTajweed ? window.AzkarTajweed.legend.map(function (x) { return '<span class="tjc"><i class="tjd ' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') +
      '<span class="tjn">ⓘ تلوين آلي تقريبي، راجع المصحف المُجوَّد</span>' : '';
    row.parentNode.insertBefore(lg, row.nextSibling);
    b.onclick = function () { setTajweed(!tjOn); };
    var body = $('quranScrollBody');
    if (body) new MutationObserver(function (ms) { if (!tjOn) return; ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) queueSpans(n); }); }); })
      .observe(body, { childList: true, subtree: true });
    setTajweed(tjOn);
  }

  /* ================= واجهة الصفحة الثالثة ================= */
  function makeBox(id, title, bodyHtml) {
    var d = document.createElement('details'); d.className = 'xbox'; d.id = id;
    d.innerHTML = '<summary>' + title + '</summary><div class="xbody">' + bodyHtml + '</div>';
    return d;
  }
  function surahOptions(selId) {
    getQuran().then(function (qs) {
      var sel = $(selId); if (!sel) return;
      sel.innerHTML = qs.map(function (s) { return '<option value="' + s.number + '">' + ar(s.number) + '. ' + esc(surahName(s)) + '</option>'; }).join('');
      sel.dispatchEvent(new Event('change'));
    }).catch(function () {});
  }

  /* ================= التلاوة والتكرار + التنزيل ================= */
  var RECITERS = [
    ['Alafasy_128kbps', 'مشاري العفاسي'], ['Husary_128kbps', 'محمود خليل الحصري'], ['Husary_Muallim_128kbps', 'الحصري (معلّم، للحفظ)'],
    ['Minshawy_Murattal_128kbps', 'المنشاوي (مرتّل)'], ['Abdul_Basit_Murattal_192kbps', 'عبد الباسط (مرتّل)'],
    ['Abdurrahmaan_As-Sudais_192kbps', 'عبد الرحمن السديس'], ['Maher_AlMuaqily_64kbps', 'ماهر المعيقلي'],
    ['Abu_Bakr_Ash-Shaatree_128kbps', 'أبو بكر الشاطري'], ['Hudhaify_128kbps', 'علي الحذيفي'], ['Ghamadi_40kbps', 'سعد الغامدي']
  ];
  var BASE = 'https://everyayah.com/data/';
  var pad3 = function (n) { return String(n).padStart(3, '0'); };
  function audioKey(rec, s, a) { return rec + '/' + pad3(s) + pad3(a); }

  var DB = null;
  function db() {
    if (DB) return DB;
    DB = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no idb'));
      var r = indexedDB.open('azkar_audio_v1', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('a'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return DB;
  }
  function idb(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var tx = d.transaction('a', mode), st = tx.objectStore('a'), rq = fn(st); tx.oncomplete = function () { res(rq && rq.result); }; tx.onerror = function () { rej(tx.error); }; }); }); }
  var getBlob = function (k) { return idb('readonly', function (s) { return s.get(k); }).catch(function () { return null; }); };
  var putBlob = function (k, b) { return idb('readwrite', function (s) { return s.put(b, k); }); };
  function countCached(rec, s, n) {
    return db().then(function (d) { return new Promise(function (res) {
      var c = 0, st = d.transaction('a', 'readonly').objectStore('a'), range = IDBKeyRange.bound(rec + '/' + pad3(s), rec + '/' + pad3(s) + '\uffff');
      var rq = st.openKeyCursor(range); rq.onsuccess = function () { var cur = rq.result; if (cur) { c++; cur.continue(); } else res(c); }; rq.onerror = function () { res(0); };
    }); }).catch(function () { return 0; });
  }
  function delSurah(rec, s) {
    return db().then(function (d) { return new Promise(function (res) {
      var st = d.transaction('a', 'readwrite').objectStore('a'), range = IDBKeyRange.bound(rec + '/' + pad3(s), rec + '/' + pad3(s) + '\uffff');
      st.delete(range).onsuccess = function () { res(); };
    }); });
  }

  var player = { audio: new Audio(), seq: [], pos: 0, cfg: null, running: false, rangeRound: 0, eachRound: 0, url: null, timer: null, onTick: null };
  player.audio.preload = 'auto';
  function stopPlayer() {
    player.running = false; clearTimeout(player.timer); player.audio.pause();
    if (player.url) { URL.revokeObjectURL(player.url); player.url = null; }
    var b = $('plPlay'); if (b) b.textContent = '▶ تشغيل';
  }
  function srcFor(rec, s, a) {
    return getBlob(audioKey(rec, s, a)).then(function (blob) {
      if (blob) { player.url = URL.createObjectURL(blob); return player.url; }
      return BASE + rec + '/' + pad3(s) + pad3(a) + '.mp3';
    });
  }
  function playCurrent() {
    if (!player.running) return;
    var c = player.cfg, a = player.seq[player.pos];
    if (player.url) { URL.revokeObjectURL(player.url); player.url = null; }
    if (player.onTick) player.onTick(a, player.eachRound + 1, player.rangeRound + 1);
    srcFor(c.rec, c.surah, a).then(function (src) {
      if (!player.running) return;
      player.audio.src = src; player.audio.playbackRate = c.speed; player.audio.preservesPitch = true;
      player.audio.play().catch(function () { var st = $('plStatus'); if (st) st.textContent = 'تعذّر التشغيل. تأكد من النت أو نزّل السورة للاستماع بدون إنترنت.'; stopPlayer(); });
    });
  }
  player.audio.addEventListener('ended', function () {
    if (!player.running) return;
    var c = player.cfg, gap = c.gap === 'same' ? (player.audio.duration || 3) * 1000 / c.speed : c.gap * 1000;
    clearTimeout(player.timer);
    player.timer = setTimeout(function () {
      if (!player.running) return;
      player.eachRound++;
      if (c.each === 0 || player.eachRound < c.each) return playCurrent();
      player.eachRound = 0; player.pos++;
      if (player.pos >= player.seq.length) {
        player.pos = 0; player.rangeRound++;
        if (c.range !== 0 && player.rangeRound >= c.range) { stopPlayer(); var st = $('plStatus'); if (st) st.textContent = 'انتهى التكرار ✔'; return; }
      }
      playCurrent();
    }, Math.max(0, gap));
  });
  player.audio.addEventListener('error', function () { if (player.running) { var st = $('plStatus'); if (st) st.textContent = 'فشل تحميل التلاوة. تحقق من الاتصال أو نزّل السورة.'; stopPlayer(); } });

  function initAudioBox() {
    var box = makeBox('xAudio', '🎧 التلاوة والتكرار للحفظ',
      '<div class="pl-row"><select id="plSurah" class="pl-sel" aria-label="السورة"></select></div>' +
      '<label class="xsmall" style="display:flex;align-items:center;gap:8px;margin:4px 0"><input type="checkbox" id="plFull" style="width:22px;height:22px"> قراءة السورة كاملة</label>' +
      '<div class="pl-row"><select id="plFrom" class="pl-sel" aria-label="من آية"></select><select id="plTo" class="pl-sel" aria-label="إلى آية"></select></div>' +
      '<select id="plRec" class="pl-sel" aria-label="القارئ"></select>' +
      '<div class="pl-row"><label class="xsmall">تكرار كل آية<select id="plEach" class="pl-sel"><option value="1">مرة</option><option value="2">٢</option><option value="3" selected>٣</option><option value="5">٥</option><option value="10">١٠</option><option value="0">بلا توقف</option></select></label>' +
      '<label class="xsmall">تكرار المقطع<select id="plRange" class="pl-sel"><option value="1" selected>مرة</option><option value="2">٢</option><option value="3">٣</option><option value="5">٥</option><option value="0">بلا توقف</option></select></label></div>' +
      '<div class="pl-row"><label class="xsmall">الصمت بين التكرار<select id="plGap" class="pl-sel"><option value="0">بدون</option><option value="1">ثانية</option><option value="same" selected>بقدر الآية (ردّد وراءه)</option></select></label>' +
      '<label class="xsmall">السرعة<select id="plSpeed" class="pl-sel"><option value="0.75">٠٫٧٥×</option><option value="0.9">٠٫٩×</option><option value="1" selected>١×</option><option value="1.15">١٫١٥×</option></select></label></div>' +
      '<div class="pl-card"><div id="plAyah" class="pl-ayah">—</div><div id="plStatus" class="xsmall" style="text-align:center"></div></div>' +
      '<div class="pl-row"><button id="plPlay" class="xbtn" type="button">▶ تشغيل</button><button id="plStop" class="xbtn xghost" type="button">■ إيقاف</button></div>' +
      '<div class="xl">التنزيل للاستماع بدون إنترنت</div>' +
      '<div class="pl-bar"><i id="plDlBar"></i></div><div id="plDlInfo" class="xsmall"></div>' +
      '<div class="pl-row"><button id="plDl" class="xbtn pl-mini" type="button">⬇ نزّل السورة</button><button id="plDlDel" class="xbtn xghost pl-mini" type="button">🗑 احذف التنزيل</button></div>' +
      '<div class="xsmall">البث والتنزيل من موقع everyayah.com ويحتاجان إنترنت أول مرة فقط. ما نُزّل يعمل بعدها بدون إنترنت.</div>');
    return box;
  }
  function netOk(){try{if(localStorage.getItem('plus_net_ok')==='1')return true}catch(e){}var ok=confirm('التلاوة بتتحمّل من الإنترنت (موقع everyayah.com). التطبيق كله أوفلاين ما عدا ده. تكمل؟');if(ok){try{localStorage.setItem('plus_net_ok','1')}catch(e){}}return ok}

  /* ================= التلاوة بالقراءات العشر (mp3quran.net، سورة كاملة) ================= */
  var QK = 'plus_qiraat_v1', QAPI = 'https://www.mp3quran.net/api/v3/';
  function qiraatNet() {
    try { if (localStorage.getItem('plus_net_ok_qiraat') === '1') return true; } catch (e) {}
    var ok = confirm('قائمة القراءات والتلاوة بتتحمّل من الإنترنت (موقع mp3quran.net). التطبيق كله أوفلاين ما عدا ده. تكمل؟');
    if (ok) { try { localStorage.setItem('plus_net_ok_qiraat', '1'); } catch (e) {} }
    return ok;
  }
  function initQiraatBox() {
    return makeBox('qiraatBox', '🎙 التلاوة بالقراءات العشر',
      '<div class="xsmall">اختر الرواية فيطلعلك القرّاء بتاعتها، وبعدين السورة. التلاوة سورة كاملة بصوت القارئ، والمصحف نفسه بيفضل برواية حفص.</div>' +
      '<div class="pl-row"><button id="qrLoad" class="xbtn" type="button">📥 تحميل قائمة القراءات والقرّاء</button></div>' +
      '<div id="qrWrap" hidden>' +
      '<label class="xsmall">الرواية<select id="qrRiw" class="pl-sel"></select></label>' +
      '<label class="xsmall">القارئ<select id="qrRec" class="pl-sel"></select></label>' +
      '<label class="xsmall">السورة<select id="qrSurah" class="pl-sel"></select></label>' +
      '<audio id="qrAudio" controls preload="none" style="width:100%;margin-top:8px"></audio>' +
      '<div class="pl-row"><button id="qrPrev" class="xbtn xghost pl-mini" type="button">⏮ السابقة</button><button id="qrNext" class="xbtn xghost pl-mini" type="button">التالية ⏭</button></div>' +
      '<div class="xl">الحفظ آية آية بهذه الرواية</div>' +
      '<div id="qrMemNo" class="xsmall" hidden>الحفظ آية آية غير متاح لهذا القارئ (مفيش توقيت للآيات). جرّب قارئ تاني في نفس الرواية، أو التلاوة العادية فوق.</div>' +
      '<div id="qrMem">' +
      '<div class="pl-row"><label class="xsmall">من آية<select id="qrFrom" class="pl-sel"></select></label><label class="xsmall">إلى آية<select id="qrTo" class="pl-sel"></select></label></div>' +
      '<div class="pl-row"><label class="xsmall">تكرار كل آية<select id="qrEach" class="pl-sel"><option value="1" selected>مرة</option><option value="2">٢</option><option value="3">٣</option><option value="5">٥</option></select></label>' +
      '<label class="xsmall">تكرار المقطع<select id="qrRange" class="pl-sel"><option value="1" selected>مرة</option><option value="2">٢</option><option value="3">٣</option><option value="5">٥</option><option value="0">بلا توقف</option></select></label></div>' +
      '<div class="pl-row"><label class="xsmall">الصمت بين التكرار<select id="qrGap" class="pl-sel"><option value="0">بدون</option><option value="1">ثانية</option><option value="same" selected>بقدر الآية (ردّد وراءه)</option></select></label>' +
      '<label class="xsmall">السرعة<select id="qrSpeed" class="pl-sel"><option value="0.75">٠٫٧٥×</option><option value="0.9">٠٫٩×</option><option value="1" selected>١×</option></select></label></div>' +
      '<div class="pl-card"><div id="qrAyah" class="pl-ayah">—</div></div>' +
      '<div class="pl-row"><button id="qrMPlay" class="xbtn" type="button">▶ ابدأ الحفظ</button><button id="qrMStop" class="xbtn xghost" type="button">■ إيقاف</button></div>' +
      '<div class="xsmall">رقم الآية حسب عدّ هذه الرواية. في بعض السور بيختلف عن عدّ حفص، فنص المصحف في التطبيق ممكن ما يطابقش الآية المسموعة.</div>' +
      '</div>' +
      '</div>' +
      '<div id="qrStatus" class="xsmall" style="text-align:center"></div>' +
      '<div class="xsmall">البث من موقع mp3quran.net ويحتاج إنترنت. القائمة بتتحفظ بعد أول تحميل. للإجازة والتصحيح لازم شيخ مجاز، التطبيق مساعد للسماع فقط.</div>');
  }
  function wireQiraat() {
    var load = $('qrLoad'); if (!load) return;
    var rw = null, rows = [], riwSel = $('qrRiw'), recSel = $('qrRec'), surSel = $('qrSurah'), au = $('qrAudio'), st = $('qrStatus'), names = [];
    function say(t) { st.textContent = t || ''; }
    function surahsOf(m) { return m.l === 'all' ? Array.from({ length: 114 }, function (_, i) { return i + 1; }) : String(m.l).split(',').map(Number).filter(Boolean); }
    function fillSurahs() {
      var m = rows[Number(recSel.value)]; if (!m) { surSel.innerHTML = ''; return; }
      var keep = surSel.value;
      surSel.innerHTML = surahsOf(m).map(function (n) { return '<option value="' + n + '">' + ar(n) + '. ' + esc(names[n] || '') + '</option>'; }).join('');
      if (keep && surSel.querySelector('option[value="' + keep + '"]')) surSel.value = keep;
      save();
    }
    function fillRecs() {
      var id = Number(riwSel.value), keep = recSel.value, html = '';
      rows.forEach(function (m, i) { if (m.w === id) html += '<option value="' + i + '">' + esc(m.n) + (m.t ? ' (' + esc(m.t) + ')' : '') + '</option>'; });
      recSel.innerHTML = html; if (keep && recSel.querySelector('option[value="' + keep + '"]')) recSel.value = keep;
      fillSurahs();
    }
    function save() { sv(K.qiraat, { w: riwSel.value, r: recSel.value, s: surSel.value }); }
    function build(data) {
      rw = data.w; rows = data.r;
      var cnt = {}; rows.forEach(function (m) { cnt[m.w] = (cnt[m.w] || 0) + 1; });
      var ids = Object.keys(rw).map(Number).filter(function (i) { return cnt[i]; }).sort(function (a, b) { return a === 1 ? -1 : b === 1 ? 1 : cnt[b] - cnt[a]; });
      riwSel.innerHTML = ids.map(function (i) { return '<option value="' + i + '">' + esc(rw[i]) + ' (' + ar(cnt[i]) + ')</option>'; }).join('');
      var sv0 = ld(K.qiraat, {}); if (sv0.w && riwSel.querySelector('option[value="' + sv0.w + '"]')) riwSel.value = sv0.w;
      fillRecs();
      if (sv0.r && recSel.querySelector('option[value="' + sv0.r + '"]')) { recSel.value = sv0.r; fillSurahs(); }
      if (sv0.s && surSel.querySelector('option[value="' + sv0.s + '"]')) surSel.value = sv0.s;
      $('qrWrap').hidden = false; load.hidden = true;
    }
    function compact(rj, wj) {
      var w = {}; wj.riwayat.forEach(function (x) { w[x.id] = String(x.name).replace(/\s+/g, ' ').trim(); });
      var r = [];
      rj.reciters.forEach(function (x) { (x.moshaf || []).forEach(function (m) {
        if (!m.server || !/^https:\/\//.test(m.server)) return;
        var t = String(m.name || '').replace(/^.*? - /, '').trim(); if (t === String(m.name)) t = '';
        r.push({ n: x.name, t: t, w: m.rewaya_id, s: m.server, l: m.surah_total === 114 ? 'all' : m.surah_list });
      }); });
      return { w: w, r: r, at: Date.now() };
    }
    function fetchJson(u) { return fetch(u).then(function (x) { if (!x.ok) throw new Error('http'); return x.json(); }); }
    function go() {
      var cached = ld(QK, null);
      if (cached && cached.r && cached.w) { getQuran().then(function (qs) { qs.forEach(function (s) { names[s.number] = surahName(s); }); build(cached); }); return; }
      if (!qiraatNet()) return;
      say('جاري تحميل القائمة…');
      Promise.all([getQuran(), fetchJson(QAPI + 'reciters?language=ar'), fetchJson(QAPI + 'riwayat?language=ar')]).then(function (a) {
        a[0].forEach(function (s) { names[s.number] = surahName(s); });
        var d = compact(a[1], a[2]); if (!d.r.length) throw new Error('empty');
        sv(QK, d); say(''); build(d);
      }).catch(function () { say('تعذّر تحميل القائمة. تأكد من الإنترنت وجرّب تاني.'); });
    }
    load.onclick = go;
    riwSel.onchange = function () { fillRecs(); };
    recSel.onchange = fillSurahs; surSel.onchange = save;
    function play() {
      var m = rows[Number(recSel.value)], n = Number(surSel.value); if (!m || !n) return;
      if (!qiraatNet()) return;
      au.src = m.s + String(n).padStart(3, '0') + '.mp3'; say('');
      au.play().catch(function () { say('تعذّر التشغيل. تأكد من الإنترنت.'); });
    }
    function step(d) {
      var i = surSel.selectedIndex + d; if (i < 0 || i >= surSel.options.length) return;
      surSel.selectedIndex = i; save(); play();
    }
    surSel.addEventListener('change', function () { if ($('qrMPlay').dataset.on) return; if (!au.paused) play(); });
    au.addEventListener('play', function () { if (!au.src || au.src.indexOf('mp3quran') < 0) play(); });
    au.addEventListener('ended', function () { if ($('qrMPlay').dataset.on) return; step(1); });
    au.addEventListener('error', function () { if (au.src) say('الملف ده مش متاح، جرّب قارئ تاني.'); });
    $('qrNext').onclick = function () { step(1); }; $('qrPrev').onclick = function () { step(-1); };
    riwSel.addEventListener('change', function () { au.pause(); });
    recSel.addEventListener('change', function () { au.pause(); });

    /* ---- الحفظ آية آية بتوقيت mp3quran ---- */
    var RK = 'plus_qiraat_reads_v1', timing = {}, memTok = 0, memTimer = null;
    function normU(u) { return String(u || '').replace(/^http:/, 'https:').replace(/\/?$/, '/'); }
    function getReads() {
      var c = ld(RK, null); if (c) return Promise.resolve(c);
      return fetchJson(QAPI + 'ayat_timing/reads').then(function (a) {
        var m = {}; a.forEach(function (x) { m[normU(x.folder_url)] = x.id; }); sv(RK, m); return m;
      });
    }
    function getTiming(readId, n) {
      var k = readId + '/' + n; if (timing[k]) return Promise.resolve(timing[k]);
      return fetchJson(QAPI + 'ayat_timing?surah=' + n + '&read=' + readId).then(function (a) {
        var t = a.filter(function (x) { return x.ayah >= 1 && x.end_time > x.start_time; }).map(function (x) { return [x.ayah, x.start_time / 1000, x.end_time / 1000]; });
        if (!t.length) throw new Error('none'); timing[k] = t; return t;
      });
    }
    function memFill(t) {
      var o = t.map(function (x) { return '<option value="' + x[0] + '">' + ar(x[0]) + '</option>'; }).join('');
      var f = $('qrFrom'), e = $('qrTo'), kf = f.value, ke = e.value;
      f.innerHTML = o; e.innerHTML = o;
      f.value = kf && f.querySelector('option[value="' + kf + '"]') ? kf : t[0][0];
      e.value = ke && e.querySelector('option[value="' + ke + '"]') ? ke : t[t.length - 1][0];
    }
    function memCheck() {
      memStop();
      var m = rows[Number(recSel.value)], n = Number(surSel.value);
      $('qrMem').hidden = true; $('qrMemNo').hidden = true; $('qrAyah').textContent = '—';
      if (!m || !n) return;
      var cached = ld(RK, null);
      if (!cached && !localStorage.getItem('plus_net_ok_qiraat')) { $('qrMem').hidden = false; return; }
      getReads().then(function (map) {
        var id = map[normU(m.s)]; if (!id) throw new Error('noid');
        return getTiming(id, n);
      }).then(function (t) { $('qrMem').hidden = false; memFill(t); })
        .catch(function () { $('qrMemNo').hidden = false; });
    }
    function memStop() {
      memTok++; clearTimeout(memTimer); clearInterval(memTimer); try { au.pause(); } catch (e) {}
      var b = $('qrMPlay'); if (b) { b.textContent = '▶ ابدأ الحفظ'; delete b.dataset.on; }
    }
    function wait(ms, tok) { return new Promise(function (r) { memTimer = setTimeout(function () { r(tok === memTok); }, ms); }); }
    function playSeg(src, a, b, rate, tok) {
      return new Promise(function (res) {
        function start() {
          if (tok !== memTok) return res(false);
          au.playbackRate = rate; au.currentTime = a;
          au.play().then(function () {
            clearInterval(memTimer);
            memTimer = setInterval(function () {
              if (tok !== memTok) { clearInterval(memTimer); return res(false); }
              if (au.currentTime >= b - 0.03 || au.ended) { clearInterval(memTimer); au.pause(); res(true); }
            }, 40);
          }).catch(function () { say('تعذّر التشغيل. تأكد من الإنترنت.'); res(false); });
        }
        if (au.src !== src) { au.src = src; au.onloadedmetadata = function () { au.onloadedmetadata = null; start(); }; au.load(); } else start();
      });
    }
    function memPlay() {
      var m = rows[Number(recSel.value)], n = Number(surSel.value); if (!m || !n) return;
      if (!qiraatNet()) return;
      memStop(); var tok = memTok; say(''); $('qrMPlay').dataset.on = '1';
      getReads().then(function (map) { return getTiming(map[normU(m.s)], n); }).then(function (t) {
        var f = Number($('qrFrom').value), e = Number($('qrTo').value);
        if (e < f) { var x = f; f = e; e = x; }
        var seg = t.filter(function (z) { return z[0] >= f && z[0] <= e; });
        var each = Number($('qrEach').value), rng = Number($('qrRange').value), gap = $('qrGap').value, rate = Number($('qrSpeed').value);
        var src = m.s + String(n).padStart(3, '0') + '.mp3';
        $('qrMPlay').textContent = '⏸ شغّال…';
        (async function () {
          for (var r = 0; rng === 0 || r < rng; r++) {
            for (var i = 0; i < seg.length; i++) {
              for (var k = 0; k < each; k++) {
                $('qrAyah').textContent = 'آية ' + ar(seg[i][0]) + (each > 1 ? ' · ' + ar(k + 1) + '/' + ar(each) : '') + (rng !== 1 ? ' · دورة ' + ar(r + 1) : '');
                var ok = await playSeg(src, seg[i][1], seg[i][2], rate, tok); if (!ok) { if (tok === memTok) memStop(); return; }
                var g = gap === 'same' ? (seg[i][2] - seg[i][1]) * 1000 / rate : Number(gap) * 1000;
                if (g > 0) { ok = await wait(g, tok); if (!ok) return; }
              }
            }
          }
          memStop(); $('qrAyah').textContent = 'تمّ ✓';
        })();
      }).catch(function () { say('الحفظ آية آية غير متاح لهذا القارئ.'); });
    }
    $('qrMPlay').onclick = memPlay; $('qrMStop').onclick = memStop;
    recSel.addEventListener('change', memCheck); surSel.addEventListener('change', memCheck); riwSel.addEventListener('change', memCheck);
    function lateCheck() { memCheck(); }
    if (ld(QK, null)) go();
    var _b = build; build = function (d) { _b(d); lateCheck(); };
  }

  function wireAudio() {
    var sSel = $('plSurah'), fSel = $('plFrom'), tSel = $('plTo'), rSel = $('plRec');
    rSel.innerHTML = RECITERS.map(function (r) { return '<option value="' + r[0] + '">' + r[1] + '</option>'; }).join('');
    var saved = ld(K.audio, {}); if (saved.rec) rSel.value = saved.rec;
    ['plEach', 'plRange', 'plGap', 'plSpeed'].forEach(function (id) { if (saved[id] != null && $(id)) $(id).value = saved[id]; });
    var cur = null;
    function persist() { var o = { rec: rSel.value }; ['plEach', 'plRange', 'plGap', 'plSpeed'].forEach(function (id) { o[id] = $(id).value; }); sv(K.audio, o); }
    function fillAyahs() {
      getQuran().then(function (qs) {
        var s = qs[Number(sSel.value) - 1]; cur = s; if (!s) return;
        var opts = s.ayahs.map(function (a, i) { return '<option value="' + a.numberInSurah + '">آية ' + ar(a.numberInSurah) + '</option>'; }).join('');
        fSel.innerHTML = opts; tSel.innerHTML = opts; tSel.value = String(Math.min(s.ayahs.length, 1)); showAyah(1); refreshDl();
      });
    }
    function showAyah(n) { if (!cur) return; var i = Math.max(0, n - 1); $('plAyah').innerHTML = ayahHtml(cleanAyah(cur, i)); }
    function refreshDl() {
      if (!cur) return; countCached(rSel.value, cur.number, cur.ayahs.length).then(function (c) {
        $('plDlInfo').textContent = c ? 'محفوظ للاستماع بدون إنترنت: ' + ar(c) + ' من ' + ar(cur.ayahs.length) + ' آية' : 'غير منزّلة بعد';
        $('plDlBar').style.width = (c / cur.ayahs.length * 100) + '%';
      });
    }
    sSel.addEventListener('change', fillAyahs);
    fSel.addEventListener('change', function () { if (Number(tSel.value) < Number(fSel.value)) tSel.value = fSel.value; showAyah(Number(fSel.value)); });
    tSel.addEventListener('change', function () { if (Number(tSel.value) < Number(fSel.value)) fSel.value = tSel.value; });
    rSel.addEventListener('change', function () { persist(); refreshDl(); });
    function applyFull() {
      var on = $('plFull').checked;
      if (on && fSel.options.length) { fSel.value = fSel.options[0].value; tSel.value = tSel.options[tSel.options.length - 1].value; }
      fSel.disabled = on; tSel.disabled = on;
    }
    $('plFull').addEventListener('change', function () { if ($('plFull').checked) { $('plEach').value = '1'; $('plRange').value = '1'; } applyFull(); showAyah(Number(fSel.value)); persist(); });
    sSel.addEventListener('change', function () { setTimeout(applyFull, 400); });
    ['plEach', 'plRange', 'plGap', 'plSpeed'].forEach(function (id) { $(id).addEventListener('change', persist); });
    $('plStop').onclick = function () { stopPlayer(); $('plStatus').textContent = 'تم الإيقاف'; };
    $('plPlay').onclick = function () {
      if (player.running) { stopPlayer(); $('plStatus').textContent = 'تم الإيقاف'; return; }
      if (!cur) return;
      if (!netOk()) return;
      var from = Number(fSel.value), to = Number(tSel.value), seq = [];
      for (var i = from; i <= to; i++) seq.push(i);
      var gapV = $('plGap').value;
      player.cfg = { rec: rSel.value, surah: cur.number, each: Number($('plEach').value), range: Number($('plRange').value), gap: gapV === 'same' ? 'same' : Number(gapV), speed: Number($('plSpeed').value) };
      player.seq = seq; player.pos = 0; player.eachRound = 0; player.rangeRound = 0; player.running = true;
      player.onTick = function (a, e, r) { showAyah(a); $('plStatus').textContent = 'آية ' + ar(a) + ' · تكرار ' + ar(e) + ' · دورة ' + ar(r); };
      $('plPlay').textContent = '⏸ إيقاف مؤقت'; playCurrent();
    };
    var dl = { running: false, cancel: false };
    $('plDl').onclick = function () {
      if (!cur) return;
      if (dl.running) { dl.cancel = true; return; }
      if (!netOk()) return;
      dl.running = true; dl.cancel = false; $('plDl').textContent = '✋ إلغاء التنزيل';
      var rec = rSel.value, s = cur, done = 0, failed = 0, idx = 0, total = s.ayahs.length;
      function worker() {
        if (dl.cancel || idx >= total) return Promise.resolve();
        var a = s.ayahs[idx++].numberInSurah, key = audioKey(rec, s.number, a);
        return getBlob(key).then(function (have) {
          if (have) return;
          return fetch(BASE + rec + '/' + pad3(s.number) + pad3(a) + '.mp3').then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); }).then(function (b) { return putBlob(key, b); });
        }).then(function () { done++; }).catch(function () { failed++; }).then(function () {
          $('plDlBar').style.width = ((done + failed) / total * 100) + '%';
          $('plDlInfo').textContent = 'جاري التنزيل ' + ar(done) + ' / ' + ar(total) + (failed ? ' · فشل ' + ar(failed) : '');
          return worker();
        });
      }
      Promise.all([worker(), worker(), worker()]).then(function () {
        dl.running = false; $('plDl').textContent = '⬇ نزّل السورة';
        if (failed && done === 0) $('plDlInfo').textContent = 'تعذّر التنزيل (قد يمنعه المتصفح المضمّن أو انقطع النت). البث المباشر يعمل.';
        refreshDl();
      });
    };
    $('plDlDel').onclick = function () { if (cur && confirm('حذف تلاوات هذه السورة المنزّلة؟')) delSurah(rSel.value, cur.number).then(refreshDl); };
    surahOptions('plSurah');
  }

  /* ================= الحفظ بالمراجعة المتباعدة ================= */
  var srs = ld(K.srs, { cards: [], log: {} });
  function saveSrs() { sv(K.srs, srs); updateSrsBadge(); }
  var DAY = 86400000;
  function dueCards() { var now = Date.now(); return srs.cards.filter(function (c) { return c.due <= now; }).sort(function (a, b) { return a.due - b.due; }); }
  function updateSrsBadge() { var s = $('xSrs') && $('xSrs').querySelector('summary'); if (s) { var n = dueCards().length; s.textContent = '🧠 الحفظ والمراجعة' + (n ? ' (' + ar(n) + ' مستحقة)' : ''); } }
  function rate(card, q) {   // q: 0 نسيت، 1 صعب، 2 جيد، 3 سهل  (على طريقة SM-2 مبسّطة)
    var now = Date.now();
    if (q === 0) { card.lapses++; card.reps = 0; card.ease = Math.max(1.3, card.ease - 0.2); card.interval = 0; card.due = now + 10 * 60000; }
    else {
      if (q === 1) { card.ease = Math.max(1.3, card.ease - 0.15); card.interval = Math.max(1, Math.round((card.interval || 1) * 1.2)); }
      else { card.reps++; if (q === 3) card.ease += 0.15;
        card.interval = card.reps === 1 ? (q === 3 ? 3 : 1) : card.reps === 2 ? (q === 3 ? 6 : 3) : Math.round(card.interval * card.ease * (q === 3 ? 1.3 : 1)); }
      var d = new Date(now + card.interval * DAY); d.setHours(4, 0, 0, 0); card.due = d.getTime();
    }
    var k = new Date().toISOString().slice(0, 10); srs.log[k] = (srs.log[k] || 0) + 1;
    saveSrs();
  }
  function initSrsBox() {
    return makeBox('xSrs', '🧠 الحفظ والمراجعة',
      '<div id="srStats" class="xsmall"></div>' +
      '<div class="xl">أضف مقطعًا للحفظ</div>' +
      '<div class="pl-row"><select id="srSurah" class="pl-sel"></select></div>' +
      '<div class="pl-row"><select id="srFrom" class="pl-sel"></select><select id="srTo" class="pl-sel"></select></div>' +
      '<button id="srAdd" class="xbtn" type="button">➕ أضف للمراجعة</button>' +
      '<div class="xl">مراجعة اليوم</div>' +
      '<div id="srReview" class="pl-card"></div>' +
      '<div class="xl">مقاطعي</div><div id="srList" class="pl-list"></div>' +
      '<div class="xsmall">بعد كل مراجعة قيّم نفسك بصدق: «نسيت» تعيد المقطع خلال ١٠ دقائق، و«سهل» تباعد المراجعة أكثر.</div>');
  }
  function wireSrs() {
    var sSel = $('srSurah'), fSel = $('srFrom'), tSel = $('srTo'), cur = null;
    var reviewing = null, revealed = false, hintOnly = false;
    function fill() { getQuran().then(function (qs) { cur = qs[Number(sSel.value) - 1]; if (!cur) return;
      var o = cur.ayahs.map(function (a) { return '<option value="' + a.numberInSurah + '">آية ' + ar(a.numberInSurah) + '</option>'; }).join('');
      fSel.innerHTML = o; tSel.innerHTML = o; }); }
    sSel.addEventListener('change', fill);
    fSel.addEventListener('change', function () { if (Number(tSel.value) < Number(fSel.value)) tSel.value = fSel.value; });
    tSel.addEventListener('change', function () { if (Number(tSel.value) < Number(fSel.value)) fSel.value = tSel.value; });
    $('srAdd').onclick = function () {
      if (!cur) return; var f = Number(fSel.value), t = Math.max(f, Number(tSel.value));
      if (srs.cards.some(function (c) { return c.s === cur.number && c.from === f && c.to === t; })) { $('srStats').textContent = 'المقطع ده مضاف بالفعل.'; return; }
      srs.cards.push({ id: 'c' + Date.now(), s: cur.number, from: f, to: t, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: Date.now(), created: Date.now() });
      saveSrs(); draw();
    };
    function ayahsText(card, qs, hint) {
      var s = qs[card.s - 1], out = [];
      for (var a = card.from; a <= card.to; a++) {
        var t = cleanAyah(s, a - 1);
        out.push(hint ? esc(t.split(' ').slice(0, 2).join(' ')) + ' …' : ayahHtml(t));
        out[out.length - 1] += ' <span class="ayah-end">﴿' + ar(a) + '﴾</span>';
      }
      return out.join(' ');
    }
    function draw() {
      updateSrsBadge();
      getQuran().then(function (qs) {
        var due = dueCards(), learned = srs.cards.filter(function (c) { return c.interval >= 21; }).length, today = srs.log[new Date().toISOString().slice(0, 10)] || 0;
        $('srStats').textContent = 'مقاطع: ' + ar(srs.cards.length) + ' · مستحقة الآن: ' + ar(due.length) + ' · راسخة (٢١ يومًا فأكثر): ' + ar(learned) + ' · مراجعات اليوم: ' + ar(today);
        var rv = $('srReview');
        if (!due.length) { rv.innerHTML = '<div class="xsmall" style="text-align:center">' + (srs.cards.length ? 'لا شيء مستحق الآن، بارك الله فيك 🌿' : 'أضف مقطعًا لتبدأ.') + '</div>'; reviewing = null; }
        else {
          if (!reviewing || !due.some(function (c) { return c.id === reviewing; })) { reviewing = due[0].id; revealed = false; hintOnly = false; }
          var c = srs.cards.filter(function (x) { return x.id === reviewing; })[0], s = qs[c.s - 1];
          rv.innerHTML = '<div style="text-align:center;font-weight:800">سورة ' + esc(surahName(s)) + ' · الآيات ' + ar(c.from) + '–' + ar(c.to) + '</div>' +
            '<div class="pl-ayah" id="srText">' + (revealed ? ayahsText(c, qs, false) : hintOnly ? ayahsText(c, qs, true) : '<span style="color:var(--text-muted);font-size:16px">اتلُ المقطع من حفظك ثم اكشف</span>') + '</div>' +
            (revealed ? '<div class="pl-row"><button class="xbtn pl-mini" data-q="0" type="button">نسيت</button><button class="xbtn pl-mini" data-q="1" type="button">صعب</button><button class="xbtn pl-mini" data-q="2" type="button">جيد</button><button class="xbtn pl-mini" data-q="3" type="button">سهل</button></div>' :
              '<div class="pl-row"><button id="srHint" class="xbtn xghost pl-mini" type="button">💡 تلميح</button><button id="srShow" class="xbtn pl-mini" type="button">اكشف</button><button id="srListen" class="xbtn xghost pl-mini" type="button">🎧 استمع</button></div>');
          var sh = $('srShow'); if (sh) sh.onclick = function () { revealed = true; draw(); };
          var hn = $('srHint'); if (hn) hn.onclick = function () { hintOnly = true; draw(); };
          var ls = $('srListen'); if (ls) ls.onclick = function () {
            var pickS = $('plSurah'), pickF = $('plFrom'), pickT = $('plTo'); if (!pickS) return;
            pickS.value = String(c.s); pickS.dispatchEvent(new Event('change'));
            setTimeout(function () { pickF.value = String(c.from); pickT.value = String(c.to); if (window.__openAudio) window.__openAudio(); $('xAudio').open = true; }, 250);
          };
          rv.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { rate(c, Number(b.dataset.q)); revealed = false; hintOnly = false; reviewing = null; draw(); }; });
        }
        $('srList').innerHTML = srs.cards.map(function (c) {
          var s = qs[c.s - 1], d = Math.ceil((c.due - Date.now()) / DAY);
          return '<div class="pl-h"><div class="pl-row"><b>' + esc(surahName(s)) + ' ' + ar(c.from) + '–' + ar(c.to) + '</b><button class="xbtn xghost pl-mini" data-del="' + c.id + '" type="button">حذف</button></div><small>' +
            (c.due <= Date.now() ? 'مستحق الآن' : 'المراجعة بعد ' + ar(Math.max(1, d)) + ' يوم') + ' · فترة ' + ar(c.interval) + ' يوم · نسيان ' + ar(c.lapses) + ' مرة</small></div>';
        }).join('');
        $('srList').querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('حذف هذا المقطع من المراجعة؟')) { srs.cards = srs.cards.filter(function (c) { return c.id !== b.dataset.del; }); saveSrs(); draw(); } }; });
      });
    }
    surahOptions('srSurah'); draw(); setInterval(updateSrsBadge, 60000);
    window.__plusRedrawSrs = draw;
  }

  /* ================= رياض الصالحين + أذكاري ================= */
  var custom = ld(K.custom, []);
  function pushCustomToList() {
    try {
      if (typeof ADHKAR_LIST === 'undefined') return;
      for (var i = ADHKAR_LIST.length - 1; i >= 0; i--) if (String(ADHKAR_LIST[i].id).indexOf('ca_') === 0) ADHKAR_LIST.splice(i, 1);
      custom.forEach(function (c) { var it = { id: c.id, text: c.text, cat: 'أذكاري' }; if (c.goal > 1) it.goal = c.goal; ADHKAR_LIST.push(it); });
      if (typeof updateHomeCounts === 'function') updateHomeCounts();
    } catch (e) {}
  }
  function initAdhkarBox() {
    return makeBox('xRiyad', '✍️ أذكاري',
      '<div id="rdPaneC"><textarea id="cuText" class="xin" rows="3" placeholder="اكتب الذكر أو الدعاء" style="min-height:80px"></textarea>' +
      '<div class="pl-row"><input id="cuGoal" type="number" min="1" max="10000" value="33" class="xin" style="width:100%" aria-label="عدد التكرار"><button id="cuAdd" class="xbtn" type="button">➕ أضف</button></div>' +
      '<div class="xsmall">الأذكار اللي تضيفها بتظهر في قسم «الأذكار» في العداد تحت تصنيف «أذكاري».</div><div id="cuList" class="pl-list"></div></div>');
  }
  function wireAdhkar() {
    var hadiths = [], shown = 30, lastKey = '';
    function nz(x) { return String(x || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(); }
    function drawR(reset) {
      var q = nz($('rdSearch').value), bs = $('rdBook') ? $('rdBook').value : '';
      var key = q + '|' + bs; if (reset !== false && key !== lastKey) { shown = 30; lastKey = key; }
      var list = hadiths.filter(function (h) {
        if (bs && h.b !== bs) return false;
        if (!q) return true;
        if (h.nt === undefined) h.nt = nz(h.t);
        return h.nt.indexOf(q) >= 0 || String(h.n) === q;
      });
      var part = list.slice(0, shown);
      $('rdList').innerHTML = (list.length ? '<div class="xsmall">' + ar(list.length) + ' حديث</div>' : '') + (part.length ? part.map(function (h) {
        return '<div class="pl-h"><p>' + esc(h.t) + '</p><small>رياض الصالحين رقم ' + ar(h.n) + ' · ' + esc(h.b) + '</small>' +
          '<div class="pl-row" style="margin-top:8px"><button class="xbtn xghost pl-mini" data-copy="' + h.i + '" type="button">نسخ / مشاركة</button>' +
          (h.dhikr ? '<button class="xbtn pl-mini" data-add="' + h.i + '" type="button">أضف للأذكار</button>' : '') + '</div></div>';
      }).join('') : '<div class="xsmall">لا نتائج.</div>') +
        (list.length > shown ? '<button id="rdMore" class="xbtn xghost" type="button" style="width:100%">عرض المزيد (' + ar(list.length - shown) + ')</button>' : '');
      var more = $('rdMore'); if (more) more.onclick = function () { shown += 40; drawR(false); };
      $('rdList').querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () {
        var h = hadiths[Number(b.dataset.copy)], txt = h.t + '\n— رياض الصالحين رقم ' + h.n;
        if (navigator.share) navigator.share({ text: txt }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(function () {}); b.textContent = 'تم ✔'; }; });
      $('rdList').querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () {
        var h = hadiths[Number(b.dataset.add)]; addCustom(h.dhikr, h.goal || 1); b.textContent = 'أُضيف ✔'; b.disabled = true; }; });
    }
    var rdLoaded = false;
    function loadR() { if (rdLoaded) return; rdLoaded = true;
    fetch('data/riyad.json').then(function (r) { return r.json(); }).then(function (j) {
      hadiths = (j.hadiths || []).map(function (h, i) { h.i = i; return h; });
      var sel = $('rdBook'), seen = {};
      if (sel) hadiths.forEach(function (h) { if (!seen[h.b]) { seen[h.b] = 1; var o = document.createElement('option'); o.value = h.b; o.textContent = h.b; sel.appendChild(o); } });
      drawR(); })
      .catch(function () { rdLoaded = false; $('rdList').innerHTML = '<div class="xsmall">تعذّر تحميل ملف رياض الصالحين.</div>'; });
    }
    if ($('riyadHomeCard')) $('riyadHomeCard').addEventListener('click', loadR);
    if ($('rdBook')) $('rdBook').addEventListener('change', drawR);
    $('rdSearch').addEventListener('input', function () { drawR(); });
    $('rdSearchClear').addEventListener('click', function () { $('rdSearch').value = ''; drawR(); });
    function drawC() {
      $('cuList').innerHTML = custom.length ? custom.map(function (c) {
        return '<div class="pl-h"><p>' + esc(c.text) + '</p><small>العدد: ' + ar(c.goal) + '</small><div class="pl-row" style="margin-top:8px">' +
          '<button class="xbtn pl-mini" data-open="' + c.id + '" type="button">افتح في العداد</button><button class="xbtn xghost pl-mini" data-rm="' + c.id + '" type="button">حذف</button></div></div>';
      }).join('') : '<div class="xsmall">لسه ما أضفتش أذكار.</div>';
      $('cuList').querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { if (confirm('حذف هذا الذكر؟')) { custom = custom.filter(function (c) { return c.id !== b.dataset.rm; }); sv(K.custom, custom); pushCustomToList(); drawC(); } }; });
      $('cuList').querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () {
        try { var idx = ADHKAR_LIST.findIndex(function (x) { return x.id === b.dataset.open; }); if (idx >= 0) openCounter('adhkar', idx, true); } catch (e) {} }; });
    }
    function addCustom(text, goal) {
      text = String(text || '').trim(); if (!text) return;
      custom.push({ id: 'ca_' + Date.now() + '_' + Math.floor(Math.random() * 1000), text: text, goal: Math.max(1, Math.min(10000, Number(goal) || 1)) });
      sv(K.custom, custom); pushCustomToList(); drawC();
    }
    $('cuAdd').onclick = function () { var t = $('cuText').value; if (!t.trim()) return; addCustom(t, $('cuGoal').value); $('cuText').value = ''; };
    window.__plusAddCustom = addCustom;
    pushCustomToList(); drawC();
  }

  /* ================= تذكير الكهف + عدم الإزعاج ================= */
  var kahf = { on: true, time: '08:00' };
  var dnd = ld(K.dnd, { on: false, before: 0, minutes: 15, mode: 'alarms' });
  window.__kahfNotif = function () {   // يستدعيه جدولة التنبيهات الأصلية لتضمين الكهف كل جمعة
    if (!kahf.on) return null;
    var p = String(kahf.time || '08:00').split(':').map(Number);
    return { id: 9001, title: 'سورة الكهف', body: 'اليوم الجمعة، لا تنسَ قراءة سورة الكهف', schedule: { on: { weekday: 6, hour: p[0] || 8, minute: p[1] || 0 }, allowWhileIdle: true }, channelId: 'azkar' };
  };
  function nativeDnd() { return window.AndroidDnd || null; }
  function pushDnd() {
    var b = nativeDnd(); if (!b) return;
    try {
      if (!dnd.on || !b.hasAccess()) { b.cancel(); return; }
      var P = window.__azkarPrayer; if (!P) return;
      var out = [], now = Date.now();
      for (var i = 0; i < 3; i++) { var d = new Date(); d.setDate(d.getDate() + i);
        P.computeDay(d).filter(function (p) { return P.order.indexOf(p.name) >= 0; }).forEach(function (p) {
          var start = p.time.getTime() - dnd.before * 60000, end = p.time.getTime() + dnd.minutes * 60000;
          if (end > now) out.push([start, end]); }); }
      b.schedule(JSON.stringify({ mode: dnd.mode, windows: out }));
    } catch (e) {}
  }
  function initAlertsBox() {
    var sec = document.createElement('div'); sec.className = 'st-sec'; sec.id = 'dnSec';
    sec.innerHTML = '<div class="st-h">عدم الإزعاج وقت الصلاة</div><div class="st-group">' +
      '<label class="st-row st-static"><span>🔕 تفعيل «عدم الإزعاج» تلقائيًا وقت كل صلاة</span><input id="dnOn" type="checkbox"></label>' +
      '<div class="st-row st-static"><span>قبل الأذان</span><select id="dnBefore"><option value="0">عند الأذان</option><option value="5">٥ دقائق</option><option value="10">١٠ دقائق</option></select></div>' +
      '<div class="st-row st-static"><span>المدّة بعده</span><select id="dnMin"><option value="10">١٠ دقائق</option><option value="15">١٥ دقيقة</option><option value="20">٢٠ دقيقة</option><option value="30">٣٠ دقيقة</option></select></div>' +
      '<div class="st-row st-static"><span>الوضع</span><select id="dnMode"><option value="alarms">المنبّهات فقط</option><option value="priority">المكالمات المهمة</option></select></div></div>' +
      '<p id="dnMsg" class="st-p"></p><button id="dnPerm" type="button" class="st-row" hidden style="border:1px solid var(--card-border);border-radius:12px;margin-top:6px">منح صلاحية «عدم الإزعاج»</button>';
    return sec;
  }
  function wireAlerts() {
    try { var nn = $('ntPrayer'); if (nn) setTimeout(function () { nn.dispatchEvent(new Event('change')); }, 4000); } catch (e) {}
    $('dnOn').checked = dnd.on; $('dnBefore').value = String(dnd.before); $('dnMin').value = String(dnd.minutes); $('dnMode').value = dnd.mode;
    function dnState() {
      var b = nativeDnd(), m = $('dnMsg'), p = $('dnPerm');
      if (!b) { m.textContent = 'الميزة دي محتاجة تحديث نسخة التطبيق الأصلية (الكود الأندرويد). الإعدادات هتتحفظ وتشتغل أول ما تثبّت النسخة المحدّثة.'; p.hidden = true; return; }
      var ok = false; try { ok = b.hasAccess(); } catch (e) {}
      p.hidden = ok; m.textContent = ok ? (dnd.on ? 'مفعّلة: هيتفعّل الصمت وقت كل صلاة ويرجع تلقائيًا.' : 'الصلاحية ممنوحة.') : 'لازم تمنح التطبيق صلاحية «الوصول لعدم الإزعاج» من إعدادات النظام.';
    }
    function dnSave() { dnd = { on: $('dnOn').checked, before: Number($('dnBefore').value), minutes: Number($('dnMin').value), mode: $('dnMode').value }; sv(K.dnd, dnd); dnState(); pushDnd(); }
    ['dnOn', 'dnBefore', 'dnMin', 'dnMode'].forEach(function (id) { $(id).onchange = dnSave; });
    $('dnPerm').onclick = function () { try { nativeDnd().openSettings(); } catch (e) {} document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); dnState(); pushDnd(); } }); };
    dnState(); setTimeout(pushDnd, 3000); setInterval(pushDnd, 30 * 60000);
    document.addEventListener('visibilitychange', function () { if (document.hidden) pushDnd(); });
  }

  /* ================= النسخ الاحتياطي ================= */
  window.__azkarPlusExport = function () { var o = {}; Object.keys(K).forEach(function (k) { var v = localStorage.getItem(K[k]); if (v != null) o[K[k]] = v; }); return o; };
  window.__azkarPlusImport = function (o) {
    if (!o || typeof o !== 'object') return;
    Object.keys(K).forEach(function (k) { if (typeof o[K[k]] === 'string') { try { localStorage.setItem(K[k], o[K[k]]); } catch (e) {} } });
  };

  /* ================= التهيئة ================= */
  function init() {
    var anchor = $('xQibla'), tools = anchor ? anchor.parentNode : document.querySelector('#screenHome .xtools');
    if (tools) {
      var after = anchor || tools.lastElementChild;
      var audioBox = initAudioBox();
      var boxes = [initAdhkarBox(), initSrsBox()];
      var dnSec = initAlertsBox(); var stc = document.querySelector('#backupModal .st-card'); var dsec = stc ? stc.querySelectorAll('.st-sec') : []; if (stc && dsec.length) stc.insertBefore(dnSec, dsec[dsec.length - 1]); else boxes.push(dnSec);
      var ref = after ? after.nextSibling : null;
      boxes.forEach(function (b) { tools.insertBefore(b, ref); });
      var p1 = document.querySelectorAll('#homePager .home-page')[0];
      var adk = document.getElementById('cardAdhkar'), sig = document.querySelector('footer.signature') || document.querySelector('main') || document.body;
      if (adk && sig) {
        var sc = document.createElement('section'); sc.id = 'screenAudio'; sc.className = 'screen feature-screen';
        sc.innerHTML = '<div class="feature-head"><h2>الحفظ والتلاوة</h2><button class="action-icon-btn feature-back" id="audioBack" type="button" aria-label="رجوع">←</button></div><div class="feature-scroll" id="audioHost"></div>';
        sig.parentNode.insertBefore(sc, sig);
        audioBox.open = true; audioBox.style.margin = '0 0 14px'; $('audioHost').appendChild(audioBox); var qBox = initQiraatBox(); qBox.open = true; qBox.style.margin = '0 0 14px'; $('audioHost').appendChild(qBox);
        var st = document.createElement('style'); st.textContent = '#audioHost>*{flex:none}#screenAudio .xbox>summary{display:none}#screenAudio .xbox[open]>summary{border:0}'; document.head.appendChild(st);
        var card = document.createElement('button'); card.id = 'cardAudio'; card.type = 'button'; card.className = 'menu-card';
        card.innerHTML = '<div class="card-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"></path></svg></div><div class="card-content"><div class="card-title">الحفظ والتلاوة</div><div class="card-desc">استمع وكرر وراجع محفوظك</div></div><div class="card-arrow"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg></div>';
        adk.parentNode.insertBefore(card, adk.nextSibling);
        window.__openAudio = function () { if (window.openFeature) window.openFeature('screenAudio'); var p = document.getElementById('locationPill'); if (p) p.textContent = 'الحفظ والتلاوة'; };
        card.addEventListener('click', window.__openAudio);
        $('audioBack').addEventListener('click', function () { var b = document.querySelector('.feature-back'); if (b && b !== $('audioBack')) b.click(); else history.back(); });
      } else if (p1) { audioBox.style.margin = '0 0 14px'; p1.insertBefore(audioBox, p1.querySelector('.home-cards')); } else tools.insertBefore(audioBox, ref);
      wireAdhkar(); wireAudio(); wireQiraat(); wireSrs(); wireAlerts();
    }
    initTajweed(); initDev();
  }

  /* ================= صفحة المطوّر ================= */
  function initDev() {
    var box = document.querySelector('.home-extra-actions'), sig = document.querySelector('footer.signature') || document.querySelector('main') || document.body;
    if (!box || !sig || document.getElementById('screenDev')) return;
    var L = [
      ['فيسبوك', 'https://www.facebook.com/share/1JPmp31KFp/', '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>'],
      ['إنستجرام', 'https://www.instagram.com/123_maro_', '<rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle>'],
      ['واتساب', 'https://wa.me/201050305322', '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.3L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"></path>'],
      ['تيك توك', 'https://www.tiktok.com/@marwanfox_1', '<path d="M9 12a4 4 0 1 0 4 4V3a5 5 0 0 0 5 5"></path>']
    ];
    var css = document.createElement('style');
    css.textContent = '.dev-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;padding:8px 0}.dev-av{width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800;color:#fff;background:linear-gradient(135deg,#0d6b5c,#14937e);font-family:"Aref Ruqaa",serif}.dev-name{font-size:22px;font-weight:800;font-family:"Aref Ruqaa",serif}.dev-bio{font-size:15px;color:var(--text-muted);text-align:center}.dev-link{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:13px 14px;border-radius:14px;border:1px solid var(--card-border);background:var(--card-bg);color:inherit;text-decoration:none;font-weight:700;font-size:16px}.dev-link svg{flex:none;color:#0d6b5c}.dev-link span{flex:1}.dev-link i{font-style:normal;opacity:.5}';
    document.head.appendChild(css);
    var sc = document.createElement('section'); sc.id = 'screenDev'; sc.className = 'screen feature-screen';
    sc.innerHTML = '<div class="feature-head"><h2>المطوّر</h2><button class="action-icon-btn feature-back" id="devBack" type="button" aria-label="رجوع">←</button></div><div class="feature-scroll"><div class="dev-wrap"><div class="dev-av">م</div><div class="dev-name">مروان محمد</div><div class="dev-bio">طالب في الثانوية العامة</div>' +
      L.map(function (l) { return '<a class="dev-link" href="' + l[1] + '" target="_blank" rel="noopener noreferrer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + l[2] + '</svg><span>' + l[0] + '</span><i>↗</i></a>'; }).join('') +
      '</div></div>';
    sig.parentNode.insertBefore(sc, sig);
    var b = document.createElement('button'); b.id = 'devBtn'; b.type = 'button'; b.className = 'install-app-btn'; b.textContent = '👨‍💻 المطوّر';
    box.appendChild(b);
    b.addEventListener('click', function () { if (window.openFeature) window.openFeature('screenDev'); var p = document.getElementById('locationPill'); if (p) p.textContent = 'المطوّر'; });
    $('devBack').addEventListener('click', function () { var x = document.querySelector('.feature-back'); if (x && x !== $('devBack') && x.offsetParent !== null) x.click(); else history.back(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
