import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { HrmAdminSession } from './hrm-types';

export const HRM_SESSION_COOKIE = 'vnpis_hrm_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSessionSecret(): string {
  return (
    process.env.HRM_SESSION_SECRET ||
    process.env.CASSO_SECRET_KEY ||
    'vnpis-cosota-hrm-internal-hmac-key-2026'
  );
}

function getAdminAccounts(): Record<string, { password: string; name: string; role: 'ADMIN' }> {
  const defaultPass = process.env.HRM_ADMIN_PASSWORD || 'vnpis2026';
  return {
    admin: {
      password: defaultPass,
      name: 'Quản Trị Viên VNPIS',
      role: 'ADMIN',
    },
    giamdoc: {
      password: defaultPass,
      name: 'Hứa Thị Ánh Nga (Giám đốc)',
      role: 'ADMIN',
    },
    phogiamdoc: {
      password: defaultPass,
      name: 'Lưu Trọng Tâm (Phó Giám đốc)',
      role: 'ADMIN',
    },
  };
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function authenticateHrmAdmin(
  username: string,
  password: string
): HrmAdminSession | null {
  const normalizedUser = username.trim().toLowerCase();
  const accounts = getAdminAccounts();
  const account = accounts[normalizedUser];
  if (!account) return null;
  if (!safeCompare(password, account.password)) return null;

  return {
    username: normalizedUser,
    name: account.name,
    role: 'ADMIN',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
}

export function signHrmSession(session: HrmAdminSession): string {
  const payload = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyHrmSessionToken(token: string | undefined | null): HrmAdminSession | null {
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
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as HrmAdminSession;
    if (!parsed || parsed.role !== 'ADMIN' || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getHrmAdminSession(): Promise<HrmAdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(HRM_SESSION_COOKIE)?.value;
  return verifyHrmSessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}
