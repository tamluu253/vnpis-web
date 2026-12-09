import React from 'react';
import { getPosAdminSession, getStoredPasskey } from '@/lib/pos-auth';
import { getPosServerData } from '@/lib/pos-data';
import PosClientPortal from './PosClientPortal';

export const dynamic = 'force-dynamic';

export default async function POSPage() {
  const [session, passkey] = await Promise.all([
    getPosAdminSession(),
    getStoredPasskey(),
  ]);

  if (!session) {
    return (
      <PosClientPortal
        initialAdmin={null}
        initialData={null}
        initialHasPasskey={Boolean(passkey)}
      />
    );
  }

  return (
    <PosClientPortal
      initialAdmin={{
        email: session.email,
        name: session.name,
        role: session.role,
        authMethod: session.authMethod,
      }}
      initialData={getPosServerData()}
      initialHasPasskey={Boolean(passkey)}
    />
  );
}
