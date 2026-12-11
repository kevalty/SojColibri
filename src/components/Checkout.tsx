'use client';

import { useState, useTransition } from 'react';
import { placeOrder, type OrderState } from '@/app/actions';
import { money } from '@/lib/shop';
import { EmptyBag, Summary } from './Bag';
import { Btn } from './Icons';
import { useStore } from './Store';

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', auto: 'name', max: 80 },
  { name: 'email', label: 'Email', type: 'email', auto: 'email', max: 120 },
  { name: 'phone', label: 'Phone / WhatsApp', type: 'tel', auto: 'tel', max: 20 },
  { name: 'address', label: 'Street address', type: 'text', auto: 'street-address', max: 160 },
  { name: 'city', label: 'City', type: 'text', auto: 'address-level2', max: 60 },
  { name: 'zip', label: 'ZIP / postcode (optional)', type: 'text', auto: 'postal-code', max: 12 },
];

export function Checkout({ user }: { user: { name: string; email: string } | null }) {
  const { bag, settings, clear, ready } = useStore();
  const [state, setState] = useState<OrderState>({});
  const [pending, start] = useTransition();

  if (state.order)
    return (
      <div className="help" role="status">
        <h1>Thank you!</h1>
        <p>We received your order <strong>#{state.order.number}</strong> for <strong>{money(state.order.total_cents)}</strong>.</p>
        <h2>How to pay</h2>
        <p className="pre">{settings.payment_instructions}</p>
        <p><Btn href="/shop">Keep shopping</Btn></p>
      </div>
    );
  if (!ready) return <div className="checkout"><p>Loading your bag…</p></div>;
  if (!bag.length) return <div className="checkout"><EmptyBag /></div>;

  return (
    <div className="checkout">
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          const customer = Object.fromEntries(new FormData(e.currentTarget));
          start(async () => {
            try {
              const result = await placeOrder(customer, bag);
              setState(result);
              if (result.order) clear();
            } catch {
              setState({ error: 'Connection problem. Your bag is saved, try again.' });
            }
          });
        }}
      >
        <h1>Checkout</h1>
        {FIELDS.map((f) => (
          <label key={f.name}>
            {f.label}
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.auto}
              maxLength={f.max}
              required={f.name !== 'zip'}
              defaultValue={f.name === 'name' ? user?.name : f.name === 'email' ? user?.email : ''}
            />
          </label>
        ))}
        <p className="note">No payment is taken here. After ordering you will see how to pay.</p>
        <button className="btn" disabled={pending}>
          {pending ? 'Sending…' : 'Send order'}
          <span aria-hidden="true">⟶</span>
        </button>
        <p className="status error" role="alert">{state.error}</p>
      </form>
      <Summary />
    </div>
  );
}
