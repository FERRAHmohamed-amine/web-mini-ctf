/*
 * app.js — Web Mini CTF shell.
 * Renders the challenge cards, verifies submitted flags against SHA-256 hashes,
 * persists progress in localStorage, and exposes the window.CTF helper namespace.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'webmini:progress';
  var progress = {};
  var toastTimer = null;

  function mountFor(id) {
    return function (root) {
      var registry = window.CTFChallenges || {};
      var challengeModule = registry[id];
      if (!challengeModule || typeof challengeModule.mount !== 'function') {
        root.textContent = 'This challenge module failed to load. Check the files in js/challenges/.';
        return;
      }
      challengeModule.mount(root);
    };
  }

  var CHALLENGES = [
    {
      id: '01-view-source',
      title: 'Hidden in Plain Sight',
      category: 'Information Disclosure',
      difficulty: 'Easy',
      description: 'A developer left an embarrassing note in the page markup. Find it without touching the UI.',
      explanation: 'HTML comments are delivered to every visitor. View Source exposes them, so never place secrets, credentials, or internal notes in markup. Remove comments with a build/review step before shipping.',
      mount: mountFor('01-view-source')
    },
    {
      id: '02-decode-chain',
      title: 'Decode Chain',
      category: 'Encoding',
      difficulty: 'Easy',
      description: 'A flag was wrapped in three classic encodings: Base64, ROT13, and Hex. Peel back each layer in the right order.',
      explanation: 'To reverse layered encoding, undo the layers from the outside in: Hex, then ROT13, then Base64. Encoding is not encryption — anyone can reverse it.',
      mount: mountFor('02-decode-chain')
    },
    {
      id: '03-client-gate',
      title: 'Client-Side Gate',
      category: 'Client-Side Auth Bypass',
      difficulty: 'Easy',
      description: 'This login form checks your credentials in JavaScript. Read the source, find the hardcoded credentials, and reach the success branch.',
      explanation: 'Client-side checks run in the browser, so users can read, edit, or skip them. Authentication and authorization must be enforced on a trusted server — never by hiding logic in JavaScript.',
      mount: mountFor('03-client-gate')
    },
    {
      id: '04-cookie-monster',
      title: 'Cookie Monster',
      category: 'Cookie Tampering',
      difficulty: 'Easy',
      description: 'The admin panel trusts a cookie named isAdmin a little too much. Make the page believe you are an administrator.',
      explanation: 'Cookies live on the user\u2019s machine and are editable unless their integrity is protected. Never trust a client-side isAdmin flag; use server-side sessions or signed, HttpOnly tokens.',
      mount: mountFor('04-cookie-monster')
    },
    {
      id: '05-sql-puzzle',
      title: 'SQL Logic Puzzle',
      category: 'SQL Injection (Simulated)',
      difficulty: 'Medium',
      description: 'A simulated login lookup pastes your username straight into a SQL query. Make the WHERE clause always true and sign in as the first user.',
      explanation: 'Concatenating input into SQL lets attackers change the query\u2019s logic. Use parameterized queries (prepared statements) with bound parameters, input validation, and least-privilege database accounts.',
      mount: mountFor('05-sql-puzzle')
    },
    {
      id: '06-jwt-none',
      title: 'JWT "none"',
      category: 'JWT Algorithm Confusion (Simulated)',
      difficulty: 'Medium',
      description: 'This simulated JWT verifier trusts the token\u2019s own alg header. Forge a token that gives you admin access without signing anything.',
      explanation: 'Accepting alg: none — or letting the token choose its own algorithm — can bypass signature checks. Pin the expected algorithm, reject none, verify signatures server-side, and never trust unsigned claims like admin.',
      mount: mountFor('06-jwt-none')
    }
  ];

  // ---------------------------------------------------------------------------
  // Small DOM helpers
  // ---------------------------------------------------------------------------

  function makeEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function findCard(id) {
    var cards = document.querySelectorAll('.challenge-card');
    for (var i = 0; i < cards.length; i += 1) {
      if (cards[i].getAttribute('data-challenge-id') === id) return cards[i];
    }
    return null;
  }

  function setMessage(element, text, kind) {
    if (!element) return;
    element.textContent = text || '';
    element.classList.toggle('is-error', kind === 'error');
    element.classList.toggle('is-success', kind === 'success');
  }

  // ---------------------------------------------------------------------------
  // Progress persistence
  // ---------------------------------------------------------------------------

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      var clean = {};
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        CHALLENGES.forEach(function (challenge) {
          if (parsed[challenge.id] === true) clean[challenge.id] = true;
        });
      }
      return clean;
    } catch (error) {
      console.warn('[web-mini-ctf] Could not read saved progress:', error);
      return {};
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn('[web-mini-ctf] Could not save progress:', error);
    }
  }

  function isSolved(id) {
    return progress[id] === true;
  }

  // ---------------------------------------------------------------------------
  // Public namespace used by challenge modules
  // ---------------------------------------------------------------------------

  /**
   * Reveal a flag inside a challenge card's [data-flag-reveal] slot.
   * Challenge modules call this only from their success branch.
   */
  function revealFlag(id, flagText) {
    var card = findCard(String(id));
    if (!card) return false;
    var slot = card.querySelector('[data-flag-reveal]');
    if (!slot) return false;
    if (typeof flagText === 'string' && flagText.length > 0) {
      slot.textContent = flagText;
    } else if (!slot.textContent) {
      return false;
    }
    slot.hidden = false;
    return true;
  }

  window.CTF = {
    revealFlag: revealFlag,
    isSolved: isSolved,
    checkSolved: isSolved,
    getProgress: function () {
      return Object.assign({}, progress);
    },
    challengeIds: CHALLENGES.map(function (challenge) { return challenge.id; })
  };

  // ---------------------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------------------

  function showToast(message, kind) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.dataset.kind = kind || 'info';
    toast.hidden = false;
    toast.classList.remove('is-visible');
    void toast.offsetWidth; // restart the entrance animation
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      toast.hidden = true;
      toastTimer = null;
    }, 4200);
  }

  // ---------------------------------------------------------------------------
  // Flag submission and solved state
  // ---------------------------------------------------------------------------

  function handleFlagSubmit(challenge, input, messageEl) {
    var rawValue = input.value;
    var value = rawValue.trim();

    if (!value) {
      input.setAttribute('aria-invalid', 'true');
      setMessage(messageEl, 'Enter a flag first.', 'error');
      input.focus();
      showToast('Enter a flag before submitting.', 'error');
      return;
    }

    var expected = window.CTF_FLAGS && window.CTF_FLAGS[challenge.id];
    if (!expected || typeof window.sha256 !== 'function') {
      setMessage(messageEl, 'Flag verification is unavailable. Reload the page and try again.', 'error');
      showToast('Verification could not run. Reload and try again.', 'error');
      return;
    }

    var submittedHash = window.sha256(value).toLowerCase();
    if (submittedHash === String(expected).toLowerCase()) {
      input.removeAttribute('aria-invalid');
      input.value = '';
      markSolved(challenge.id);
      var allSolved = CHALLENGES.every(function (item) { return isSolved(item.id); });
      if (allSolved) {
        showToast('Correct! That was the final flag — all 6 challenges solved.', 'success');
      } else {
        showToast('Correct! Challenge ' + challenge.id.slice(0, 2) + ' solved.', 'success');
      }
      return;
    }

    input.setAttribute('aria-invalid', 'true');
    setMessage(messageEl, 'Incorrect flag. Check it character by character and try again.', 'error');
    showToast('Not quite — that flag does not match.', 'error');
  }

  function markSolved(id) {
    if (isSolved(id)) return false;
    progress[id] = true;
    saveProgress();

    var card = findCard(id);
    if (card) {
      card.classList.add('is-solved');
      var flagPanel = card.querySelector('.flag-panel');
      var solvedPanel = card.querySelector('.solved-panel');
      if (flagPanel) flagPanel.hidden = true;
      if (solvedPanel) solvedPanel.hidden = false;
    }

    updateProgressUI();
    return true;
  }

  // ---------------------------------------------------------------------------
  // Scoreboard and header progress
  // ---------------------------------------------------------------------------

  function renderScoreboard() {
    var list = document.getElementById('scoreboard-list');
    if (!list) return;
    list.textContent = '';

    CHALLENGES.forEach(function (challenge) {
      var solved = isSolved(challenge.id);
      var item = makeEl('li');
      var link = makeEl('a', 'score-item' + (solved ? ' is-solved' : ''));
      link.href = '#challenge-' + challenge.id;
      link.setAttribute('aria-label', 'Challenge ' + challenge.id.slice(0, 2) + ', ' + challenge.title + ' — ' + (solved ? 'solved' : 'unsolved'));

      link.appendChild(makeEl('span', 'score-index', challenge.id.slice(0, 2)));
      link.appendChild(makeEl('span', 'score-name', challenge.title));
      link.appendChild(makeEl('span', 'score-status', solved ? 'Solved' : 'Unsolved'));
      item.appendChild(link);
      list.appendChild(item);
    });
  }

  function updateProgressUI() {
    var total = CHALLENGES.length;
    var solvedCount = CHALLENGES.filter(function (challenge) { return isSolved(challenge.id); }).length;
    var percent = total ? Math.round((solvedCount / total) * 100) : 0;
    var allSolved = solvedCount === total;

    var text = document.getElementById('progress-text');
    var percentEl = document.getElementById('progress-percent');
    var fill = document.getElementById('progress-fill');
    var track = document.getElementById('progress-track');
    var panel = document.getElementById('progress-panel');
    var summary = document.getElementById('scoreboard-summary');

    if (text) text.textContent = solvedCount + ' / ' + total + ' solved';
    if (percentEl) percentEl.textContent = percent + '%';
    if (fill) fill.style.width = percent + '%';
    if (track) {
      track.setAttribute('aria-valuenow', String(solvedCount));
      track.setAttribute('aria-valuetext', solvedCount + ' of ' + total + ' challenges solved');
    }
    if (panel) panel.classList.toggle('is-complete', allSolved);
    if (summary) {
      summary.textContent = allSolved
        ? total + ' of ' + total + ' flags captured — board cleared!'
        : solvedCount + ' of ' + total + ' flags captured';
    }

    renderScoreboard();
  }

  // ---------------------------------------------------------------------------
  // Card rendering
  // ---------------------------------------------------------------------------

  function buildCard(challenge, index) {
    var card = makeEl('article', 'challenge-card' + (isSolved(challenge.id) ? ' is-solved' : ''));
    card.id = 'challenge-' + challenge.id;
    card.setAttribute('data-challenge-id', challenge.id);
    card.setAttribute('aria-labelledby', 'title-' + challenge.id);

    var header = makeEl('header', 'card-header');
    var topline = makeEl('div', 'card-topline');
    topline.appendChild(makeEl('span', 'challenge-number', 'Challenge ' + challenge.id.slice(0, 2)));

    var badges = makeEl('div', 'badges');
    badges.appendChild(makeEl('span', 'badge badge-category', challenge.category));
    badges.appendChild(makeEl('span', 'badge badge-difficulty badge-' + challenge.difficulty.toLowerCase(), challenge.difficulty));
    topline.appendChild(badges);
    header.appendChild(topline);

    var title = makeEl('h3', 'card-title', challenge.title);
    title.id = 'title-' + challenge.id;
    header.appendChild(title);
    header.appendChild(makeEl('p', 'card-description', challenge.description));
    card.appendChild(header);

    card.appendChild(makeEl('div', 'challenge-interactive'));

    // Flag submission panel
    var flagPanel = makeEl('div', 'flag-panel');
    var form = makeEl('form', 'flag-form');
    form.noValidate = true;

    var inputId = 'flag-' + challenge.id;
    var messageId = 'flag-message-' + challenge.id;
    var label = makeEl('label', 'flag-label', 'Submit flag');
    label.htmlFor = inputId;

    var row = makeEl('div', 'flag-row');
    var input = document.createElement('input');
    input.type = 'text';
    input.id = inputId;
    input.name = 'flag';
    input.placeholder = 'CTF{...}';
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.spellcheck = false;
    input.setAttribute('aria-describedby', messageId);

    var submit = makeEl('button', 'btn btn-primary', 'Submit');
    submit.type = 'submit';

    var message = makeEl('p', 'form-message');
    message.id = messageId;
    message.setAttribute('role', 'status');
    message.setAttribute('aria-live', 'polite');

    row.appendChild(input);
    row.appendChild(submit);
    form.appendChild(label);
    form.appendChild(row);
    form.appendChild(message);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      handleFlagSubmit(challenge, input, message);
    });

    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid') === 'true') {
        input.removeAttribute('aria-invalid');
        setMessage(message, '', '');
      }
    });

    flagPanel.appendChild(form);
    card.appendChild(flagPanel);

    // Solved panel
    var solvedPanel = makeEl('div', 'solved-panel');
    solvedPanel.hidden = true;
    var solvedHeading = makeEl('div', 'solved-heading');
    var solvedIcon = makeEl('span', 'solved-icon', '\u2713');
    solvedIcon.setAttribute('aria-hidden', 'true');
    solvedHeading.appendChild(solvedIcon);
    solvedHeading.appendChild(makeEl('span', 'solved-title', 'Challenge solved'));
    solvedPanel.appendChild(solvedHeading);
    solvedPanel.appendChild(makeEl('p', 'solved-explanation', challenge.explanation));
    if (isSolved(challenge.id)) solvedPanel.hidden = false;
    if (isSolved(challenge.id)) flagPanel.hidden = true;
    card.appendChild(solvedPanel);

    return card;
  }

  function renderChallenges() {
    var grid = document.getElementById('challenges');
    if (!grid) return;
    grid.textContent = '';
    var fragment = document.createDocumentFragment();
    CHALLENGES.forEach(function (challenge, index) {
      fragment.appendChild(buildCard(challenge, index));
    });
    grid.appendChild(fragment);

    // Mount modules only after every card is attached, so a module that reveals
    // its flag during mount (for example, a pre-set admin cookie) can find its slot.
    CHALLENGES.forEach(function (challenge) {
      var card = findCard(challenge.id);
      var interactive = card ? card.querySelector('.challenge-interactive') : null;
      if (!interactive) return;
      try {
        challenge.mount(interactive);
      } catch (error) {
        console.error('[web-mini-ctf] Failed to mount ' + challenge.id + ':', error);
        interactive.textContent = 'This challenge failed to load. Check the console for details.';
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Reset and init
  // ---------------------------------------------------------------------------

  function resetProgress() {
    progress = {};
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('[web-mini-ctf] Could not clear saved progress:', error);
    }
    // Let modules reset any state they keep outside localStorage (for example, the demo cookie).
    document.dispatchEvent(new CustomEvent('ctf:reset'));
    renderChallenges();
    updateProgressUI();
    showToast('Progress reset. All six challenges are unsolved again.', 'info');
  }

  function init() {
    progress = loadProgress();
    var resetButton = document.getElementById('reset-progress');
    if (resetButton) resetButton.addEventListener('click', resetProgress);
    renderChallenges();
    updateProgressUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
