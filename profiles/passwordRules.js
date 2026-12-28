// Password safety rules: what is weak, what is expired, which sites are skipped, how a new password is made.
// Pure functions without storage or network access. Classic script with a global, like profileStore.js.
(function (root) {
  const SETTINGS_KEY = 'passwordSafety';
  const DEFAULTS = Object.freeze({ enabled: true, maxAgeDays: 90, length: 20, skipLocal: true, skipSites: [] });
  const AGE_OPTIONS = [30, 60, 90, 180, 0]; // 0: never expires
  const LENGTH_OPTIONS = [16, 20, 24, 32];
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MIN_LENGTH = 12;

  const COMMON = new Set((
    'supervisor admin administrator root user guest test tester demo creatio bpmonline terrasoft sysadmin system '
    + 'password passw0rd p@ssw0rd p@ssword pass passwd secret changeme default welcome login master manager '
    + 'letmein qwerty qwertyuiop qwerty123 asdfgh asdfghjkl zxcvbn zxcvbnm 1q2w3e4r 1q2w3e4r5t 1qaz2wsx qazwsx '
    + 'abc123 abcdef abcd1234 a1b2c3d4 iloveyou dragon monkey football baseball sunshine princess shadow '
    + 'superman batman trustno1 michael jordan hunter killer freedom whatever starwars computer internet '
    + 'summer winter spring autumn monday january company office server database postgres oracle'
  ).split(' '));

  function normalizeSettings(raw) {
    const s = raw && typeof raw === 'object' ? raw : {};
    return {
      enabled: s.enabled !== false,
      maxAgeDays: AGE_OPTIONS.includes(s.maxAgeDays) ? s.maxAgeDays : DEFAULTS.maxAgeDays,
      length: LENGTH_OPTIONS.includes(s.length) ? s.length : DEFAULTS.length,
      skipLocal: s.skipLocal !== false,
      skipSites: Array.isArray(s.skipSites) ? s.skipSites.filter(x => typeof x === 'string') : [],
    };
  }

  // "https://Dev.example.com:8080/path", "dev.example.com:8080" or "dev.example.com" → "dev.example.com:8080".
  // Returns '' when the text is not a site address.
  function normalizeSite(text) {
    const value = String(text || '').trim();
    if (!value) return '';
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : `http://${value}`);
      return url.host.toLowerCase();
    } catch {
      return '';
    }
  }

  // Addresses that cannot be reached from the internet: loopback, private ranges, names without a dot
  function isLocalHost(hostname) {
    const host = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (!host) return false;
    if (host.includes(':')) return host === '::1' || /^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      const [a, b] = host.split('.').map(Number);
      return a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254);
    }
    return !host.includes('.') || host.endsWith('.localhost') || host.endsWith('.local');
  }

  // A skipped site without a port covers every port of that host
  function isSkippedSite(url, settings) {
    const site = normalizeSite(url);
    if (!site) return false;
    const { hostname } = new URL(`http://${site}`);
    if (settings.skipLocal && isLocalHost(hostname)) return true;
    return settings.skipSites.map(normalizeSite).some(skipped => skipped && (skipped === site || skipped === hostname));
  }

  // A profile without a URL is offered on every site with a Creatio-like login form, so its password goes to a
  // new site only after the user has agreed once. The agreement is for one profile and one origin: http and
  // https are different, since over http the password can be read on the way.
  function needsSiteApproval(profile, origin, { skipLocal, approved }) {
    if ((profile.url || '').trim()) return false;
    if (skipLocal && isLocalHost(new URL(origin).hostname)) return false;
    return !approved.some(a => a && a.origin === origin && a.username === profile.username
      && a.alias === (profile.alias || ''));
  }

  // null when the password is strong enough, else 'common' | 'username' | 'short' | 'simple'
  function weakness(password, username) {
    const value = String(password || '');
    const lower = value.toLowerCase();
    const name = String(username || '').trim().toLowerCase();
    if (COMMON.has(lower) || COMMON.has(lower.replace(/[^a-z]+$/, ''))) return 'common';
    if (name && (lower === name || (name.length >= 4 && lower.includes(name)))) return 'username';
    if (value.length < MIN_LENGTH) return 'short';
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(re => re.test(value)).length;
    if (new Set(lower).size < 6 || (kinds < 3 && value.length < 16)) return 'simple';
    return null;
  }

  // Whole days since the password was set, or null when that is unknown
  function ageDays(profile, now) {
    const since = profile.passwordChangedAt;
    return Number.isFinite(since) && since <= now ? Math.floor((now - since) / DAY_MS) : null;
  }

  // What is wrong with a profile's password on the given site ('' for a profile without a URL)
  function assess(profile, settings, url, now = Date.now()) {
    const ok = { weak: null, expired: false, days: null };
    if (!settings.enabled || isSkippedSite(url, settings)) return ok;
    const days = ageDays(profile, now);
    return {
      weak: weakness(profile.password, profile.username),
      expired: settings.maxAgeDays > 0 && days !== null && days >= settings.maxAgeDays,
      days,
    };
  }

  // Characters that people mix up (0/O, 1/l/I) and that need escaping in shells or markup are left out
  const SETS = ['abcdefghijkmnopqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!#%*+-=?@_'];
  const MIN_PER_SET = 2;

  // Uniform integer in [0, max): values above the last full multiple are thrown away, not wrapped
  function randomInt(max) {
    const limit = Math.floor(256 / max) * max;
    const buffer = new Uint8Array(1);
    do { root.crypto.getRandomValues(buffer); } while (buffer[0] >= limit);
    return buffer[0] % max;
  }

  const pick = chars => chars[randomInt(chars.length)];

  function generatePassword(length, username = '') {
    const all = SETS.join('');
    for (;;) {
      const chars = SETS.flatMap(set => Array.from({ length: MIN_PER_SET }, () => pick(set)));
      while (chars.length < length) chars.push(pick(all));
      for (let i = chars.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      const password = chars.join('');
      if (!weakness(password, username)) return password;
    }
  }

  root.ClioPasswords = {
    SETTINGS_KEY, DEFAULTS, AGE_OPTIONS, LENGTH_OPTIONS,
    normalizeSettings, normalizeSite, isLocalHost, isSkippedSite, needsSiteApproval, weakness, ageDays, assess, generatePassword,
  };
})(globalThis);
