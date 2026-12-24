const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_PREFIX = "pbkdf2$";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function generateMemberNumber(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const n =
    (((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0) %
    100_000_000;
  const digits = String(n).padStart(8, "0");
  return `SL  ${digits.slice(0, 4)}  ${digits.slice(4)}`;
}

async function derivePbkdf2Hex(
  password: string,
  salt: Uint8Array,
): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt.buffer.slice(
        salt.byteOffset,
        salt.byteOffset + salt.byteLength,
      ) as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const derivedHex = await derivePbkdf2Hex(password, salt);
  return `${PBKDF2_PREFIX}${bytesToHex(salt)}$${derivedHex}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<{ ok: boolean; needsUpgrade: boolean }> {
  if (stored.startsWith(PBKDF2_PREFIX)) {
    const parts = stored.split("$");
    if (parts.length !== 3) return { ok: false, needsUpgrade: false };
    const [, saltHex, hashHex] = parts;
    if (!saltHex || !hashHex || saltHex.length % 2 !== 0) {
      return { ok: false, needsUpgrade: false };
    }
    const derivedHex = await derivePbkdf2Hex(password, hexToBytes(saltHex));
    return {
      ok: timingSafeEqualStr(derivedHex, hashHex),
      needsUpgrade: false,
    };
  }
  // Backward compatibility for any legacy plaintext records: upgrade hash on login.
  const ok = timingSafeEqualStr(password, stored);
  return { ok, needsUpgrade: ok };
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, "");
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}
