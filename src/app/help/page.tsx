import type { Metadata } from 'next';
import { money } from '@/lib/shop';
import { getCatalog } from '@/server/data';

export const metadata: Metadata = { title: 'Help' };

export default async function Help() {
  const { settings } = await getCatalog();
  return (
    <div className="help">
      <h1>Help</h1>
      <h2 id="shipping">Shipping</h2>
      <p>Shipping is free on orders over {money(settings.free_shipping_from)}. Smaller orders ship for {money(settings.shipping_cost)}.</p>
      <h2 id="returns">Returns</h2>
      <p>Unused candles can be returned within 30 days.</p>
      <h2 id="care">Candle care</h2>
      <p>Trim the wick to about 5 mm before lighting. Let the wax melt to the edges on the first burn. Keep away from children, pets and curtains, and never leave a flame unattended.</p>
      <h2 id="contact">Contact</h2>
      <p>
        {settings.contact_email ? (
          <>Email us at <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>.</>
        ) : (
          'Our contact email is coming soon.'
        )}
      </p>
    </div>
  );
}
