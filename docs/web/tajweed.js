/* tajweed.js — تلوين أحكام التجويد (قائم على القواعد، نص المصحف العثماني)
   يعتمد على علامات الرسم العثماني نفسها (الإقلاب ۢ، الإدغام/الإخفاء ۭ، المد ٓ، السكون، الشدة).
   ملاحظة: التلوين آلي تقريبي ومساعد للتعلّم، وليس بديلاً عن المصحف المُجوَّد المطبوع ولا عن المعلّم. */
(function (root) {
  'use strict';
  var SHADDA = '\u0651', SUKUN = '\u0652', MADDAH = '\u0653', M_IQLAB = '\u06E2', M_LOWMEEM = '\u06ED';
  var RE_LETTER = /[\u0621-\u064A\u0671\u0640]/;
  var RE_MARK = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;
  var RE_TANWEEN = /[\u064B-\u064D]/;
  var RE_BARE = /[\u064B-\u0652\u0670]/;          // أي حركة/شدة/سكون/تنوين => ليس "عارياً"
  var IDGHAM_GH = 'ينمو', IDGHAM_NO = 'لر', IKHFA = 'تثجدذزسشصضطظفقك', QAL = 'قطبجد', HAMZA = 'ءأؤإئ';
  var CLS = {
    silent: 'tj-silent', iqlab: 'tj-iqlab', idghamG: 'tj-idg', idghamN: 'tj-idn', ikhfa: 'tj-ikh',
    ghunnah: 'tj-gh', qalqalah: 'tj-qal', lazim: 'tj-ml', muttasil: 'tj-mt', munfasil: 'tj-mf', madd: 'tj-md'
  };
  var LEGEND = [
    ['tj-gh', 'غنّة (نون أو ميم مشدّدة)'], ['tj-idg', 'إدغام بغنّة / إدغام ميم'], ['tj-idn', 'إدغام بغير غنّة'],
    ['tj-ikh', 'إخفاء'], ['tj-iqlab', 'إقلاب'], ['tj-qal', 'قلقلة'],
    ['tj-ml', 'مدّ لازم'], ['tj-mt', 'مدّ متصل'], ['tj-mf', 'مدّ منفصل'], ['tj-md', 'مدّ آخر'], ['tj-silent', 'حرف لا يُنطق']
  ];

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function tokenize(text) {
    var items = [], units = [], cur = null, word = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === ' ' || ch === '\u00A0') { items.push({ t: ch }); cur = null; word++; continue; }
      if (RE_LETTER.test(ch)) {
        cur = { c: ch, m: '', word: word, ix: units.length };
        units.push(cur); items.push({ u: cur }); continue;
      }
      if (RE_MARK.test(ch) && cur) { cur.m += ch; continue; }
      items.push({ t: ch }); cur = null;   // علامات وقف مستقلة، رموز أخرى
    }
    return { items: items, units: units };
  }

  function classify(units) {
    var n = units.length;
    function nxt(i) { return i + 1 < n ? units[i + 1] : null; }
    for (var i = 0; i < n; i++) {
      var u = units[i], c = u.c, m = u.m, nx = nxt(i), cls = null;
      var shadda = m.indexOf(SHADDA) >= 0, sukun = m.indexOf(SUKUN) >= 0;
      var bare = !RE_BARE.test(m), tan = RE_TANWEEN.test(m);
      var maddah = m.indexOf(MADDAH) >= 0;

      if (m.indexOf('\u06DF') >= 0 || m.indexOf('\u06E0') >= 0) cls = CLS.silent;
      else if (c === '\u0671' && u.word > 0) cls = CLS.silent;                                    // همزة وصل في الدرج
      else if (c === '\u0644' && bare && i > 0 && units[i - 1].c === '\u0671' && units[i - 1].word === u.word &&
               nx && nx.m.indexOf(SHADDA) >= 0) cls = CLS.silent;                                  // لام شمسية

      // نون ساكنة (عارية أو عليها ميم الإقلاب) أو تنوين غير مُظهَر (يحمل ۢ أو ۭ في الرسم العثماني)
      var nunSak = c === '\u0646' && !shadda && !sukun && !maddah && !/[\u064B-\u0650\u0670]/.test(m);
      var tanOpen = tan && (m.indexOf(M_IQLAB) >= 0 || m.indexOf(M_LOWMEEM) >= 0);
      if (!cls && (nunSak || tanOpen) && nx) {
        var L = nx.c;
        if (L === '\u0628') cls = CLS.iqlab;
        else if (IDGHAM_GH.indexOf(L) >= 0 && nx.word !== u.word) cls = CLS.idghamG;
        else if (IDGHAM_NO.indexOf(L) >= 0 && nx.word !== u.word) cls = CLS.idghamN;
        else if (IKHFA.indexOf(L) >= 0) cls = CLS.ikhfa;
      }
      if (!cls && c === '\u0645' && !shadda && (bare || sukun) && !maddah && nx) {
        if (nx.c === '\u0628') cls = CLS.ikhfa;                                                     // إخفاء شفوي
        else if (nx.c === '\u0645' && nx.m.indexOf(SHADDA) >= 0 && nx.word !== u.word) cls = CLS.idghamG; // إدغام مثلين صغير
      }
      if (!cls && (c === '\u0646' || c === '\u0645') && shadda) cls = CLS.ghunnah;
      if (!cls && QAL.indexOf(c) >= 0 && sukun) cls = CLS.qalqalah;
      if (!cls && maddah) {
        if (nx && nx.word === u.word && HAMZA.indexOf(nx.c) >= 0) cls = CLS.muttasil;
        else if (nx && nx.word === u.word && (nx.m.indexOf(SHADDA) >= 0 || nx.m.indexOf(SUKUN) >= 0)) cls = CLS.lazim;
        else if (nx && nx.word !== u.word && HAMZA.indexOf(nx.c) >= 0) cls = CLS.munfasil;
        else cls = CLS.madd;
      }
      u.cls = cls;
    }
    // قلقلة عند الوقف على آخر الآية
    for (var k = n - 1; k >= 0; k--) {
      var last = units[k];
      if (last.c === '\u0640') continue;
      if (!last.cls && QAL.indexOf(last.c) >= 0 && !RE_TANWEEN.test(last.m) && last.m.indexOf(MADDAH) < 0) last.cls = CLS.qalqalah;
      break;
    }
  }

  function render(text) {
    var tk = tokenize(text); classify(tk.units);
    var out = '';
    for (var i = 0; i < tk.items.length; i++) {
      var it = tk.items[i];
      if (it.t !== undefined) { out += esc(it.t); continue; }
      var u = it.u, s = esc(u.c + u.m);
      out += u.cls ? '<span class="tj ' + u.cls + '">' + s + '</span>' : s;
    }
    return out;
  }

  root.AzkarTajweed = { render: render, legend: LEGEND, _tokenize: tokenize, _classify: classify };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.AzkarTajweed;
})(typeof window !== 'undefined' ? window : globalThis);
