/*
 * 04-cookie-monster — Cookie Monster (Cookie Tampering)
 * The page trusts a cookie named isAdmin. On first load it seeds isAdmin=false;
 * if document.cookie contains isAdmin=true, the refresh handler grants access.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '04-cookie-monster';
  var COOKIE_NAME = 'isAdmin';

  function readAdminState() {
    var raw = document.cookie ? document.cookie.split(';') : [];
    var found = false;
    var isAdmin = false;
    var values = [];

    raw.forEach(function (part) {
      var separator = part.indexOf('=');
      var name = (separator === -1 ? part : part.slice(0, separator)).trim();
      var value = separator === -1 ? '' : part.slice(separator + 1).trim();
      if (name !== COOKIE_NAME) return;
      found = true;
      try {
        value = decodeURIComponent(value);
      } catch (error) {
        // Keep the raw value if it is not valid URI encoding.
      }
      values.push(value);
      if (value === 'true') isAdmin = true;
    });

    return { found: found, isAdmin: isAdmin, values: values };
  }

  function writeAdminCookie(value) {
    document.cookie = COOKIE_NAME + '=' + encodeURIComponent(String(value)) + '; path=/; SameSite=Lax';
  }

  function expireAdminCookie(path) {
    document.cookie = COOKIE_NAME + '=; Max-Age=0; path=' + path + '; SameSite=Lax';
  }

  function clearAdminCookies() {
    var pathname = window.location.pathname || '/';
    var directory = pathname.replace(/[^/]*$/, '') || '/';
    var candidates = ['/', pathname, directory, directory.replace(/\/+$/, '') || '/'];
    var seen = {};

    candidates.forEach(function (path) {
      if (!path || seen[path]) return;
      seen[path] = true;
      expireAdminCookie(path);
    });
    writeAdminCookie(false);
  }

  // Reset progress also resets this demo's cookie, including copies set from devtools at a narrower path.
  document.addEventListener('ctf:reset', clearAdminCookies);

  function mount(root) {
    root.innerHTML = [
      '<div class="status-card" data-cookie-status role="status" aria-live="polite">',
      '  <span class="status-dot" aria-hidden="true"></span>',
      '  <div class="status-copy">',
      '    <p class="status-title" data-status-title>Access denied</p>',
      '    <p class="status-detail" data-status-detail>Checking the isAdmin cookie&hellip;</p>',
      '  </div>',
      '</div>',
      '<div class="button-row">',
      '  <button type="button" class="btn btn-secondary" data-refresh-access>Refresh access</button>',
      '</div>',
      '<p class="challenge-hint"><strong>Hint:</strong> Inspect your cookies in devtools (Application/Storage &rarr; Cookies), change <code>isAdmin</code> to <code>true</code>, then press <em>Refresh access</em>.</p>',
      '<div class="flag-reveal" data-flag-reveal role="status" aria-live="polite" hidden></div>'
    ].join('\n');

    var statusCard = root.querySelector('[data-cookie-status]');
    var statusTitle = root.querySelector('[data-status-title]');
    var statusDetail = root.querySelector('[data-status-detail]');
    var refreshButton = root.querySelector('[data-refresh-access]');
    var flagSlot = root.querySelector('[data-flag-reveal]');

    function refreshAccess() {
      var state = readAdminState();

      if (state.isAdmin) {
        statusCard.classList.add('is-granted');
        statusTitle.textContent = 'Access granted';
        statusDetail.textContent = 'isAdmin=true was found in document.cookie. The admin panel trusts whatever the browser sends.';
        // The flag is revealed only in this granted branch.
        window.CTF.revealFlag(ID, 'CTF{c00k13s_c4n_b3_t4mp3r3d}');
      } else {
        statusCard.classList.remove('is-granted');
        statusTitle.textContent = 'Access denied';
        statusDetail.textContent = 'No isAdmin=true cookie found (current value: ' + (state.found ? state.values.join(', ') : 'missing') + '). The cookie is set to isAdmin=false.';
        flagSlot.hidden = true;
        flagSlot.textContent = '';
      }
    }

    // Seed the default cookie on first load, but leave an existing isAdmin value intact.
    if (!readAdminState().found) {
      writeAdminCookie(false);
    }

    refreshButton.addEventListener('click', refreshAccess);
    refreshAccess();
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
