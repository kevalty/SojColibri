import { Btn } from '@/components/Icons';

export default function NotFound() {
  return (
    <div className="help">
      <h1>Page not found</h1>
      <p>That page does not exist or is no longer available.</p>
      <p><Btn href="/shop">Shop candles</Btn></p>
    </div>
  );
}
