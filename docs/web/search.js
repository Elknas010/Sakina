(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function nz(t) {
    return String(t || '').normalize('NFD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function nk(t) { return nz(t).replace(/ا/g, ''); }
  var AD = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // ---------- pages / features ----------
  function pager(i) {
    var pg = $('homePager'); if (!pg) return;
    var w = Math.max(1, pg.clientWidth), d = getComputedStyle(pg).direction === 'rtl' ? -1 : 1;
    pg.scrollTo({ left: d * i * w, behavior: 'auto' });
  }
  function toHome() {
    if (!$('screenHome').classList.contains('active')) { var h = $('homeBtn'); if (h) h.click(); }
    return wait($('screenHome').classList.contains('active') ? 0 : 280);
  }
  function homeAt(page, fn) {
    return toHome().then(function () { pager(page); return wait(260); }).then(function () { if (fn) fn(); });
  }
  function flash(el) {
    if (!el) return;
    try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (e) {}
    var old = el.style.boxShadow; el.style.transition = 'box-shadow .3s'; el.style.boxShadow = '0 0 0 3px #d8b96c';
    setTimeout(function () { el.style.boxShadow = old; }, 1600);
  }
  function click(id) { return function () { var e = $(id); if (e) e.click(); }; }
  function openBox(id, page) { return function () { return homeAt(page, function () { var d = $(id); if (d) { d.open = true; flash(d); } }); }; }
  function sec(sel, page) { return function () { return homeAt(page, function () { var e = document.querySelector(sel); if (e) { var p = e.closest('details'); if (p) p.open = true; flash(e); } }); }; }
  var PAGES = [
    ['الصفحة الرئيسية', 'رئيسيه home', function () { return toHome().then(function () { pager(0); }); }],
    ['الإعدادات', 'اعدادات ضبط settings', function () { return homeAt(3, function () { flash($('appVersionCard')); }); }],
    ['المصحف الشريف', 'قران مصحف القران', click('cardQuran')],
    ['أذكار بعد الصلاة', 'بعد الصلاه اذكار الصلاه تسبيح', click('cardAfterPrayer')],
    ['الأذكار', 'اذكار', click('cardAdhkar')],
    ['أذكار الصباح والمساء', 'صباح مساء الصباح المساء', click('cardMorningEvening')],
    ['المفضلة', 'مفضله المفضل نجمه', click('cardFavorites')],
    ['أسماء الله الحسنى', 'اسماء الله الحسني', click('asmaHomeCard')],
    ['الأربعون النووية', 'احاديث الاربعين النووي نووي', click('hadithHomeCard')],
    ['رياض الصالحين', 'رياض الصالحين احاديث', click('riyadHomeCard')],
    ['الصدقة الجارية', 'صدقه جاريه', click('sadaqaBtn')],
    ['مواقيت الصلاة', 'مواقيت الصلاه اذان فجر ظهر عصر مغرب عشاء', function () { return homeAt(0, function () { flash($('homePrayerSection')); }); }],
    ['إعدادات المواقيت والمدينة', 'مدينه موقع gps طريقه الحساب', sec('#prayerCitySelect', 0)],
    ['التنبيهات', 'تنبيهات اشعارات notifications', sec('#notifBox', 0)],
    ['التقويم الهجري', 'هجري تقويم تاريخ', function () { return homeAt(0, function () { flash($('hijriMiniCard')); }); }],
    ['وردك اليومي', 'ورد انجاز اليوم', function () { return homeAt(1, function () { flash($('dailyPanel')); }); }],
    ['هدف التسبيح اليومي', 'هدف تسبيح', function () { return homeAt(1, function () { var b = $('goalBtn'); if (b) b.click(); }); }],
    ['ختمة القرآن', 'ختمه ختم', openBox('xKhatma', 1)],
    ['حصن المسلم', 'حصن', openBox('xHisn', 2)],
    ['متتبع العبادات', 'عبادات متتبع', openBox('xHabits', 2)],
    ['اتجاه القبلة', 'قبله بوصله', openBox('xQibla', 2)],
    ['الزكاة والمواريث', 'زكاه مواريث ميراث', openBox('xZakat', 2)],
    ['الوضع الليلي والنهاري', 'ليلي نهاري دارك وضع مظلم theme', click('themeBtn')],
    ['النسخ الاحتياطي', 'نسخ احتياطي backup استيراد تصدير', click('backupBtn')],
    ['تحديث التطبيق', 'تحديث اصدار نسخه update', function () { return homeAt(3, function () { var b = $('updateCheckBtn'); flash(b || $('appVersionCard')); }); }],
    ['مشاركة التطبيق', 'مشاركه share', function () { return homeAt(3, function () { flash($('shareAppBtn')); }); }]
  ];

  // ---------- data ----------
  var D = { q: [], t: [], h: [], n: [], r: [] }, loaded = 0, loading = false, TOTAL = 5;
  function jget(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function build(arr, items, textOf) { for (var i = 0; i < items.length; i++) { var o = items[i]; arr.push({ o: o, k: nz(textOf(o)) }); } }
  function load(update) {
    if (loading) return; loading = true;
    var step = function (p, fn) { return p.then(function (j) { fn(j); loaded++; update(); }).catch(function () { loaded++; update(); }); };
    step(jget('data/quran.json'), function (j) {
      j.data.surahs.forEach(function (s) { s.ayahs.forEach(function (a) { D.q.push({ s: s.number, sn: clean(String(s.name).replace(/^سُورَةُ\s*/, '')), a: a.numberInSurah, x: a.text, k: nk(a.text), p: nz(String(a.text).replace(/\u0670/g, 'ا')) }); }); });
    }).then(function () {
      return step(jget('data/tafsir.json'), function (j) {
        j.data.surahs.forEach(function (s) { s.ayahs.forEach(function (a) { D.t.push({ s: s.number, sn: clean(String(s.name).replace(/^سُورَةُ\s*/, '')), a: a.numberInSurah, x: a.text, k: nk(a.text) }); }); });
      });
    }).then(function () {
      return step(jget('data/hisn.json'), function (j) { j.forEach(function (c) { D.h.push({ t: c.t, kt: nk(c.t), k: nk(c.t + ' ' + c.a.map(function (a) { return a.x; }).join(' ')), a: c.a }); }); });
    }).then(function () {
      return step(jget('data/nawawi40.json'), function (j) { j.hadiths.forEach(function (h) { D.n.push({ n: h.idInBook, x: h.arabic, k: nk(h.arabic) }); }); });
    }).then(function () {
      return step(jget('data/riyad.json'), function (j) { j.hadiths.forEach(function (h) { D.r.push({ n: h.n, b: h.b, x: h.t, k: nk(h.t) }); }); });
    });
  }

  // ---------- search ----------
  function words(q) { return nk(q).split(' ').filter(Boolean); }
  function hit(k, qw) { for (var i = 0; i < qw.length; i++) if (k.indexOf(qw[i]) < 0) return false; return true; }
  function clean(t) { return String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\uFD3E\uFD3F]/g, '').replace(/ٱ/g, 'ا'); }
  function snippet(text, qw) {
    var ws = clean(text).split(/\s+/), wn = ws.map(nk), at = 0;
    for (var i = 0; i < wn.length; i++) { if (wn[i].indexOf(qw[0]) >= 0) { at = i; break; } }
    var s = Math.max(0, at - 2), e = Math.min(ws.length, s + 8);
    return (s > 0 ? '…' : '') + ws.slice(s, e).join(' ') + (e < ws.length ? '…' : '');
  }
  function run(q) {
    var qw = words(q), out = [];
    if (!qw.length) return out;
    var CAP = 24;
    var pg = [];
    PAGES.forEach(function (p) { if (hit(nk(p[0] + ' ' + p[1]), qw)) pg.push({ label: p[0], go: p[2], hl: true }); });
    out.push({ title: 'صفحات التطبيق', items: pg });
    var phrase = qw.join(' ');
    function pick(arr, mk) {
      var first = [], rest = [];
      for (var i = 0; i < arr.length; i++) {
        var e = arr[i]; if (!hit(e.k, qw)) continue;
        if (e.k.indexOf(phrase) >= 0) { first.push(mk(e)); if (first.length >= CAP) break; }
        else if (rest.length < CAP) rest.push(mk(e));
      }
      return first.concat(rest).slice(0, CAP);
    }
    out.push({ title: 'حصن المسلم', items: pick(D.h, function (c) { return { label: c.t, go: hisnGo(c.t) }; }) });
    var mkq = function (a) { return { label: snippet(a.x, qw) + ' (' + a.sn + ' ' + AD(a.a) + ')', go: ayahGo(a.s, a.a, false) }; };
    var pw = nz(q).split(' ').filter(Boolean), pphrase = pw.join(' '), pf = [], pr = [];
    for (var qi = 0; qi < D.q.length; qi++) {
      var qa = D.q[qi], ok = true;
      for (var wi = 0; wi < pw.length; wi++) if (qa.p.indexOf(pw[wi]) < 0) { ok = false; break; }
      if (!ok) continue;
      if (qa.p.indexOf(pphrase) >= 0) { pf.push(mkq(qa)); if (pf.length >= CAP) break; } else if (pr.length < CAP) pr.push(mkq(qa));
    }
    var precise = pf.concat(pr).slice(0, CAP);
    out.push({ title: precise.length ? 'القرآن' : 'القرآن (بحث مرن)', items: precise.length ? precise : pick(D.q, mkq) });
    out.push({ title: 'التفسير', items: pick(D.t, function (t) { return { label: snippet(t.x, qw) + ' (' + t.sn + ' ' + AD(t.a) + ')', go: ayahGo(t.s, t.a, true) }; }) });
    out.push({ title: 'الأربعون النووية', items: pick(D.n, function (h) { return { label: 'الأربعون ' + AD(h.n) + ': ' + snippet(h.x, qw), go: listGo('hadithHomeCard', 'hadithSearch', q) }; }) });
    out.push({ title: 'رياض الصالحين', items: pick(D.r, function (r) { return { label: AD(r.n) + ': ' + snippet(r.x, qw), go: listGo('riyadHomeCard', 'rdSearch', q) }; }) });
    return out.filter(function (g) { return g.items.length; });
  }
  function setVal(id, v) { var e = $(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
  function listGo(card, input, q) { return function () { click(card)(); return wait(350).then(function () { setVal(input, q); }); }; }
  function hisnGo(title) { return function () { return homeAt(2, function () { var d = $('xHisn'); if (d) { d.open = true; flash(d); } }).then(function () { return wait(700); }).then(function () { setVal('hsSearch', title); }); }; }
  function ayahGo(s, a, tafsir) {
    return function () {
      click('cardQuran')();
      var tries = 0;
      return (function poll() {
        var el = $('ayah-' + s + '-' + a);
        if (!el && typeof scrollToSurah === 'function' && $('surah-block-' + s)) { try { scrollToSurah(s, false); } catch (e) {} }
        el = $('ayah-' + s + '-' + a);
        if (el) {
          try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (e) {}
          if (tafsir) { el.click(); } else { el.classList.add('selected-ayah'); setTimeout(function () { el.classList.remove('selected-ayah'); }, 2500); }
          return;
        }
        if (++tries > 40) return;
        return wait(250).then(poll);
      })();
    };
  }

  // ---------- UI ----------
  var css = document.createElement('style');
  css.textContent = '#srchBtn{position:absolute!important;left:18px;top:64px;z-index:5}.app.quran-mode #srchBtn{display:none!important}' +
    '#srchPanel{position:fixed;left:8px;right:8px;top:150px;bottom:12px;z-index:9999;background:var(--card-bg,#fff);color:var(--text-main,#1d2b27);border:1px solid var(--card-border,#c9a24b);border-radius:16px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.28);direction:rtl;display:none;flex-direction:column}' +
    '#srchPanel.on{display:flex}#srchRow{display:flex;gap:8px;align-items:center}#srchIn{flex:1;min-width:0;padding:10px 12px;border-radius:12px;border:1px solid #c9a24b;font:inherit;font-size:16px;background:var(--card-bg,#fff);color:var(--text-main,#1d2b27)}#srchIn::placeholder{color:var(--text-muted,#777);opacity:1}' +
    '#srchX{border:0;background:none;font-size:24px;color:var(--text-main,#1d2b27);min-width:40px;min-height:40px}#srchBody{overflow:auto;flex:1;margin-top:4px;-webkit-overflow-scrolling:touch}' +
    '.sh{font-weight:900;color:#b8902f;margin:12px 4px 2px;font-size:13px}.sb{display:inline-block;max-width:100%;padding:7px 13px;margin:4px;border-radius:16px;font:inherit;font-size:14px;line-height:1.5;border:1px solid #c9a24b;background:rgba(201,162,75,.16);color:var(--text-main,#1d2b27);text-align:right}.sb.hl{background:#0f6b57;color:#fff;border-color:#0f6b57}body.dark .sb.hl{background:#1c8a72}.sn{color:var(--text-muted,#777)}.sn{font-size:12px;opacity:.65;margin:8px 4px}';
  document.head.appendChild(css);
  var btn = document.createElement('button');
  btn.id = 'srchBtn'; btn.className = 'icon-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'ابحث في سكينة');
  btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.3-4.3"></path></svg>';
  var hdr = document.querySelector('.header'); (hdr || document.body).appendChild(btn);
  var panel = document.createElement('div'); panel.id = 'srchPanel';
  panel.innerHTML = '<div id="srchRow"><input id="srchIn" type="search" placeholder="ابحث في سكينة (بدون تشكيل)" autocomplete="off"><button id="srchX" type="button" aria-label="إغلاق">✕</button></div><div id="srchBody"></div>';
  document.body.appendChild(panel);
  var inp = $('srchIn'), body = $('srchBody'), tm = 0;

  function close() { panel.classList.remove('on'); inp.blur(); }
  function render() {
    var q = inp.value, qw = words(q);
    body.innerHTML = '';
    var note = function (t) { var d = document.createElement('div'); d.className = 'sn'; d.textContent = t; body.appendChild(d); };
    if (!qw.length) {
      var d = document.createElement('div'); d.className = 'sh'; d.textContent = 'اقتراحات'; body.appendChild(d);
      ['الإعدادات', 'المصحف الشريف', 'أذكار الصباح والمساء', 'حصن المسلم', 'أسماء الله الحسنى', 'الأربعون النووية', 'رياض الصالحين', 'مواقيت الصلاة', 'اتجاه القبلة', 'الزكاة والمواريث', 'الصدقة الجارية', 'التنبيهات'].forEach(function (n) {
        var p = PAGES.filter(function (x) { return x[0] === n; })[0]; if (p) addBubble(body, { label: n, go: p[2], hl: n === 'الإعدادات' });
      });
      if (loaded < TOTAL) note('جاري تجهيز البحث داخل التطبيق…');
      return;
    }
    if (qw.length === 1 && nz(q).replace(/^ال/, '').length < 2) { note('اكتب حرفين أو أكتر من الكلمة.'); return; }
    var groups = run(q);
    groups.forEach(function (g) {
      var h = document.createElement('div'); h.className = 'sh'; h.textContent = g.title; body.appendChild(h);
      g.items.forEach(function (it) { addBubble(body, it); });
    });
    if (!groups.length) note(loaded < TOTAL ? 'جاري التجهيز… جرب تاني بعد ثواني.' : 'مفيش نتايج.');
    else if (loaded < TOTAL) note('لسه بيجهز باقي الأقسام…');
  }
  function addBubble(host, it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sb' + (it.hl ? ' hl' : ''); b.textContent = it.label;
    b.addEventListener('click', function () { close(); try { var r = it.go(); if (r && r.catch) r.catch(function () {}); } catch (e) {} });
    host.appendChild(b);
  }
  function open() {
    var hb = hdr ? hdr.getBoundingClientRect().bottom : 150; panel.style.top = Math.round(hb + 6) + 'px';
    panel.classList.add('on'); load(function () { if (panel.classList.contains('on')) render(); }); render(); setTimeout(function () { inp.focus(); }, 50);
  }
  btn.addEventListener('click', function () { panel.classList.contains('on') ? close() : open(); });
  $('srchX').addEventListener('click', close);
  inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(render, 160); });
  window.addEventListener('popstate', function () { if (panel.classList.contains('on')) close(); });
})();
