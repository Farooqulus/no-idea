const DEMO_ACCOUNTS_KEY = "noidea-demo-accounts";
const PASSWORD_HASH_ITERATIONS = 100_000;
const PASSWORD_HASH_BITS = 256;

type DemoAccount = {
  email: string;
  salt: string;
  passwordHash: string;
};

export type DemoAuthResult =
  | { ok: true }
  | { ok: false; error: "account-exists" | "invalid-credentials" | "unavailable" };

function readAccounts(): DemoAccount[] | null {
  try {
    const stored = localStorage.getItem(DEMO_ACCOUNTS_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return null;

    const valid = parsed.every((account): account is DemoAccount =>
      Boolean(
        account &&
        typeof account === "object" &&
        typeof account.email === "string" &&
        typeof account.salt === "string" &&
        typeof account.passwordHash === "string",
      ),
    );

    return valid ? parsed : null;
  } catch {
    return null;
  }
}

function encodeBase64(bytes: Uint8Array): string {
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

function decodeBase64(value: string): Uint8Array | null {
  try {
    return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

async function derivePasswordHash(password: string, salt: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PASSWORD_HASH_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    PASSWORD_HASH_BITS,
  );
  return new Uint8Array(bits);
}

function equalConstantTime(left: string, right: string): boolean {
  let difference = left.length ^ right.length;
  const maxLength = Math.max(left.length, right.length);
  for (let index = 0; index < maxLength; index += 1) {
    difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }
  return difference === 0;
}

function cryptoAvailable(): boolean {
  return typeof crypto !== "undefined" && Boolean(crypto.subtle) && Boolean(crypto.getRandomValues);
}

export async function createDemoAccount(email: string, password: string): Promise<DemoAuthResult> {
  if (!cryptoAvailable()) return { ok: false, error: "unavailable" };
  const accounts = readAccounts();
  if (!accounts) return { ok: false, error: "unavailable" };

  const normalizedEmail = email.trim().toLowerCase();
  if (accounts.some((account) => account.email === normalizedEmail)) {
    return { ok: false, error: "account-exists" };
  }

  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const passwordHash = await derivePasswordHash(password, salt);
    accounts.push({
      email: normalizedEmail,
      salt: encodeBase64(salt),
      passwordHash: encodeBase64(passwordHash),
    });
    localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
    return { ok: true };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export async function verifyDemoCredentials(email: string, password: string): Promise<DemoAuthResult> {
  if (!cryptoAvailable()) return { ok: false, error: "unavailable" };
  const accounts = readAccounts();
  if (!accounts) return { ok: false, error: "unavailable" };

  const account = accounts.find((item) => item.email === email.trim().toLowerCase());
  if (!account) return { ok: false, error: "invalid-credentials" };

  const salt = decodeBase64(account.salt);
  const expectedHash = decodeBase64(account.passwordHash);
  if (!salt || salt.length !== 16 || !expectedHash || expectedHash.length !== PASSWORD_HASH_BITS / 8) {
    return { ok: false, error: "unavailable" };
  }

  try {
    const actualHash = encodeBase64(await derivePasswordHash(password, salt));
    return equalConstantTime(actualHash, account.passwordHash)
      ? { ok: true }
      : { ok: false, error: "invalid-credentials" };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}
