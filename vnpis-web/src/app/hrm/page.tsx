import React from 'react';
import { getHrmAdminSession } from '@/lib/hrm-auth';
import { HRM_SERVER_DATA } from '@/lib/hrm-data';
import HrmClientPortal from './HrmClientPortal';

export const dynamic = 'force-dynamic';

export default async function HrmPortalPage() {
  const session = await getHrmAdminSession();

  if (!session || session.role !== 'ADMIN') {
    return <HrmClientPortal initialAdmin={null} initialData={null} />;
  }

  return (
    <HrmClientPortal
      initialAdmin={{
        username: session.username,
        name: session.name,
        role: session.role,
      }}
      initialData={HRM_SERVER_DATA}
    />
  );
}
