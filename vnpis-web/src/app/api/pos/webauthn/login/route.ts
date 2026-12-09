import { NextResponse } from 'next/server';
import {
  POS_CHALLENGE_COOKIE,
  POS_SESSION_COOKIE,
  PRIVATE_HEADERS,
  consumeAndVerifyChallenge,
  createFaceIdSession,
  createWebAuthnChallenge,
  getAllowedPosEmail,
  getChallengeCookieOptions,
  getClearCookieOptions,
  getPosCookieOptions,
  getStoredPasskey,
  signPosSession,
  verifyWebAuthnAssertion,
} from '@/lib/pos-auth';
import { getPosServerData } from '@/lib/pos-data';

export const dynamic = 'force-dynamic';

/**
 * GET: Issue WebAuthn login challenge for a device that already enabled Face ID / Windows Hello
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = (searchParams.get('email') || '').trim().toLowerCase();

  if (email && email !== getAllowedPosEmail()) {
    return NextResponse.json(
      { error: 'Email không có quyền truy cập hệ thống.' },
      { status: 403, headers: PRIVATE_HEADERS }
    );
  }

  const passkey = await getStoredPasskey();
  if (!passkey) {
    return NextResponse.json(
      { error: 'Thiết bị này chưa kích hoạt Khuôn mặt / Face ID. Vui lòng đăng nhập bằng Mã PIN trước.' },
      { status: 404, headers: PRIVATE_HEADERS }
    );
  }

  const { challenge, signedToken } = createWebAuthnChallenge();
  const host = request.headers.get('host') || 'vnpis.com';
  const rpId = host.split(':')[0];

  const response = NextResponse.json(
    {
      challenge,
      rpId,
      credentialId: passkey.credentialId,
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );

  response.cookies.set(POS_CHALLENGE_COOKIE, signedToken, getChallengeCookieOptions());
  return response;
}

/**
 * POST: Verify cryptographic WebAuthn Face ID / Windows Hello assertion and issue session
 */
export async function POST(request: Request) {
  try {
    const passkey = await getStoredPasskey();
    if (!passkey) {
      return NextResponse.json(
        { error: 'Không tìm thấy khóa sinh trắc học trên thiết bị này.' },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const body = await request.json();
    const credentialId = typeof body?.credentialId === 'string' ? body.credentialId : '';
    const authenticatorData = typeof body?.authenticatorData === 'string' ? body.authenticatorData : '';
    const clientDataJSON = typeof body?.clientDataJSON === 'string' ? body.clientDataJSON : '';
    const signature = typeof body?.signature === 'string' ? body.signature : '';

    if (!credentialId || credentialId !== passkey.credentialId) {
      return NextResponse.json(
        { error: 'Khóa sinh trắc học không khớp với thiết bị.' },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const clientDataParsed = JSON.parse(Buffer.from(clientDataJSON, 'base64url').toString('utf8')) as {
      challenge?: string;
    };
    const expectedChallenge = clientDataParsed?.challenge || '';
    const challengeValid = await consumeAndVerifyChallenge(expectedChallenge);
    if (!challengeValid) {
      return NextResponse.json(
        { error: 'Phiên xác thực khuôn mặt đã hết hạn. Vui lòng thử lại.' },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const verification = verifyWebAuthnAssertion({
      publicKeySpkiBase64Url: passkey.publicKeySpki,
      authenticatorDataBase64Url: authenticatorData,
      clientDataJSONBase64Url: clientDataJSON,
      signatureBase64Url: signature,
      expectedChallenge,
    });

    if (!verification.ok) {
      return NextResponse.json(
        { error: `Xác thực khuôn mặt thất bại (${verification.reason || 'không hợp lệ'}).` },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const session = createFaceIdSession(passkey.email);
    const token = signPosSession(session);

    const response = NextResponse.json(
      {
        authenticated: true,
        hasPasskey: true,
        admin: {
          email: session.email,
          name: session.name,
          role: session.role,
          authMethod: session.authMethod,
        },
        data: getPosServerData(),
      },
      { status: 200, headers: PRIVATE_HEADERS }
    );

    response.cookies.set(POS_SESSION_COOKIE, token, getPosCookieOptions());
    response.cookies.set(POS_CHALLENGE_COOKIE, '', getClearCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Lỗi xác thực Khuôn mặt / Face ID.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }
}
