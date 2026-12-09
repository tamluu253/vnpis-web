import { NextResponse } from 'next/server';
import {
  POS_SESSION_COOKIE,
  PRIVATE_HEADERS,
  authenticatePosPin,
  getClearCookieOptions,
  getPosAdminSession,
  getPosCookieOptions,
  getStoredPasskey,
  signPosSession,
} from '@/lib/pos-auth';
import { getPosServerData } from '@/lib/pos-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getPosAdminSession();
  const passkey = await getStoredPasskey();

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        hasPasskey: Boolean(passkey),
      },
      { status: 200, headers: PRIVATE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      hasPasskey: Boolean(passkey),
      admin: {
        email: session.email,
        name: session.name,
        role: session.role,
        authMethod: session.authMethod,
      },
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email : '';
    const pin = typeof body?.pin === 'string' ? body.pin : '';

    const session = authenticatePosPin(email, pin);
    if (!session) {
      return NextResponse.json(
        { error: 'Email hoặc mã PIN không chính xác.' },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const token = signPosSession(session);
    const passkey = await getStoredPasskey();
    const response = NextResponse.json(
      {
        authenticated: true,
        hasPasskey: Boolean(passkey),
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
    return response;
  } catch {
    return NextResponse.json(
      { error: 'Yêu cầu không hợp lệ.' },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json(
    { authenticated: false },
    { status: 200, headers: PRIVATE_HEADERS }
  );
  response.cookies.set(POS_SESSION_COOKIE, '', getClearCookieOptions());
  return response;
}
