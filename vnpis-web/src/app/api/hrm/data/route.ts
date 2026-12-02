import { NextResponse } from 'next/server';
import { getHrmAdminSession } from '@/lib/hrm-auth';
import { HRM_SERVER_DATA } from '@/lib/hrm-data';

const PRIVATE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex',
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
};

export async function GET() {
  const session = await getHrmAdminSession();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Truy cập bị từ chối. Chỉ tài khoản Quản trị viên (Admin) mới có quyền xem.' },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      admin: {
        username: session.username,
        name: session.name,
        role: session.role,
      },
      companies: HRM_SERVER_DATA,
    },
    { status: 200, headers: PRIVATE_HEADERS }
  );
}
