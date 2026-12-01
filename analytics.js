/* Empire analytics only. No game state or player text is collected. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('analytics-test')) return;
  let requested = false, sent = false;
  try { sent = sessionStorage.getItem('empire-analytics-start') === '1'; } catch (_) {}
  function flushStart() {
    if (!requested || sent || !window.goatcounter || typeof window.goatcounter.count !== 'function') return;
    try {
      window.goatcounter.count({path:'game-start', title:'Started playing Empire', event:true});
      sent = true;
      try { sessionStorage.setItem('empire-analytics-start','1'); } catch (_) {}
    } catch (_) {}
  }
  function actualPlay(event) {
    if (!event.isTrusted || sent) return;
    const intro = event.target.closest && event.target.closest('#intro-enter');
    const app = event.target.closest && event.target.closest('#app:not(.hidden)');
    if (!intro && !app) return;
    requested = true;
    flushStart();
  }
  document.addEventListener('click', actualPlay, {capture:true});
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' || event.key === ' ') actualPlay(event);
  }, {capture:true});
  const script = document.createElement('script');
  script.id = 'empire-goatcounter';
  script.dataset.goatcounter = 'https://empire-king-eg.goatcounter.com/count';
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.addEventListener('load', flushStart);
  document.head.appendChild(script);
})();
