/*
 * 05-sql-puzzle — SQL Logic Puzzle (Simulated SQL Injection)
 * A toy string-concatenation parser, not a SQL engine. It builds the query text
 * for display and recognizes a classic tautology payload. Nothing is executed.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '05-sql-puzzle';

  function buildQuery(input) {
    return "SELECT * FROM users WHERE name = '" + input + "'";
  }

  // Accepts a classic tautology after a closing quote, with minor whitespace
  // and optional trailing comment. Examples: ' OR '1'='1   |   ' OR 1=1 --   |   " OR "1"="1
  function isTautologyPayload(input) {
    var normalized = String(input || '').trim().toLowerCase();
    var pattern = /['"]\s*or\s+['"]?1['"]?\s*=\s*['"]?1['"]?(?:\s*(?:--|#).*)?$/i;
    return pattern.test(normalized);
  }

  function simulateLookup(input) {
    var query = buildQuery(input);
    if (isTautologyPayload(input)) {
      return {
        query: query,
        status: 'authenticated',
        message: 'authenticated — WHERE clause is always TRUE; 4 rows returned (simulated).'
      };
    }
    return {
      query: query,
      status: 'denied',
      message: 'denied — 0 rows returned (simulated).'
    };
  }

  function mount(root) {
    root.innerHTML = [
      '<form class="sql-form" novalidate>',
      '  <div class="field">',
      '    <label for="sql-username">Username</label>',
      '    <div class="input-row">',
      '      <input id="sql-username" name="username" type="text" placeholder="e.g. alice" autocomplete="off" autocapitalize="off" spellcheck="false">',
      '      <button type="submit" class="btn btn-secondary">Run lookup</button>',
      '    </div>',
      '  </div>',
      '</form>',
      '<div class="debug-panel" aria-label="Simulated query debug output">',
      '  <div class="debug-row">',
      '    <span class="debug-label">Query</span>',
      '    <pre class="debug-code" data-sql-query></pre>',
      '  </div>',
      '  <div class="debug-row">',
      '    <span class="debug-label">Result</span>',
      '    <pre class="debug-code" data-sql-result role="status" aria-live="polite">Awaiting lookup&hellip;</pre>',
      '  </div>',
      '</div>',
      '<p class="sim-note"><span class="sim-badge" aria-hidden="true">SIM</span> This is a simulation — no real database is involved.</p>',
      '<p class="challenge-hint"><strong>Hint:</strong> The username is pasted inside single quotes. Close the quote, add <code>OR</code>, and follow it with a condition that is always true.</p>',
      '<div class="flag-reveal" data-flag-reveal role="status" aria-live="polite" hidden></div>'
    ].join('\n');

    var form = root.querySelector('.sql-form');
    var input = root.querySelector('#sql-username');
    var queryEl = root.querySelector('[data-sql-query]');
    var resultEl = root.querySelector('[data-sql-result]');
    var flagSlot = root.querySelector('[data-flag-reveal]');

    function paintQuery() {
      queryEl.textContent = buildQuery(input.value);
    }

    function hideFlag() {
      flagSlot.hidden = true;
      flagSlot.textContent = '';
    }

    input.addEventListener('input', function () {
      input.removeAttribute('aria-invalid');
      paintQuery();
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var raw = input.value;
      var result = simulateLookup(raw);

      queryEl.textContent = result.query;
      resultEl.textContent = result.message;
      resultEl.dataset.state = result.status;

      if (result.status === 'authenticated') {
        resultEl.dataset.state = 'authenticated';
        // The flag is revealed only when the simulated parser authenticates the lookup.
        window.CTF.revealFlag(ID, 'CTF{sql1_1nj3ct10n_b4s1cs}');
      } else {
        resultEl.dataset.state = 'denied';
        hideFlag();
        if (!raw.trim()) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
        }
      }
    });

    paintQuery();
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
