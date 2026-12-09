import crypto from 'crypto';
import { cookies } from 'next/headers';

export const POS_SESSION_COOKIE = 'vnpis_pos_session';
export const POS_PASSKEY_COOKIE = 'vnpis_pos_passkey';
export const POS_CHALLENGE_COOKIE = 'vnpis_pos_webauthn_challenge';

const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const PASSKEY_TTL_SECONDS = 60 * 60 * 24 * 180; // 180 days
const CHALLENGE_TTL_SECONDS = 120; // 2 minutes

export interface PosAdminSession {
  email: string;
  name: string;
  role: 'CEO';
  authMethod: 'PIN' | 'FACE_ID';
  exp: number;
}

export interface StoredPasskeyPayload {
  email: string;
  credentialId: string; // base64url
  publicKeySpki: string; // base64url DER SubjectPublicKeyInfo
  createdAt: number;
}

export const PRIVATE_HEADERS: Record<string, string> = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
};

function getSessionSecret(): string {
  return (
    process.env.POS_SESSION_SECRET ||
    process.env.HRM_SESSION_SECRET ||
    process.env.CASSO_SECRET_KEY ||
    'vnpis-pos-internal-hmac-key-2026'
  );
}

export function getAllowedPosEmail(): string {
  return (process.env.POS_ADMIN_EMAIL || 'tamluu253@gmail.com').trim().toLowerCase();
}

function getAllowedPosPin(): string {
  return (process.env.POS_ADMIN_PIN || '250386').trim();
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(data: object): string {
  const payload = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedPayload<T>(token: string | undefined | null): T | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  if (!safeCompare(providedSig, expectedSig)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function authenticatePosPin(email: string, pin: string): PosAdminSession | null {
  const normalizedEmail = email.trim().toLowerCase();
  const allowedEmail = getAllowedPosEmail();
  const allowedPin = getAllowedPosPin();

  if (!safeCompare(normalizedEmail, allowedEmail)) return null;
  if (!safeCompare(pin.trim(), allowedPin)) return null;

  return {
    email: allowedEmail,
    name: 'Lưu Trọng Tâm (VNPIS Admin)',
    role: 'CEO',
    authMethod: 'PIN',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
}

export function createFaceIdSession(email: string): PosAdminSession {
  return {
    email: email.trim().toLowerCase(),
    name: 'Lưu Trọng Tâm (VNPIS Admin)',
    role: 'CEO',
    authMethod: 'FACE_ID',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
}

export function signPosSession(session: PosAdminSession): string {
  return signPayload(session);
}

export async function getPosAdminSession(): Promise<PosAdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(POS_SESSION_COOKIE)?.value;
  const parsed = verifySignedPayload<PosAdminSession>(token);
  if (!parsed || parsed.role !== 'CEO' || typeof parsed.exp !== 'number') return null;
  if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
  if (!safeCompare(parsed.email, getAllowedPosEmail())) return null;
  return parsed;
}

export function signPasskeyCookie(data: StoredPasskeyPayload): string {
  return signPayload(data);
}

export async function getStoredPasskey(): Promise<StoredPasskeyPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(POS_PASSKEY_COOKIE)?.value;
  const parsed = verifySignedPayload<StoredPasskeyPayload>(token);
  if (!parsed || !parsed.credentialId || !parsed.publicKeySpki) return null;
  if (!safeCompare(parsed.email, getAllowedPosEmail())) return null;
  return parsed;
}

export function createWebAuthnChallenge(): { challenge: string; signedToken: string } {
  const challenge = crypto.randomBytes(32).toString('base64url');
  const signedToken = signPayload({
    challenge,
    exp: Math.floor(Date.now() / 1000) + CHALLENGE_TTL_SECONDS,
  });
  return { challenge, signedToken };
}

export async function consumeAndVerifyChallenge(expectedChallenge: string): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(POS_CHALLENGE_COOKIE)?.value;
  const parsed = verifySignedPayload<{ challenge: string; exp: number }>(token);
  if (!parsed || typeof parsed.exp !== 'number') return false;
  if (parsed.exp < Math.floor(Date.now() / 1000)) return false;
  return safeCompare(parsed.challenge, expectedChallenge);
}

/**
 * Verify a WebAuthn assertion signature using Node.js native crypto (ECDSA P-256 / RSA).
 */
export function verifyWebAuthnAssertion(params: {
  publicKeySpkiBase64Url: string;
  authenticatorDataBase64Url: string;
  clientDataJSONBase64Url: string;
  signatureBase64Url: string;
  expectedChallenge: string;
}): { ok: boolean; reason?: string } {
  try {
    const clientDataBuf = Buffer.from(params.clientDataJSONBase64Url, 'base64url');
    const clientData = JSON.parse(clientDataBuf.toString('utf8')) as {
      type?: string;
      challenge?: string;
      origin?: string;
    };

    if (clientData.type !== 'webauthn.get') {
      return { ok: false, reason: 'Invalid clientData type' };
    }
    if (!clientData.challenge || !safeCompare(clientData.challenge, params.expectedChallenge)) {
      return { ok: false, reason: 'Challenge mismatch' };
    }

    const authDataBuf = Buffer.from(params.authenticatorDataBase64Url, 'base64url');
    if (authDataBuf.length < 37) {
      return { ok: false, reason: 'Invalid authenticatorData length' };
    }

    const flags = authDataBuf[32];
    const userPresent = (flags & 0x01) !== 0;
    const userVerified = (flags & 0x04) !== 0;
    if (!userPresent || !userVerified) {
      return { ok: false, reason: 'Biometric user verification required' };
    }

    const clientDataHash = crypto.createHash('sha256').update(clientDataBuf).digest();
    const signedData = Buffer.concat([authDataBuf, clientDataHash]);
    const signatureBuf = Buffer.from(params.signatureBase64Url, 'base64url');

    const spkiBuf = Buffer.from(params.publicKeySpkiBase64Url, 'base64url');
    const publicKey = crypto.createPublicKey({
      key: spkiBuf,
      format: 'der',
      type: 'spki',
    });

    const isValid = crypto.verify('sha256', signedData, publicKey, signatureBuf);
    if (!isValid) {
      return { ok: false, reason: 'Invalid cryptographic signature' };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'Verification failed',
    };
  }
}

export function getPosCookieOptions(maxAgeSeconds = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export function getPasskeyCookieOptions() {
  return getPosCookieOptions(PASSKEY_TTL_SECONDS);
}

export function getChallengeCookieOptions() {
  return getPosCookieOptions(CHALLENGE_TTL_SECONDS);
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: 0,
  };
}
