'use client';

import { ActionForm } from '@/components/ActionForm';
import { FAMILIES, type Product } from '@/lib/shop';
import { saveProduct } from '../actions';

export function ProductForm({ p }: { p?: Product }) {
  return (
    <ActionForm action={saveProduct} submit="Guardar producto" pendingText="Guardando…">
      <input type="hidden" name="is_new" value={p ? '0' : '1'} />
      <input type="hidden" name="stock_before" value={p?.stock ?? ''} />
      <label>Nombre<input name="name" defaultValue={p?.name} maxLength={60} required /></label>
      <label>
        Dirección (ej. vela-de-coco)
        <input name="slug" defaultValue={p?.slug} readOnly={!!p} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={60} required />
      </label>
      <label>Precio en dólares (tamaño Classic)<input name="price" inputMode="decimal" defaultValue={p ? (p.price_cents / 100).toFixed(2) : ''} required /></label>
      <label>Stock (vacío = sin control)<input name="stock" inputMode="numeric" pattern="\d*" defaultValue={p?.stock ?? ''} /></label>
      <label>
        Familia
        <select name="family" defaultValue={p?.family}>
          {FAMILIES.map((f) => <option key={f}>{f}</option>)}
        </select>
      </label>
      <label>
        Etiqueta
        <select name="tag" defaultValue={p?.tag ?? ''}>
          <option value="">Ninguna</option>
          <option value="new">Nuevo</option>
          <option value="best">Más vendido</option>
        </select>
      </label>
      <label>Notas de aroma<input name="notes" defaultValue={p?.notes} maxLength={200} /></label>
      <label>Descripción<textarea name="about" defaultValue={p?.about} maxLength={600} rows={3} /></label>
      <label>Foto (JPG, PNG o WebP, máx. 2 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      {p?.image_url && <label className="check"><input type="checkbox" name="remove_photo" /> Quitar la foto y usar el dibujo</label>}
      <label>
        Forma del dibujo
        <select name="style" defaultValue={p?.style}>
          <option value="jar">Frasco</option>
          <option value="tin">Lata</option>
          <option value="pillar">Pilar</option>
        </select>
      </label>
      <label>Color de la cera<input name="wax" type="color" defaultValue={p?.wax ?? '#f3e2b8'} /></label>
      <label>Color de fondo<input name="bg" type="color" defaultValue={p?.bg ?? '#f0ece4'} /></label>
      <label>Orden en la tienda<input name="sort" type="number" min="0" max="9999" defaultValue={p?.sort ?? 100} /></label>
      <label className="check"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Visible en la tienda</label>
    </ActionForm>
  );
}
