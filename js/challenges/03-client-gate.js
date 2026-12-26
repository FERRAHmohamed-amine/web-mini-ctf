/*
 * 03-client-gate — Client-Side Gate (Client-Side Auth Bypass)
 * A login check that runs entirely in the browser. Read the source, find the
 * hardcoded credentials, and reach the success branch that reveals the flag.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '03-client-gate';

  // TODO: move this server-side
  // Hardcoded demo credentials — a real login must never be checked in the browser.
  function checkAuth(username, password) {
    var validUser = 'admin';
    var validPass = 'hunter2';
    return username === validUser && password === validPass;
  }

  function mount(root) {
    root.innerHTML = [
      '<form class="gate-form" novalidate autocomplete="off">',
      '  <div class="form-grid">',
      '    <div class="field">',
      '      <label for="gate-username">Username</label>',
      '      <input id="gate-username" name="username" type="text" placeholder="Username" autocomplete="off" autocapitalize="off" spellcheck="false">',
      '    </div>',
      '    <div class="field">',
      '      <label for="gate-password">Password</label>',
      '      <input id="gate-password" name="password" type="password" placeholder="Password" autocomplete="off">',
      '    </div>',
      '  </div>',
      '  <div class="gate-actions">',
      '    <button type="submit" class="btn btn-secondary">Sign in</button>',
      '  </div>',
      '  <p class="inline-status" data-gate-status role="status" aria-live="polite">Sign in to access the admin panel.</p>',
      '</form>',
      '<div class="flag-reveal" data-flag-reveal role="status" aria-live="polite" hidden></div>'
    ].join('\n');

    var form = root.querySelector('.gate-form');
    var userInput = root.querySelector('#gate-username');
    var passInput = root.querySelector('#gate-password');
    var submitButton = root.querySelector('button[type="submit"]');
    var statusEl = root.querySelector('[data-gate-status]');
    var granted = false;

    function setStatus(text, kind) {
      statusEl.textContent = text;
      statusEl.classList.toggle('is-error', kind === 'error');
      statusEl.classList.toggle('is-success', kind === 'success');
    }

    [userInput, passInput].forEach(function (input) {
      input.addEventListener('input', function () {
        input.removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (granted) return;

      var username = userInput.value.trim();
      var password = passInput.value;

      if (!username || !password) {
        if (!username) userInput.setAttribute('aria-invalid', 'true');
        if (!password) passInput.setAttribute('aria-invalid', 'true');
        setStatus('Enter both a username and a password.', 'error');
        (!username ? userInput : passInput).focus();
        return;
      }

      if (checkAuth(username, password)) {
        granted = true;
        userInput.removeAttribute('aria-invalid');
        passInput.removeAttribute('aria-invalid');
        setStatus('Access granted. Welcome back, admin.', 'success');
        submitButton.textContent = 'Signed in \u2713';
        submitButton.disabled = true;
        // The flag is revealed only inside this success branch.
        window.CTF.revealFlag(ID, 'CTF{cl13nt_s1d3_1s_n0t_s3cur3}');
      } else {
        passInput.setAttribute('aria-invalid', 'true');
        setStatus('Access denied — invalid credentials. Remember: this check is running in your browser.', 'error');
        passInput.focus();
        passInput.select();
      }
    });
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
