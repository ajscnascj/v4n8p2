(() => {
  'use strict';

  const REG = 'https://ajrdeeugsvokjwntpuap.supabase.co/functions/v1/reg-p1';
  const SLOT = '9610f3121f1afa40';

  const $ = (s) => document.querySelector(s);
  let selectedRoute = 'A';
  let step = 1;
  let cachedState = null;

  const ACCENT_DARK_MAP = {
    '#ea580c': '#fb923c',
    '#0071e3': '#2997ff',
    '#5e5ce6': '#7d7aff',
    '#087e75': '#14b8a6',
    '#1d1d1f': '#e5e5ea',
    '#e11d48': '#fb7185',
  };

  function getContrastInk(hex) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return '#ffffff';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? '#141312' : '#ffffff';
  }

  function applyStudioPrefs(opts = {}) {
    let mode = opts.mode;
    if (!mode) {
      try { mode = localStorage.getItem('o-ui-mode') || 'studio'; } catch { mode = 'studio'; }
    }
    if (mode !== 'next' && mode !== 'studio' && mode !== 'classic') mode = 'studio';
    try { localStorage.setItem('o-ui-mode', mode); } catch {}
    if (!window.__O_LITE__) {
      document.body.classList.toggle('studio', mode === 'studio');
      document.body.classList.toggle('orange-next', mode === 'next');
    } else {
      document.body.classList.remove('studio', 'orange-next');
    }

    let dark = opts.dark;
    if (typeof dark !== 'boolean') {
      try { dark = localStorage.getItem('o-theme') === 'dark'; } catch { dark = false; }
    }
    try { localStorage.setItem('o-theme', dark ? 'dark' : 'light'); } catch {}
    document.body.classList.toggle('dark', dark);

    let grayscale = opts.grayscale;
    if (typeof grayscale !== 'boolean') {
      try { grayscale = localStorage.getItem('o-grayscale') !== '0'; } catch { grayscale = true; }
    }
    try { localStorage.setItem('o-grayscale', grayscale ? '1' : '0'); } catch {}
    document.body.classList.toggle('grayscale', grayscale);

    let accent = opts.accent;
    if (!accent) {
      try { accent = localStorage.getItem('o-accent') || '#ea580c'; } catch { accent = '#ea580c'; }
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(accent)) accent = '#ea580c';
    const low = accent.toLowerCase();
    try { localStorage.setItem('o-accent', low); } catch {}

    const resolvedAccent = grayscale ? (dark ? '#f4f4f4' : '#111111') : (dark ? (ACCENT_DARK_MAP[low] || low) : low);
    const ink = grayscale ? (dark ? '#111111' : '#ffffff') : getContrastInk(resolvedAccent);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--st-accent', resolvedAccent);
    rootStyle.setProperty('--st-accent-raw', grayscale ? '#111111' : low);
    rootStyle.setProperty('--st-accent-ink', ink);
    rootStyle.setProperty('--st-accent-soft', `color-mix(in srgb, ${resolvedAccent} ${dark ? '22%' : '13%'}, transparent)`);
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', grayscale ? (dark ? '#111111' : '#f5f5f5') : (dark ? '#141312' : '#ececef'));

    const themeBtn = $('#theme-toggle');
    if (themeBtn) themeBtn.textContent = dark ? 'الفاتح' : 'الداكن';
    const grayBtn = $('#gray-toggle');
    if (grayBtn) {
      grayBtn.textContent = grayscale ? 'إظهار الألوان' : 'درجات الرمادي';
      grayBtn.setAttribute('aria-pressed', String(grayscale));
    }
    const modeBtn = $('#ui-mode-toggle');
    if (modeBtn) modeBtn.textContent = mode === 'next' ? 'الواجهة: Orange Next' : (mode === 'studio' ? 'الواجهة: ستوديو' : 'الواجهة: الكلاسيكية');

    for (const sw of document.querySelectorAll('.st-swatch[data-accent]')) {
      sw.classList.toggle('active', sw.dataset.accent?.toLowerCase() === low);
    }
    const pick = $('#gate-accent-pick');
    if (pick && pick.value.toLowerCase() !== low) pick.value = low;

    if (typeof window.__O_ON_PREFS__ === 'function') {
      try { window.__O_ON_PREFS__({ mode, dark, grayscale, accent: low, resolvedAccent, ink }); } catch {}
    }
    return { mode, dark, grayscale, accent: low, resolvedAccent, ink };
  }

  window.__O_APPLY_PREFS__ = applyStudioPrefs;
  applyStudioPrefs();

  const themeToggleBtn = $('#theme-toggle');
  if (themeToggleBtn) {
    themeToggleBtn.onclick = () => {
      applyStudioPrefs({ dark: !document.body.classList.contains('dark') });
    };
  }
  const grayToggleBtn = $('#gray-toggle');
  if (grayToggleBtn) {
    grayToggleBtn.onclick = () => {
      applyStudioPrefs({ grayscale: !document.body.classList.contains('grayscale') });
    };
  }
  const uiModeBtn = $('#ui-mode-toggle');
  if (uiModeBtn) {
    uiModeBtn.onclick = () => {
      const cur = document.body.classList.contains('orange-next') ? 'next' : (document.body.classList.contains('studio') ? 'studio' : 'classic');
      const order = ['next', 'studio', 'classic'];
      const next = order[(order.indexOf(cur) + 1) % order.length];
      applyStudioPrefs({ mode: next });
    };
  }
  for (const sw of document.querySelectorAll('.st-swatch[data-accent]')) {
    sw.onclick = () => applyStudioPrefs({ accent: sw.dataset.accent });
  }
  const gatePick = $('#gate-accent-pick');
  if (gatePick) {
    gatePick.oninput = (e) => applyStudioPrefs({ accent: e.target.value });
  }

  for (const b of document.querySelectorAll('.rt-btn')) {
    b.onclick = () => {
      selectedRoute = b.dataset.route;
      for (const x of document.querySelectorAll('.rt-btn')) x.classList.toggle('active', x === b);
    };
  }

  const wireEye = (btnId, inpId) => {
    const btn = $(btnId);
    const inp = $(inpId);
    if (!btn || !inp) return;
    btn.onclick = () => {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.textContent = show ? 'إخفاء' : 'إظهار';
    };
  };
  wireEye('#toggle-pass', '#gate-pass');
  wireEye('#toggle-otp', '#gate-otp');

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return out;
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function toB64Url(str) {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function derivePbkdf2(password, saltHex) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 200000, hash: 'SHA-256' },
      km,
      256
    );
    return new Uint8Array(bits);
  }

  async function decryptGcm(key, pktBytes) {
    const iv = pktBytes.subarray(0, 12);
    const ct = pktBytes.subarray(12);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return new Uint8Array(pt);
  }

  async function sha256Bytes(bytes) {
    return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  }

  async function hmacHex(keyBytes, msg) {
    const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sigBytes = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)));
    return Array.from(sigBytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function buildRoutes(ep) {
    const out = {};
    if (ep.p && ep.r1) {
      const t = encodeURIComponent(toB64Url(ep.p));
      out[1] = {
        c: `${ep.r1}/s/0?t=${t}`,
        a: `${ep.r1}/s/1?t=${t}`,
        ws: ep.r1.replace(/^http/, 'ws') + `/s/2?sid={SID}&t=${t}`,
      };
    }
    if (ep.b && ep.r1) {
      const t = encodeURIComponent(toB64Url(ep.b));
      out[2] = {
        c: `${ep.r1}/s/0?t=${t}`,
        a: `${ep.r1}/s/1?t=${t}`,
        ws: ep.r1.replace(/^http/, 'ws') + `/s/2?sid={SID}&t=${t}`,
      };
    }
    if (ep.p && ep.r3) {
      const t = encodeURIComponent(toB64Url(ep.p));
      out[3] = {
        c: `${ep.r3}/s/0?t=${t}`,
        a: `${ep.r3}/s/1?t=${t}`,
        ws: ep.r3.replace(/^http/, 'ws') + `/s/2?sid={SID}&t=${t}`,
      };
    }
    if (ep.b && ep.r3) {
      const t = encodeURIComponent(toB64Url(ep.b));
      out[4] = {
        c: `${ep.r3}/s/0?t=${t}`,
        a: `${ep.r3}/s/1?t=${t}`,
        ws: ep.r3.replace(/^http/, 'ws') + `/s/2?sid={SID}&t=${t}`,
      };
    }
    if (ep.r5 && ep.rm) {
      const rm = encodeURIComponent(ep.rm);
      out[5] = {
        c: `${ep.r5}/s/0?room=${rm}`,
        a: `${ep.r5}/s/1?room=${rm}`,
        res: `${ep.r5}/s/resume?room=${rm}`,
        ws: ep.r5.replace(/^http/, 'ws') + `/s/2?room=${rm}&sid={SID}`,
        stateful: true,
      };
    }
    return out;
  }

  async function ensureAwake(reg, regKey, regKeyBits) {
    const pt0 = await decryptGcm(regKey, b64ToBytes(reg.payload));
    let ep = JSON.parse(new TextDecoder().decode(pt0));
    if (reg.awake && (ep.p || ep.b)) return ep;

    const wakeKey = await sha256Bytes(regKeyBits);
    const ts = Date.now();
    const sig = await hmacHex(wakeKey, `${SLOT}:${ts}`);
    const wakePromise = fetch(`${REG}/wake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slot: SLOT, ts, sig }),
    }).catch(() => {});

    // Fast-path: if primary stateful relay is already live, connect immediately!
    if (ep.r5 && ep.rm && (selectedRoute === 'A' || selectedRoute === '5')) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1600);
        const fastRes = await fetch(`${ep.r5}/s/0?room=${encodeURIComponent(ep.rm)}`, { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(t);
        if (fastRes.ok) {
          return ep;
        }
      } catch {}
    }
    await wakePromise;

    for (let i = 0; i < 14; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      const pollRes = await fetch(`${REG}/get?slot=${encodeURIComponent(SLOT)}`, { cache: 'no-store' });
      if (!pollRes.ok) continue;
      const cur = await pollRes.json();
      if (cur.awake) {
        const pt = await decryptGcm(regKey, b64ToBytes(cur.payload));
        ep = JSON.parse(new TextDecoder().decode(pt));
        if (ep.b) return ep;
        if (ep.p && i >= 2) {
          for (let j = 0; j < 2; j++) {
            await new Promise((r) => setTimeout(r, 1000));
            const r2 = await fetch(`${REG}/get?slot=${encodeURIComponent(SLOT)}`, { cache: 'no-store' });
            if (r2.ok) {
              const c2 = await r2.json();
              if (c2.awake) {
                const pt2 = await decryptGcm(regKey, b64ToBytes(c2.payload));
                const ep2 = JSON.parse(new TextDecoder().decode(pt2));
                if (ep2.b) return ep2;
              }
            }
          }
          return ep;
        }
      }
    }
    throw new Error('تعذر التجهيز — حاول مرة أخرى');
  }

  function showOtpStep(errText = '') {
    step = 2;
    $('#pass-wrap').hidden = true;
    $('#otp-wrap').hidden = false;
    $('#gate-pass').required = false;
    $('#gate-otp').required = true;
    $('#gate-otp').value = '';
    $('#gate-btn').textContent = 'تأكيد';
    $('#gate-msg').textContent = errText || 'أدخل الرمز';
    $('#gate').hidden = false;
    $('#app').hidden = true;
    $('#gate-otp').focus();
  }

  async function launchPortal(ep, pbkdf2KeyBytes, pass, otp, routeMode, regKey = null, regKeyBits = null) {
    if (!window.__ORANGE_BOOT__) {
      let binBuf;
      if (typeof window.__O_BUNDLE__ === 'string' && window.__O_BUNDLE__) {
        binBuf = b64ToBytes(window.__O_BUNDLE__);
      } else {
        const binRes = await fetch('d.bin?v=' + encodeURIComponent(window.__O_VER__ || Date.now()), { cache: 'no-store' });
        if (!binRes.ok) throw new Error('تعذر تحميل الحزمة');
        binBuf = new Uint8Array(await binRes.arrayBuffer());
      }
      const uiKey = await crypto.subtle.importKey('raw', hexToBytes(ep.uiKey), 'AES-GCM', false, ['decrypt']);
      const codeBytes = await decryptGcm(uiKey, binBuf);
      const codeStr = new TextDecoder().decode(codeBytes);
      const s = document.createElement('script');
      s.textContent = codeStr;
      document.body.appendChild(s);
    }
    try {
      const kB64 = btoa(String.fromCharCode(...pbkdf2KeyBytes));
      sessionStorage.setItem('o-sess', JSON.stringify({ kB64, otp, routeMode, ts: Date.now() }));
    } catch {}
    window.__ORANGE_BOOT__({
      routeMode,
      routes: buildRoutes(ep),
      pbkdf2KeyBytes,
      password: pass || '',
      otp,
      refreshRoutes: async () => {
        if (!regKey || !regKeyBits) return null;
        const regRes = await fetch(`${REG}/get?slot=${encodeURIComponent(SLOT)}`, { cache: 'no-store' });
        if (!regRes.ok) throw new Error('reg');
        const reg = await regRes.json();
        const freshEp = await ensureAwake(reg, regKey, regKeyBits);
        return buildRoutes(freshEp);
      },
      onOtpFail: (msg) => {
        try { sessionStorage.removeItem('o-sess'); } catch {}
        showOtpStep(msg);
      },
      onBootFail: (msg) => {
        try { sessionStorage.removeItem('o-sess'); } catch {}
        $('#gate').hidden = false;
        $('#app').hidden = true;
        $('#gate-msg').textContent = msg || 'فشل الاتصال';
      },
    });
  }

  try {
    const rawSess = sessionStorage.getItem('o-sess');
    if (rawSess) {
      const saved = JSON.parse(rawSess);
      if (saved?.kB64 && saved?.otp && Date.now() - (saved.ts || 0) < 25 * 60 * 1000) {
        (async () => {
          const keyBytes = b64ToBytes(saved.kB64);
          const regRes = await fetch(`${REG}/get?slot=${encodeURIComponent(SLOT)}`, { cache: 'no-store' });
          if (!regRes.ok) throw new Error('reg');
          const reg = await regRes.json();
          const km = await crypto.subtle.importKey('raw', keyBytes, 'HKDF', false, ['deriveBits']);
          const regKeyBits = new Uint8Array(await crypto.subtle.deriveBits(
            { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode('reg-v1') },
            km,
            256
          ));
          const regKey = await crypto.subtle.importKey('raw', regKeyBits, 'AES-GCM', false, ['decrypt']);
          const ep = await ensureAwake(reg, regKey, regKeyBits);
          await launchPortal(ep, keyBytes, '', saved.otp, saved.routeMode || selectedRoute, regKey, regKeyBits);
        })().catch(() => {
          try { sessionStorage.removeItem('o-sess'); } catch {}
        });
      }
    }
  } catch {}

  $('#gate-form').onsubmit = async (e) => {
    e.preventDefault();
    $('#gate-btn').disabled = true;

    try {
      if (step === 1) {
        const pass = $('#gate-pass').value;
        if (!pass) return;
        $('#gate-msg').textContent = 'جاري التحقق…';

        const regRes = await fetch(`${REG}/get?slot=${encodeURIComponent(SLOT)}`, { cache: 'no-store' });
        if (!regRes.ok) throw new Error('غير متاح حاليًا');
        const reg = await regRes.json();

        const pbkdf2KeyBytes = await derivePbkdf2(pass, reg.salt);
        const km = await crypto.subtle.importKey('raw', pbkdf2KeyBytes, 'HKDF', false, ['deriveBits']);
        const regKeyBits = new Uint8Array(await crypto.subtle.deriveBits(
          { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode('reg-v1') },
          km,
          256
        ));
        const regKey = await crypto.subtle.importKey('raw', regKeyBits, 'AES-GCM', false, ['decrypt']);

        try {
          await decryptGcm(regKey, b64ToBytes(reg.payload));
        } catch {
          throw new Error('كلمة السر غير صحيحة');
        }

        const wakePromise = ensureAwake(reg, regKey, regKeyBits);
        cachedState = { pbkdf2KeyBytes, regKey, regKeyBits, pass, wakePromise };
        showOtpStep();
        return;
      }

      const otp = $('#gate-otp').value.trim();
      if (!/^\d{4}$/.test(otp)) {
        $('#gate-msg').textContent = 'أدخل 4 أرقام';
        return;
      }
      $('#gate-msg').textContent = 'جاري الربط…';
      const ep = await cachedState.wakePromise;
      await launchPortal(ep, cachedState.pbkdf2KeyBytes, cachedState.pass, otp, selectedRoute, cachedState.regKey, cachedState.regKeyBits);
    } catch (err) {
      $('#gate-msg').textContent = err.message || 'فشل الدخول';
    } finally {
      $('#gate-btn').disabled = false;
    }
  };
})();
