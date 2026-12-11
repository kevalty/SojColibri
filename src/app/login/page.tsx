import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requestReset, signIn, signUp } from '@/app/actions';
import { ActionForm } from '@/components/ActionForm';
import { safePath } from '@/lib/shop';
import { getUser } from '@/server/data';

export const metadata: Metadata = { title: 'Sign in' };

export default async function Login({ searchParams }: PageProps<'/login'>) {
  const params = await searchParams;
  const next = safePath(params.next);
  if (await getUser()) redirect(next);
  const mode = params.mode === 'signup' || params.mode === 'reset' ? params.mode : 'signin';
  const link = (m: string) => `/login?mode=${m}&next=${encodeURIComponent(next)}`;
  const emailField = (
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
  );

  return (
    <div className="panel">
      {params.error && <p className="status error">That link expired. Ask for a new one.</p>}
      {mode === 'signin' && (
        <>
          <h1>Sign in</h1>
          <ActionForm key={mode} action={signIn} submit="Sign in" pendingText="Signing in…">
            <input type="hidden" name="next" value={next} />
            {emailField}
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          </ActionForm>
          <p><Link href={link('reset')}>Forgot your password?</Link></p>
          <p>New here? <Link href={link('signup')}>Create an account</Link></p>
        </>
      )}
      {mode === 'signup' && (
        <>
          <h1>Create account</h1>
          <ActionForm key={mode} action={signUp} submit="Create account" pendingText="Creating…">
            <input type="hidden" name="next" value={next} />
            <label>Full name<input name="name" autoComplete="name" maxLength={80} required /></label>
            {emailField}
            <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
          </ActionForm>
          <p>Already have one? <Link href={link('signin')}>Sign in</Link></p>
        </>
      )}
      {mode === 'reset' && (
        <>
          <h1>Reset password</h1>
          <ActionForm key={mode} action={requestReset} submit="Send link" pendingText="Sending…">
            {emailField}
          </ActionForm>
          <p><Link href={link('signin')}>Back to sign in</Link></p>
        </>
      )}
    </div>
  );
}
