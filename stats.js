/* ذاكر معي — عدادات مجهولة (v1)
   بيعدّ حاجتين بس: كل درس بيتفتح كام مرة، وكل سؤال بيتغلط كام مرة.
   التخزين: localStorage على جهاز الطالب (v2_stats) + نسخة في مستند progress بتاعه في Firestore.
   مفيش أي بيانات شخصية في العدادات — مفاتيح الدروس والأسئلة بس، والتقرير بيجمعها على الكل. */
(function () {
  'use strict';
  var KEY = 'v2_stats', MAXQ = 400, pushT = null;

  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function JS(k, d) { try { var v = JSON.parse(LS(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function all() { var s = JS(KEY, {}); s.opens = s.opens || {}; s.wrong = s.wrong || {}; s.q = s.q || {}; return s; }
  function save(s) { try { LS(KEY, JSON.stringify(s)); } catch (e) { } }
  function hash(t) { var h = 5381, i; t = String(t || '').slice(0, 160); for (i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }

  function bump(obj, k) {
    obj[k] = (+obj[k] || 0) + 1;
    var keys = Object.keys(obj);
    if (keys.length > MAXQ) { keys.sort(function (a, b) { return obj[a] - obj[b]; }); for (var i = 0; i < keys.length - MAXQ; i++) delete obj[keys[i]]; }
  }

  function open(i, j, k) {
    try { var s = all(); bump(s.opens, i + '-' + j + '-' + k); save(s); queue(); } catch (e) { }
  }
  function wrong(i, j, k, qtext) {
    try {
      var s = all(), h = hash(qtext);
      bump(s.wrong, i + '-' + j + '-' + k + '-' + h);
      if (!s.q[h] && qtext) s.q[h] = String(qtext).replace(/^\s*\d+\.\s*/, '').slice(0, 120);
      var qk = Object.keys(s.q);
      if (qk.length > MAXQ) { qk.sort(); for (var z = 0; z < qk.length - MAXQ; z++) delete s.q[qk[z]]; }
      save(s); queue();
    } catch (e) { }
  }

  /* رفع للسحابة في مستند الطالب نفسه (progress/{uid}) — نفس مسار المزامنة الموجود */
  function queue() { clearTimeout(pushT); pushT = setTimeout(push, 4000); }
  function push() {
    try {
      if (!window.firebase || !firebase.apps || !firebase.apps.length) return;
      var auth = firebase.auth ? firebase.auth() : null, u = auth && auth.currentUser;
      if (!u) return;
      var s = all();
      var payload = { opens: s.opens, wrong: s.wrong, q: s.q, updatedAt: Date.now() };
      if (Object.keys(payload.opens).length > 800) payload.opens = {};
      firebase.firestore().collection('progress').doc(u.uid).set({ stats: payload }, { merge: true }).catch(function () { });
    } catch (e) { }
  }

  /* ربط بالبرنامج: بنلف الدالتين الموجودتين بدل ما نعدّل app.js */
  var cur = { i: null, j: null, k: null };
  function hook() {
    if (!window.YN || window.YN.__stHooked) return;
    var L = window.YN.lesson, A = window.YN.answer;
    if (typeof L === 'function') {
      window.YN.lesson = function (i, j, k, tab) {
        cur.i = i; cur.j = j; cur.k = k;
        try { open(i, j, k); } catch (e) { }
        return L.apply(this, arguments);
      };
    }
    if (typeof A === 'function') {
      window.YN.answer = function (el, oi, right) {
        try {
          if (!right) {
            var q = '', card = el && el.parentNode;
            if (card) { var b = card.querySelector('b'); if (b) q = b.textContent || ''; }
            var ci = cur.i, cj = cur.j, ck = cur.k;
            if (ci == null) { var last = JS('v2_last', null); if (last) { ci = last.i; cj = last.j; ck = last.k; } }
            if (ci != null) wrong(ci, cj, ck, q);
          }
        } catch (e) { }
        return A.apply(this, arguments);
      };
    }
    var SRS = window.YN.srsAdd;
    if (typeof SRS === 'function') {
      window.YN.srsAdd = function (q, right, given, src) {
        try {
          var ci = cur.i, cj = cur.j, ck = cur.k;
          if (ci == null) { var last = JS('v2_last', null); if (last) { ci = last.i; cj = last.j; ck = last.k; } }
          wrong(ci == null ? 'x' : ci, cj == null ? 'x' : cj, ck == null ? 'x' : ck, q);
        } catch (e) { }
        return SRS.apply(this, arguments);
      };
    }
    window.YN.__stHooked = 1;
  }
  var tries = 0;
  var t = setInterval(function () { hook(); if (window.YN && window.YN.__stHooked) clearInterval(t); if (++tries > 60) clearInterval(t); }, 500);

  window.YNST = { open: open, wrong: wrong, data: all, push: push };
})();
