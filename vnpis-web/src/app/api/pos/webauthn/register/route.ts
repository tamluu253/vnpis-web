import { NextResponse } from 'next/server';
import {
  POS_CHALLENGE_COOKIE,
  POS_PASSKEY_COOKIE,
  PRIVATE_HEADERS,
  consumeAndVerifyChallenge,
  createWebAuthnChallenge,
  getChallengeCookieOptions,
  getClearCookieOptions,
  getPasskeyCookieOptions,
  getPosAdminSession,
  signPasskeyCookie,
} from '@/lib/pos-auth';

export const dynamic = 'force-dynamic';

/**
 * GET: Issue WebAuthn registration options (requires active PIN/FaceID admin session)
 */
export async function GET(request: Request) {
  const session = await getPosAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Vui lòng đăng nhập bằng Email & Mã PIN trước khi kích hoạt Khuôn mặt / Face ID.' },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  const { challenge, signedToken } = createWebAuthnChallenge();
  const host = request.headers.get('host') || 'vnpis.com';
  const rpId = host.split(':')[0];

  const response = NextResponse.json(
    {
      challenge,
      rp: {
        name: 'VNPIS Internal Portal',
        id: rpId,
      },
      user: {
        id: Buffer.from(session.email, 'utf8').toString('base64url'),
        name: session.email,
        displayName: session.name,
      },
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );

  response.cookies.set(POS_CHALLENGE_COOKIE, signedToken, getChallengeCookieOptions());
  return response;
}

/**
 * POST: Save signed Passkey credential in HttpOnly cookie bound to this device
 */
export async function POST(request: Request) {
  const session = await getPosAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Phiên đăng nhập đã hết hạn.' },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  try {
    const body = await request.json();
    const credentialId = typeof body?.credentialId === 'string' ? body.credentialId : '';
    const publicKeySpki = typeof body?.publicKeySpki === 'string' ? body.publicKeySpki : '';
    const clientDataJSON = typeof body?.clientDataJSON === 'string' ? body.clientDataJSON : '';

    if (!credentialId || !publicKeySpki || !clientDataJSON) {
      return NextResponse.json(
        { error: 'Thiếu thông tin xác thực sinh trắc học từ thiết bị.' },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }

    const clientData = JSON.parse(Buffer.from(clientDataJSON, 'base64url').toString('utf8')) as {
      type?: string;
      challenge?: string;
    };

    if (clientData.type !== 'webauthn.create' || !clientData.challenge) {
      return NextResponse.json(
        { error: 'Dữ liệu đăng ký WebAuthn không hợp lệ.' },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }

    const challengeValid = await consumeAndVerifyChallenge(clientData.challenge);
    if (!challengeValid) {
      return NextResponse.json(
        { error: 'Mã thử thách (challenge) đã hết hạn. Vui lòng thử lại.' },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }

    const signedPasskey = signPasskeyCookie({
      email: session.email,
      credentialId,
      publicKeySpki,
      createdAt: Date.now(),
    });

    const response = NextResponse.json(
      { registered: true, message: 'Đã kích hoạt đăng nhập bằng Khuôn mặt / Face ID cho thiết bị này!' },
      { status: 200, headers: PRIVATE_HEADERS }
    );

    response.cookies.set(POS_PASSKEY_COOKIE, signedPasskey, getPasskeyCookieOptions());
    response.cookies.set(POS_CHALLENGE_COOKIE, '', getClearCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Không thể lưu khóa sinh trắc học.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }
}

/**
 * DELETE: Revoke Face ID / Passkey on this device
 */
export async function DELETE() {
  const session = await getPosAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  const response = NextResponse.json(
    { registered: false },
    { status: 200, headers: PRIVATE_HEADERS }
  );
  response.cookies.set(POS_PASSKEY_COOKIE, '', getClearCookieOptions());
  return response;
}
