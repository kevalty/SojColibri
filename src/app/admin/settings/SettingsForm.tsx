'use client';

import { ActionForm } from '@/components/ActionForm';
import type { Settings } from '@/lib/shop';
import { saveSettings } from '../actions';

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const dollars = (c: number) => (c / 100).toFixed(2);
  return (
    <ActionForm action={saveSettings} submit="Guardar ajustes" pendingText="Guardando…">
      <label>Correo de contacto<input name="contact_email" type="email" defaultValue={s.contact_email} /></label>
      <label>
        Cómo pagar (la clienta lo ve al terminar su pedido; pon aquí tu cuenta bancaria o WhatsApp)
        <textarea name="payment_instructions" defaultValue={s.payment_instructions} maxLength={1000} rows={5} />
      </label>
      <label>Costo de envío ($)<input name="shipping_cost" inputMode="decimal" defaultValue={dollars(s.shipping_cost)} required /></label>
      <label>Envío gratis desde ($)<input name="free_shipping_from" inputMode="decimal" defaultValue={dollars(s.free_shipping_from)} required /></label>
    </ActionForm>
  );
}
