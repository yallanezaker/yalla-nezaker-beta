/* ذاكر معي — ماركر النسخة التجريبية
   بيميّز البيتا عن الموقع الأساسي: شريط ذهبي ثابت، عنوان تبويب، ومنع الفهرسة.
   ملحوظة: البيتا بتستخدم نفس قاعدة بيانات Firebase، فالاختبار بحساب تجريبي. */
(function () {
  'use strict';
  function add() {
    try { document.title = 'نسخة تجريبية · ذاكر معي'; } catch (e) { }
    try {
      if (!document.querySelector('meta[name="robots"]')) {
        var m = document.createElement('meta');
        m.name = 'robots'; m.content = 'noindex,nofollow';
        document.head.appendChild(m);
      }
    } catch (e) { }
    if (document.getElementById('ynBetaBar')) return;
    var bar = document.createElement('div');
    bar.id = 'ynBetaBar';
    bar.setAttribute('dir', 'rtl');
    bar.style.cssText = 'position:sticky;top:0;z-index:10000;background:#F2B544;color:#1F2A37;' +
      'font:600 12.5px/1.6 system-ui,Tahoma,sans-serif;text-align:center;padding:6px 12px;' +
      'border-bottom:1px solid #E0A63A;letter-spacing:0';
    bar.textContent = 'نسخة تجريبية — مش النسخة اللي الطلبة بتستخدمها. الاختبار بحساب تجريبي.';
    if (document.body && document.body.firstChild) document.body.insertBefore(bar, document.body.firstChild);
    else if (document.body) document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
  setTimeout(add, 1200);
})();
