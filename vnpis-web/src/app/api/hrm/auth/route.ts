import { NextResponse } from 'next/server';
import {
  HRM_SESSION_COOKIE,
  authenticateHrmAdmin,
  getHrmAdminSession,
  getSessionCookieOptions,
  signHrmSession,
} from '@/lib/hrm-auth';

const PRIVATE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
};

export async function GET() {
  const session = await getHrmAdminSession();
  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      { status: 200, headers: PRIVATE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      admin: {
        username: session.username,
        name: session.name,
        role: session.role,
      },
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = typeof body?.username === 'string' ? body.username : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    const session = authenticateHrmAdmin(username, password);
    if (!session) {
      return NextResponse.json(
        { error: 'Tài khoản hoặc mật khẩu quản trị không chính xác.' },
        { status: 401, headers: PRIVATE_HEADERS }
      );
    }

    const token = signHrmSession(session);
    const response = NextResponse.json(
      {
        authenticated: true,
        admin: {
          username: session.username,
          name: session.name,
          role: session.role,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS }
    );

    response.cookies.set(HRM_SESSION_COOKIE, token, getSessionCookieOptions());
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
  response.cookies.set(HRM_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
  return response;
}
