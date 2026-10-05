import crypto from "crypto";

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

const DOMAIN = "@gndec.ac.in";
const MIN_LEN = 8;
const MAX_LEN = 15;

const usedEmails = new Set();
const usedPasswords = new Set();

const randLen = () => crypto.randomInt(MIN_LEN, MAX_LEN + 1);

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const hexToBase36 = (hex) => BigInt("0x" + hex).toString(36);

// ---------- EMAIL ----------
export const mailGenerator = (username) => {
  const clean =
    String(username || "").toLowerCase().replace(/[^a-z0-9]/g, "") || "user";

  for (let attempt = 0; attempt < 100; attempt++) {
    const length = randLen();

    const digest = crypto
      .createHmac("sha256", crypto.randomBytes(16))
      .update(`${clean}:${Date.now()}:${attempt}`)
      .digest("hex");
    const hash36 = hexToBase36(digest);

    const prefixLen = Math.min(clean.length, length - 3);
    let local = clean.slice(0, prefixLen) + hash36.slice(0, length - prefixLen);

    if (!/^[a-z]/.test(local)) {
      local = String.fromCharCode(97 + crypto.randomInt(0, 26)) + local.slice(1);
    }

    const email = local.slice(0, length) + DOMAIN;

    if (!usedEmails.has(email)) {
      usedEmails.add(email);
      return email;
    }
  }
  throw new Error("Could not generate a unique email");
};

// ---------- PASSWORD ----------
const POOLS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digit: "23456789",
  symbol: "!@#$%^&*?",
};
const ALL = Object.values(POOLS).join("");
const pick = (str) => str[crypto.randomInt(0, str.length)];

export const passwordGenerator = () => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const length = randLen();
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

// ---------- CREDENTIALS ----------
export const generateCredentials = (username) => {
  const generatedEmail = mailGenerator(username);
  const generatedPassword = passwordGenerator();
  return { generatedEmail, generatedPassword };
};