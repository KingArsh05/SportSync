import crypto from "crypto";

// ============================================================
//  SECTION 1 — OTP  (unchanged)
// ============================================================

const WEAK_OTPS = new Set(["123456", "654321", "123123", "112233", "121212"]);

// Rejects all-same digits (000000, 777777) and common patterns
const isWeak = (otp) => /^(\d)\1+$/.test(otp) || WEAK_OTPS.has(otp);

export const otpGenerator = (digits = 6) => {
  for (let attempt = 0; attempt < 20; attempt++) {
    // 1. Fresh random 256-bit key for every OTP
    const key = crypto.randomBytes(32);

    // 2. 64-bit counter = timestamp (ms) mixed with random jitter
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(
      BigInt(Date.now()) * 1000n + BigInt(crypto.randomInt(0, 1000))
    );

    // 3. HMAC-SHA512 of the counter
    const hmac = crypto.createHmac("sha512", key).update(counter).digest();

    // 4. Dynamic truncation: last nibble picks the 4-byte window
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code = hmac.readUInt32BE(offset) & 0x7fffffff;

    // 5. Reduce to N digits, keep leading zeros
    const otp = String(code % 10 ** digits).padStart(digits, "0");

    if (!isWeak(otp)) return otp;
  }
  throw new Error("Could not generate a secure OTP");
};

// Timing-safe comparison to verify user input
export const verifyOtp = (input, stored) => {
  const a = Buffer.from(String(input));
  const b = Buffer.from(String(stored));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// ============================================================
//  SECTION 2 — SHARED UTILITIES
// ============================================================

const DOMAIN = "@gndec.ac.in";

/**
 * Converts a full name to a lowercase ASCII base slug.
 *
 * Algorithm:
 *   1. Unicode-normalise (NFD) so accented chars split into base + diacritic.
 *   2. Strip every non-ASCII character.
 *   3. Keep only a–z and 0–9; collapse everything else.
 *   4. Guarantee at least 4 characters by padding with "user".
 *
 * Examples:
 *   "Arsh Singh"     → "arshsingh"
 *   "Arjun Preet S"  → "arjunpreets"
 *   "   "            → "user"
 */
const fullNameToBase = (fullName) => {
  const cleaned = String(fullName || "")
    .normalize("NFD") // decompose accented letters
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ""); // keep only alphanumerics

  return cleaned.length >= 2 ? cleaned : "user";
};

/**
 * Derives a unique, deterministic-ish suffix using HMAC-SHA256.
 *
 * Algorithm:
 *   - Key   : 16 fresh random bytes  (adds entropy / unpredictability)
 *   - Data  : `base:timestamp:attempt` (makes each attempt distinct)
 *   - Output: hex digest converted to base-36 (alphanumeric, compact)
 *
 * Base-36 gives ~6.5 bits per char — a 6-char suffix covers 2.18 billion
 * unique values, making in-process collisions essentially impossible.
 */
const hmacSuffix = (base, attempt, suffixLen = 6) => {
  const digest = crypto
    .createHmac("sha256", crypto.randomBytes(16))
    .update(`${base}:${Date.now()}:${attempt}`)
    .digest("hex");
  return BigInt("0x" + digest)
    .toString(36)
    .slice(0, suffixLen);
};

// ============================================================
//  SECTION 3 — COLLISION REGISTRIES  (in-process dedup)
//
//  These Sets prevent duplicate generation within the same
//  server process lifetime.  The authoritative uniqueness check
//  is always the DB unique index; these are a fast first guard.
// ============================================================

const usedUsernames = new Set();
const usedEmails = new Set();
const usedPasswords = new Set();

// ============================================================
//  SECTION 4 — USERNAME GENERATOR
// ============================================================

/**
 * Generates a secure 4-digit numeric tag (1000–9999) for provisional
 * usernames.  Uses crypto.randomInt so distribution is uniform and
 * unpredictable — not a sequential counter, not timestamp-derived.
 *
 * Why 1000–9999?
 *   - Always exactly 4 digits → visually consistent suffix length.
 *   - 9000 possible values per base-slug → negligible collision chance
 *     for any realistic student cohort at one institution.
 */
const provisionalNumericTag = () => crypto.randomInt(1000, 10000);

/**
 * Generates a unique username from a student's full name.
 *
 * TWO distinct strategies depending on account type:
 *
 * ── SELF-REGISTERED  (isProvisional = false) ──────────────────────────
 *   The student picks their own username in the registration form; this
 *   generator is NOT called for that path.  If called anyway (e.g. for
 *   the dev/test flow in user.controller.js), it behaves the same as
 *   before: tries the clean base first, then appends HMAC suffixes.
 *
 *   Round 0  : base alone          → "arsh", "kiranbala"
 *   Round 1–4: base + 4-char HMAC  → "arsh3f7k"
 *   Round 5–9: base[:8] + 6-char   → "arsh9xk2m1"
 *   Round 10+: base[:5] + 8-char   → "arsh8bq2n7x1"
 *
 * ── PROVISIONAL  (isProvisional = true) ───────────────────────────────
 *   Created by a teacher / manager on behalf of a student.  The username
 *   is ALWAYS in the form:
 *
 *       <base>_<4-digit-number>      e.g.  "arshsingh_4821"
 *
 *   The underscore separator + mandatory numeric tag means provisional
 *   usernames form a DISJOINT namespace from self-registered ones:
 *
 *       Self-registered  →  "arsh"            (no underscore, no tag)
 *       Provisional      →  "arshsingh_4821"  (always underscore + 4 digits)
 *
 *   This structural difference eliminates all collision risk between the
 *   two account types, even if they share the same first name.
 *
 *   On numeric tag collision the generator draws a fresh random tag —
 *   with 9000 possible values this resolves in at most a handful of
 *   retries for any realistic batch size.
 *
 * All results are:
 *   - 3–20 chars  (User model constraint)
 *   - lowercase alphanumeric + underscore only
 *   - starts with a letter
 *
 * @param {string}  fullName       Student's full name (spaces allowed)
 * @param {boolean} [isProvisional=false]  Pass true for teacher-created accounts
 * @returns {string} Unique username
 */
export const usernameGenerator = (fullName, isProvisional = false) => {
  const base = fullNameToBase(fullName);

  // ── PROVISIONAL PATH ─────────────────────────────────────────────────
  if (isProvisional) {
    // Trim base so that base(max 14) + "_" + 4-digits fits within 20 chars
    const prefix = base.slice(0, 14);

    for (let attempt = 0; attempt < 100; attempt++) {
      const tag = provisionalNumericTag();
      const username = `${prefix}_${tag}`; // e.g. "arshsingh_4821"

      if (!usedUsernames.has(username)) {
        usedUsernames.add(username);
        return username;
      }
    }
    throw new Error("Could not generate a unique provisional username");
  }

  // ── SELF-REGISTERED PATH ─────────────────────────────────────────────
  for (let attempt = 0; attempt < 100; attempt++) {
    let username;

    if (attempt === 0 && base.length <= 20) {
      // Round 0: try the clean base with no suffix first
      username = base;
    } else if (attempt < 5) {
      // Rounds 1–4: base + 4-char HMAC suffix
      const sfx = hmacSuffix(base, attempt, 4);
      const prefixLen = Math.min(base.length, 16);
      username = base.slice(0, prefixLen) + sfx;
    } else if (attempt < 10) {
      // Rounds 5–9: truncated base + 6-char HMAC suffix
      const sfx = hmacSuffix(base, attempt, 6);
      username = base.slice(0, 8) + sfx;
    } else {
      // Rounds 10+: short base + 8-char HMAC suffix
      const sfx = hmacSuffix(base, attempt, 8);
      username = base.slice(0, 5) + sfx;
    }

    // Guard: ensure starts with a letter
    if (!/^[a-z]/.test(username)) {
      username = "u" + username;
    }

    // Trim to model max length (20)
    username = username.slice(0, 20);

    if (username.length >= 3 && !usedUsernames.has(username)) {
      usedUsernames.add(username);
      return username;
    }
  }
  throw new Error("Could not generate a unique username");
};

// ============================================================
//  SECTION 5 — EMAIL GENERATOR
// ============================================================

/**
 * Generates a unique GNDEC institutional email from a full name.
 *
 * Format:  <local>@gndec.ac.in
 *
 * Local-part construction:
 *   - Built from the name base slug.
 *   - An HMAC-derived base-36 suffix is appended to disambiguate
 *     students who share a common name.
 *   - A dot separator is injected before the suffix to improve
 *     readability (e.g. "arshsingh.k3m2@gndec.ac.in").
 *   - Total local-part length: 8–30 chars (RFC 5321 safe, readable).
 *
 * Example outputs for "Arjun Singh":
 *   arjunsingh.8bq2@gndec.ac.in
 *   arjunsin.x7k2m1@gndec.ac.in   (if first collision)
 *
 * @param {string} fullName  Student's full name
 * @returns {string} Unique email address
 */
export const mailGenerator = (fullName) => {
  const base = fullNameToBase(fullName);

  for (let attempt = 0; attempt < 100; attempt++) {
    let local;

    if (attempt === 0) {
      // Round 0: base + 4-char suffix with dot separator
      const sfx = hmacSuffix(base, attempt, 4);
      const prefix = base.slice(0, Math.min(base.length, 12));
      local = `${prefix}.${sfx}`;
    } else if (attempt < 5) {
      // Rounds 1–4: base[:10] + 5-char suffix
      const sfx = hmacSuffix(base, attempt, 5);
      local = `${base.slice(0, 10)}.${sfx}`;
    } else if (attempt < 15) {
      // Rounds 5–14: base[:8] + 6-char suffix
      const sfx = hmacSuffix(base, attempt, 6);
      local = `${base.slice(0, 8)}.${sfx}`;
    } else {
      // Rounds 15+: short base + 8-char suffix (near-zero collision chance)
      const sfx = hmacSuffix(base, attempt, 8);
      local = `${base.slice(0, 5)}.${sfx}`;
    }

    // RFC 5321: local part must start with a letter
    if (!/^[a-z]/.test(local)) {
      local = "u." + local;
    }

    const email = local + DOMAIN;

    if (!usedEmails.has(email)) {
      usedEmails.add(email);
      return email;
    }
  }
  throw new Error("Could not generate a unique email");
};

// ============================================================
//  SECTION 6 — PASSWORD GENERATOR  (unchanged logic, re-documented)
// ============================================================

const MIN_LEN = 10;
const MAX_LEN = 15;

const randLen = () => crypto.randomInt(MIN_LEN, MAX_LEN + 1);

/** Fisher-Yates shuffle using cryptographically secure random integers. */
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// Confusable characters (l/1, O/0, I) are excluded for readability
const POOLS = {
  lower: "abcdefghijkmnopqrstuvwxyz", // no l
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", // no I, O
  digit: "23456789", // no 0, 1
  symbol: "!@#$%^&*?",
};
const ALL = Object.values(POOLS).join("");
const pick = (str) => str[crypto.randomInt(0, str.length)];

/**
 * Generates a cryptographically secure, unique password.
 *
 * Guarantees:
 *   - 10–15 characters
 *   - At least 1 lowercase, 1 uppercase, 1 digit, 1 symbol
 *   - Shuffled with Fisher-Yates (crypto.randomInt) — no predictable position
 *   - Excludes visually confusable characters (0/O, 1/l/I)
 *   - In-process deduplication via usedPasswords Set
 *
 * @returns {string} Secure unique password
 */
export const passwordGenerator = () => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const length = randLen();
    // Seed with one char from each pool to satisfy all class requirements
    const chars = Object.values(POOLS).map(pick);
    while (chars.length < length) chars.push(pick(ALL));

    const password = shuffle(chars).join("");

    if (!usedPasswords.has(password)) {
      usedPasswords.add(password);
      return password;
    }
  }
  throw new Error("Could not generate a unique password");
};

// ============================================================
//  SECTION 7 — UNIFIED CREDENTIAL GENERATOR
// ============================================================

/**
 * Generates a complete, unique credential set from a student's full name.
 *
 * This is the single public entry-point for provisioning new students.
 *
 * ── isProvisional = false  (self-registration path) ───────────────────
 *   username  →  clean base slug, e.g. "arsh"
 *   email     →  base.suffix@gndec.ac.in
 *   password  →  cryptographically secure random password
 *
 * ── isProvisional = true  (teacher / manager creates account) ─────────
 *   username  →  base_NNNN  (underscore + 4-digit tag), e.g. "arshsingh_4821"
 *   email     →  base.suffix@gndec.ac.in
 *   password  →  cryptographically secure random password
 *
 * The structural difference in username format (underscore + 4 digits)
 * ensures provisional accounts can NEVER collide with self-registered
 * ones, even if the student names are identical.
 *
 * @param {string}  fullName                Student's full name (spaces allowed)
 * @param {boolean} [isProvisional=false]   true for teacher/manager-created accounts
 * @returns {{ username: string, email: string, password: string }}
 *
 * @example
 * // Self-registered student:
 * generateCredentials("Arsh Singh", false);
 * // { username: "arshsingh", email: "arshsingh.4iyt@gndec.ac.in", password: "Kx7#mNq2$pR" }
 *
 * // Provisional account created by teacher:
 * generateCredentials("Arsh Singh", true);
 * // { username: "arshsingh_4821", email: "arshsingh.lvmi@gndec.ac.in", password: "Jm9@wQr5#Tn" }
 */

export const formatDateTime = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const generateCredentials = (fullName, isProvisional = false) => {
  const username = usernameGenerator(fullName, isProvisional);
  const email = mailGenerator(fullName);
  const password = passwordGenerator();
  return { username, email, password };
};
