/*
 * 02-decode-chain — Decode Chain (Encoding)
 * The encoder applied Base64, then ROT13, then Hex:
 *   ENCODED = hex(rot13(base64(flag)))
 * So decoding peels the layers from the outside in: Hex -> ROT13 -> Base64.
 * The buttons are laid out in encoding order (Base64, ROT13, Hex) and unlock
 * one at a time in reverse. The plaintext flag never appears in this file.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '02-decode-chain';

  // Precomputed hex(rot13(base64(flag))) for this challenge.
  var ENCODED = '443145547232446d4c6d4f785a3138306f546b737154746d4b337030724b303d';

  // Decode order, outermost layer first.
  var STAGES = [
    {
      key: 'hex',
      label: 'Hex decode',
      transform: function (value) {
        if (typeof value !== 'string' || value.length % 2 !== 0 || /[^0-9a-f]/i.test(value)) {
          throw new Error('Invalid hex input');
        }
        var output = '';
        for (var i = 0; i < value.length; i += 2) {
          output += String.fromCharCode(parseInt(value.substr(i, 2), 16));
        }
        return output;
      }
    },
    {
      key: 'rot13',
      label: 'ROT13',
      transform: function (value) {
        return value.replace(/[a-zA-Z]/g, function (character) {
          var base = character <= 'Z' ? 65 : 97;
          return String.fromCharCode(((character.charCodeAt(0) - base + 13) % 26) + base);
        });
      }
    },
    {
      key: 'base64',
      label: 'Base64 decode',
      transform: function (value) {
        return window.atob(value);
      }
    }
  ];

  function mount(root) {
    root.innerHTML = [
      '<p class="decode-copy">The encoder wrapped the flag in this order: <strong>Base64 &rarr; ROT13 &rarr; Hex</strong>. Undo the layers from the outside in &mdash; each button unlocks once the layer around it is gone.</p>',
      '<pre class="decode-output" data-decode-output aria-live="polite" aria-label="Current ciphertext"></pre>',
      '<div class="decode-stages" role="group" aria-label="Decode layers; undo the encoding chain from the outside in">',
      '  <button type="button" class="btn btn-decode" data-stage="base64">Base64 decode</button>',
      '  <button type="button" class="btn btn-decode" data-stage="rot13">ROT13</button>',
      '  <button type="button" class="btn btn-decode" data-stage="hex">Hex decode</button>',
      '</div>',
      '<p class="inline-status" data-decode-status role="status" aria-live="polite"></p>',
      '<div class="flag-reveal" data-flag-reveal role="status" aria-live="polite" hidden></div>'
    ].join('\n');

    var outputEl = root.querySelector('[data-decode-output]');
    var statusEl = root.querySelector('[data-decode-status]');
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-stage]'));

    var stageIndex = 0;
    var currentValue = ENCODED;

    function setStatus(text, kind) {
      statusEl.textContent = text;
      statusEl.classList.toggle('is-error', kind === 'error');
      statusEl.classList.toggle('is-success', kind === 'success');
    }

    function render() {
      outputEl.textContent = currentValue;

      buttons.forEach(function (button) {
        var key = button.getAttribute('data-stage');
        var stagePosition = -1;
        STAGES.forEach(function (stage, index) {
          if (stage.key === key) stagePosition = index;
        });

        var isNext = stagePosition === stageIndex;
        var isDone = stagePosition < stageIndex;
        button.disabled = !isNext;
        button.classList.toggle('is-next', isNext);
        button.classList.toggle('is-done', isDone);

        if (isDone) {
          button.textContent = STAGES[stagePosition].label + ' \u2713';
          button.setAttribute('aria-label', STAGES[stagePosition].label + ' — done');
        } else {
          button.textContent = STAGES[stagePosition].label;
          button.removeAttribute('aria-label');
        }
      });

      if (stageIndex >= STAGES.length) {
        setStatus('All three layers removed — the flag is revealed below.', 'success');
      } else if (stageIndex === 0) {
        setStatus('0 of 3 layers removed. Start with the outermost layer.', '');
      } else {
        setStatus(stageIndex + ' of 3 layers removed. Click the next unlocked layer.', '');
      }
    }

    function applyStage(stage) {
      if (!stage) return;
      try {
        currentValue = stage.transform(currentValue);
      } catch (error) {
        setStatus('That layer could not be decoded. Check the order and try again.', 'error');
        return;
      }

      stageIndex += 1;
      if (stageIndex >= STAGES.length) {
        render();
        if (window.CTF && typeof window.CTF.revealFlag === 'function') {
          window.CTF.revealFlag(ID, currentValue);
        }
      } else {
        render();
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var key = button.getAttribute('data-stage');
        var nextStage = STAGES[stageIndex];
        if (!nextStage) return;
        if (nextStage.key !== key) {
          setStatus('Not yet — undo the outer layers first.', 'error');
          return;
        }
        applyStage(nextStage);
      });
    });

    render();
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
