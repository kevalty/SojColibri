'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import type { FormState } from '@/app/actions';

type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  pendingText?: string;
  className?: string;
  buttonClass?: string;
  children?: ReactNode;
};

// onSubmit en vez de action={}: así React no borra lo escrito cuando hay un error.
export function ActionForm({ action, submit, pendingText = 'Saving…', className = 'form', buttonClass = '', children }: Props) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <button className={`btn ${buttonClass}`} disabled={pending}>
        {pending ? pendingText : submit}
        <span aria-hidden="true">⟶</span>
      </button>
      <p className={state.error ? 'status error' : 'status'} role="status">
        {state.error ?? state.ok}
      </p>
    </form>
  );
}
