import type { Metadata } from 'next';
import Link from 'next/link';
import { changePassword } from '@/app/actions';
import { ActionForm } from '@/components/ActionForm';
import { requireUser } from '@/server/data';

export const metadata: Metadata = { title: 'Change password' };

export default async function Password() {
  await requireUser('/account/password');
  return (
    <div className="panel">
      <h1>New password</h1>
      <ActionForm action={changePassword} submit="Save password">
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
      </ActionForm>
      <p><Link href="/account">Back to your account</Link></p>
    </div>
  );
}
