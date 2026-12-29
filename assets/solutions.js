/* Almmich source tracking 28/12: every WhatsApp click carries its page source. */
function almmichSourceUrl(href, path) {
  try {
    var u = new URL(href);
    if (u.hostname !== 'wa.me') return href;
    var src = '[src:' + (path || '/').replace(/^\//, '') + ']';
    var t = u.searchParams.get('text') || '';
    if (t.indexOf('[src:') === -1) u.searchParams.set('text', (t ? t + ' ' : '') + src);
    return u.toString();
  } catch (e) { return href; }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { almmichSourceUrl: almmichSourceUrl };
if (typeof document !== 'undefined') {
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href*="wa.me"]') : null;
    if (!a) return;
    a.href = almmichSourceUrl(a.href, location.pathname);
    if (typeof gtag === 'function') {
      gtag('event', 'whatsapp_click', { transport_type: 'beacon', page_path: location.pathname, link_location: 'solutions_source' });
      if (/estimateur/.test(location.pathname)) gtag('event', 'estimator_submit', { transport_type: 'beacon', page_path: location.pathname, source: 'estimator_whatsapp_source' });
    }
  }, true);
}
