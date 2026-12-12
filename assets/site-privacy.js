// Basic consent mode. No Google script, iframe or measurement request before opt-in.
(() => {
  'use strict';
  const key = 'dcm_consent';
  const lifetime = 180 * 86400;
  const property = 'G-M6Z2J38RDH';
  const notice = document.getElementById('dcm-notice');
  const dialog = document.getElementById('dcm-preferences');
  const analytics = document.getElementById('dcm-analytics');
  const status = document.getElementById('dcm-status');
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('dcm-choices') : null;
  const announce = text => {
    status.textContent = text;
    setTimeout(() => { if (status.textContent === text) status.textContent = ''; }, 4500);
  };
  let loaded = false;
  let expiry;
  function read() {
    try {
      const row = document.cookie.split('; ').find(part => part.startsWith(key + '='));
      const match = row && /^v1\.(yes|no)\.(\d+)$/.exec(row.slice(key.length+1));
      if (match) {
        const remaining = Number(match[2]) + lifetime*1000 - Date.now();
        if (remaining > 0 && remaining <= lifetime*1000) return {allow: match[1] === 'yes',remaining};
      }
    } catch { /* Treat unavailable cookies as no consent. */ }
    return null;
  }
  function clean() {
    // Limit removal to GA cookies. Cover the host and parent domain names.
    const host = location.hostname;
    const domains = ['', '; Domain=' + host, '; Domain=decastromedia.agency'];
    try {
      for (const pair of document.cookie.split('; ')) {
        const name = pair.split('=')[0];
        if (!/^_ga(?:_[\w-]+)?$/.test(name)) continue;
        for (const domain of domains) {
          document.cookie = name + '=; Path=/; Max-Age=0; Secure; SameSite=Lax' + domain;
        }
      }
    } catch {}
  }
  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + property] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',
      ad_user_data:'denied',ad_personalization:'denied'});
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag('consent','update',{analytics_storage:'granted'});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-KTB4BBD5';
    document.head.append(script);
  }
  function sync() {
    clearTimeout(expiry);
    const choice = read();
    notice.hidden = !!choice || dialog.open;
    if (choice) expiry = setTimeout(sync, Math.min(choice.remaining + 50, 2000000000));
    if (choice?.allow) { start(); return; }
    window['ga-disable-' + property] = true;
    clean();
    if (loaded) {
      gtag('consent','update',{analytics_storage:'denied'});
      location.reload();
    }
  }
  function save(granted) {
    try {
      document.cookie = key + '=v1.' + (granted ? 'yes' : 'no') + '.' + Date.now() +
        '; Path=/; Secure; SameSite=Lax; Max-Age=' + lifetime;
    } catch {}
    if (dialog.open) dialog.close();
    const saved = read();
    if (!saved || saved.allow !== granted) {
      notice.hidden = true;
      announce('Your browser could not save this choice. Analytics will stay off on this page.');
      if (loaded) {
        window['ga-disable-' + property] = true;
        clean();
        location.reload();
      }
      return;
    }
    channel?.postMessage('changed');
    sync();
    announce(granted ? 'Analytics enabled.' : 'Optional cookies off.');
  }
  document.querySelectorAll('[data-dcm-settings]').forEach(button => {
    button.addEventListener('click', () => {
      analytics.checked = !!read()?.allow;
      notice.hidden = true;
      dialog.showModal();
    });
  });
  document.querySelectorAll('[data-dcm-choice]').forEach(button => {
    button.addEventListener('click', () => save(button.dataset.dcmChoice === 'yes'));
  });
  dialog.addEventListener('close', () => { notice.hidden = !!read(); });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-save]').addEventListener('click', () => save(analytics.checked));
  channel?.addEventListener('message', sync);
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) sync();});
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="https://calendly.com/decastromedia/"]');
    if (link && loaded && read()?.allow) gtag('event','booking_link_click',{send_to:property});
  });
  sync();
})();
