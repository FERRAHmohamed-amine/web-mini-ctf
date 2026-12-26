/*
 * 01-view-source — Hidden in Plain Sight (Information Disclosure)
 * The flag lives in an HTML comment in index.html near #challenges.
 * This module only renders the hint panel; submission is handled by app.js.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '01-view-source';

  function mount(root) {
    root.innerHTML = [
      '<div class="terminal" role="group" aria-label="Example terminal session">',
      '  <div class="terminal-bar">',
      '    <span class="terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span>',
      '    <span class="terminal-title">index.html — source clue</span>',
      '  </div>',
      '  <pre class="terminal-body"><span class="terminal-prompt">$</span> grep -n "&lt;!--" index.html',
      '<span class="terminal-comment">&lt;!-- TODO(dev): ... comments still ship to every visitor ... --&gt;</span></pre>',
      '</div>',
      '<p class="challenge-hint"><strong>Hint:</strong> Right-click the page and choose <em>View Page Source</em>, or press <kbd>Ctrl</kbd>+<kbd>U</kbd> (<kbd>&#8984;</kbd>+<kbd>&#8997;</kbd>+<kbd>U</kbd> on macOS). Look near the challenge grid for a forgotten comment.</p>'
    ].join('\n');
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
