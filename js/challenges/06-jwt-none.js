/*
 * 06-jwt-none — JWT "none" (Simulated JWT Algorithm Confusion)
 * A clearly simulated verifier: it decodes header and payload, ignores the
 * signature when alg is "none", and accepts only if admin is true.
 * It does not sign, validate, or contact any real service.
 */
(function () {
  'use strict';

  window.CTFChallenges = window.CTFChallenges || {};

  var ID = '06-jwt-none';

  var SAMPLE_HEADER = '{"alg":"RS256","typ":"JWT"}';
  var SAMPLE_PAYLOAD = '{"user":"guest","admin":false}';
  var SAMPLE_SIGNATURE = 'c2ltdWxhdGVkX3NpZ25hdHVyZV9ub3RfcmVhbA';

  function b64urlEncode(text) {
    var bytes = new TextEncoder().encode(String(text));
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(segment) {
    if (typeof segment !== 'string' || !/^[A-Za-z0-9_-]+$/.test(segment)) {
      throw new Error('Invalid base64url segment');
    }
    var base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) base64 += '=';
    var binary = window.atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  var SAMPLE_TOKEN = [
    b64urlEncode(SAMPLE_HEADER),
    b64urlEncode(SAMPLE_PAYLOAD),
    SAMPLE_SIGNATURE
  ].join('.');

  function parseJsonObject(text, label) {
    var parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      return { error: label + ' must be valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { error: label + ' must be a JSON object.' };
    }
    return { value: parsed };
  }

  function verifyToken(rawToken) {
    var token = String(rawToken || '').trim();
    if (!token) {
      return { ok: false, message: 'Rejected: paste a token before verifying.' };
    }

    var parts = token.split('.');
    if (parts.length < 2 || parts.length > 3 || !parts[0] || !parts[1]) {
      return { ok: false, message: 'Rejected: expected header.payload.signature (the signature may be empty when alg is "none").' };
    }

    var header;
    var payload;
    try {
      header = JSON.parse(b64urlDecode(parts[0]));
    } catch (error) {
      return { ok: false, message: 'Rejected: header is not valid base64url-encoded JSON.' };
    }
    try {
      payload = JSON.parse(b64urlDecode(parts[1]));
    } catch (error) {
      return { ok: false, message: 'Rejected: payload is not valid base64url-encoded JSON.' };
    }

    if (!header || typeof header !== 'object' || Array.isArray(header)) {
      return { ok: false, message: 'Rejected: header must decode to a JSON object.' };
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { ok: false, message: 'Rejected: payload must decode to a JSON object.' };
    }

    if (header.alg !== 'none') {
      var algorithm = typeof header.alg === 'string' ? header.alg : 'missing';
      return {
        ok: false,
        message: 'Rejected: alg "' + algorithm + '" requires a valid signature, which this simulated verifier cannot verify.'
      };
    }

    if (payload.admin !== true) {
      return { ok: false, message: 'Rejected: alg is "none", but the admin claim is not true.' };
    }

    return {
      ok: true,
      message: 'Accepted (simulated): alg is "none" and admin is true — the signature was ignored.'
    };
  }

  function mount(root) {
    root.innerHTML = [
      '<div class="field">',
      '  <div class="field-head">',
      '    <label for="jwt-token">Intercepted JWT — edit or paste a token</label>',
      '    <button type="button" class="link-button" data-reset-token>Reset token</button>',
      '  </div>',
      '  <textarea id="jwt-token" data-jwt-token rows="3" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>',
      '</div>',
      '<div class="jwt-editors">',
      '  <div class="field">',
      '    <label for="jwt-header">Header JSON editor</label>',
      '    <textarea id="jwt-header" data-jwt-header rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>',
      '  </div>',
      '  <div class="field">',
      '    <label for="jwt-payload">Payload JSON editor</label>',
      '    <textarea id="jwt-payload" data-jwt-payload rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>',
      '  </div>',
      '</div>',
      '<div class="jwt-actions">',
      '  <div class="helper-row" role="group" aria-label="JWT editing helpers">',
      '    <button type="button" class="btn btn-small" data-decode-header>Decode header</button>',
      '    <button type="button" class="btn btn-small" data-encode-header>Encode header</button>',
      '    <button type="button" class="btn btn-small" data-encode-payload>Encode payload</button>',
      '  </div>',
      '  <form class="verify-form" data-verify-form novalidate>',
      '    <button type="submit" class="btn btn-small btn-primary">Verify token</button>',
      '  </form>',
      '</div>',
      '<p class="inline-status" data-jwt-helper role="status" aria-live="polite">Edit the JSON, encode it into the token, then verify.</p>',
      '<p class="verify-result" data-verify-result role="status" aria-live="polite" hidden></p>',
      '<p class="sim-note"><span class="sim-badge" aria-hidden="true">SIM</span> Simulated verifier — do not test real JWTs without permission.</p>',
      '<div class="flag-reveal" data-flag-reveal role="status" aria-live="polite" hidden></div>'
    ].join('\n');

    var tokenEl = root.querySelector('[data-jwt-token]');
    var headerEl = root.querySelector('[data-jwt-header]');
    var payloadEl = root.querySelector('[data-jwt-payload]');
    var helperEl = root.querySelector('[data-jwt-helper]');
    var verifyResultEl = root.querySelector('[data-verify-result]');
    var verifyForm = root.querySelector('[data-verify-form]');
    var flagSlot = root.querySelector('[data-flag-reveal]');
    var decodeHeaderBtn = root.querySelector('[data-decode-header]');
    var encodeHeaderBtn = root.querySelector('[data-encode-header]');
    var encodePayloadBtn = root.querySelector('[data-encode-payload]');
    var resetTokenBtn = root.querySelector('[data-reset-token]');

    function setHelper(text, kind) {
      helperEl.textContent = text;
      helperEl.classList.toggle('is-error', kind === 'error');
      helperEl.classList.toggle('is-success', kind === 'success');
    }

    function hideFlag() {
      flagSlot.hidden = true;
      flagSlot.textContent = '';
    }

    function hideVerifyResult() {
      verifyResultEl.hidden = true;
      verifyResultEl.textContent = '';
      verifyResultEl.removeAttribute('data-state');
    }

    function readSegments() {
      var parts = tokenEl.value.trim().split('.');
      if (parts.length < 2 || parts.length > 3 || !parts[0] || !parts[1]) {
        setHelper('The token must contain at least header.payload before it can be edited.', 'error');
        tokenEl.setAttribute('aria-invalid', 'true');
        return null;
      }
      tokenEl.removeAttribute('aria-invalid');
      return parts;
    }

    function resetEditor() {
      tokenEl.value = SAMPLE_TOKEN;
      headerEl.value = SAMPLE_HEADER;
      payloadEl.value = SAMPLE_PAYLOAD;
      tokenEl.removeAttribute('aria-invalid');
      headerEl.removeAttribute('aria-invalid');
      payloadEl.removeAttribute('aria-invalid');
      setHelper('Edit the JSON, encode it into the token, then verify.', '');
      hideVerifyResult();
      hideFlag();
    }

    decodeHeaderBtn.addEventListener('click', function () {
      var parts = tokenEl.value.trim().split('.');
      if (!parts[0]) {
        setHelper('The token has no header segment to decode.', 'error');
        tokenEl.setAttribute('aria-invalid', 'true');
        return;
      }
      try {
        var decoded = JSON.parse(b64urlDecode(parts[0]));
        if (!decoded || typeof decoded !== 'object' || Array.isArray(decoded)) {
          throw new Error('Header is not an object');
        }
        headerEl.value = JSON.stringify(decoded);
        headerEl.removeAttribute('aria-invalid');
        setHelper('Header decoded from the token into the JSON editor.', 'success');
      } catch (error) {
        headerEl.setAttribute('aria-invalid', 'true');
        setHelper('Could not decode the token header as base64url JSON.', 'error');
      }
    });

    encodeHeaderBtn.addEventListener('click', function () {
      var parsedHeader = parseJsonObject(headerEl.value, 'Header');
      if (parsedHeader.error) {
        headerEl.setAttribute('aria-invalid', 'true');
        setHelper(parsedHeader.error, 'error');
        return;
      }
      var parts = readSegments();
      if (!parts) return;
      parts[0] = b64urlEncode(JSON.stringify(parsedHeader.value));
      tokenEl.value = parts.join('.');
      headerEl.removeAttribute('aria-invalid');
      hideVerifyResult();
      setHelper('Header JSON encoded and written into the token.', 'success');
    });

    encodePayloadBtn.addEventListener('click', function () {
      var parsedPayload = parseJsonObject(payloadEl.value, 'Payload');
      if (parsedPayload.error) {
        payloadEl.setAttribute('aria-invalid', 'true');
        setHelper(parsedPayload.error, 'error');
        return;
      }
      var parts = readSegments();
      if (!parts) return;
      parts[1] = b64urlEncode(JSON.stringify(parsedPayload.value));
      tokenEl.value = parts.join('.');
      payloadEl.removeAttribute('aria-invalid');
      hideVerifyResult();
      setHelper('Payload JSON encoded and written into the token.', 'success');
    });

    resetTokenBtn.addEventListener('click', resetEditor);

    verifyForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var result = verifyToken(tokenEl.value);
      verifyResultEl.hidden = false;
      verifyResultEl.textContent = result.message;
      verifyResultEl.dataset.state = result.ok ? 'accepted' : 'rejected';

      if (result.ok) {
        tokenEl.removeAttribute('aria-invalid');
        // The flag is revealed only when the simulated verifier accepts the forged token.
        window.CTF.revealFlag(ID, 'CTF{jwt_4lg_n0n3_4tt4ck}');
      } else {
        hideFlag();
        tokenEl.setAttribute('aria-invalid', 'true');
      }
    });

    resetEditor();
  }

  window.CTFChallenges[ID] = { mount: mount };
})();
