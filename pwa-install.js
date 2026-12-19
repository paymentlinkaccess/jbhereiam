(() => {
  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(error => {
        console.warn('JB app setup could not register offline support.', error);
      });
    });
  }

  // Only show the install prompt inside a valid, unlocked package gallery.
  // The gallery engine marks invalid package links before this script loads.
  if (!document.body.classList.contains('gallery-page') ||
      document.body.classList.contains('gallery-invalid')) return;

  const card = document.getElementById('jbInstallCard') || (() => {
    const node = document.createElement('aside');
    node.className = 'jb-install-card';
    node.id = 'jbInstallCard';
    node.setAttribute('aria-label', 'Add JB to your Home Screen');
    node.innerHTML = '<div><span class="jb-install-kicker">IMPORTANT — SAVE YOUR ACCESS</span><h2>ADD JB TO YOUR HOME SCREEN</h2><p>Install JB on your phone so you can return to your unlocked gallery easily.</p><p class="jb-install-warning"><strong>⚠️ PLEASE READ:</strong> If you close this browser WITHOUT adding JB to your Home Screen, you may lose your easy access to this media. Add JB to your Home Screen before closing this page.</p></div><button id="jbInstallButton" type="button">＋ ADD TO HOME SCREEN</button><p class="jb-install-help" id="jbInstallHelp" hidden></p>';
    const anchor = document.querySelector('.gallery-nav, .top, main, .storefront');
    if (anchor) anchor.insertAdjacentElement('afterend', node);
    else document.body.prepend(node);
    return node;
  })();

  const button = document.getElementById('jbInstallButton');
  const help = document.getElementById('jbInstallHelp');
  if (!button || !card) return;
  if (isStandalone()) {
    card.hidden = true;
    return;
  }

  let installPrompt = null;
  const ua = navigator.userAgent || '';
  const isIOS = /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = isIOS && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    button.textContent = '＋ INSTALL JB APP';
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    card.hidden = true;
  });

  button.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (choice && choice.outcome === 'accepted') card.hidden = true;
      else {
        help.hidden = false;
        help.textContent = 'No problem. You can install JB later from your browser menu.';
      }
      return;
    }

    help.hidden = false;
    if (isSafari) {
      help.textContent = 'On your iPhone: tap the Share button (the square with the upward arrow), scroll down, choose “Add to Home Screen,” then tap “Add.”';
    } else if (isIOS) {
      help.textContent = 'Open this page in Safari, tap Share, choose “Add to Home Screen,” then tap “Add.”';
    } else {
      help.textContent = 'Open your browser menu (⋮ or Share), then choose “Install app” or “Add to Home Screen.” The wording varies by browser.';
    }
  });
})();