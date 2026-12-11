import Link from 'next/link';
import { Art } from '@/components/Art';
import { Btn } from '@/components/Icons';
import { money } from '@/lib/shop';
import { getAllProducts } from '@/server/data';

export default async function Products() {
  const products = await getAllProducts();
  return (
    <>
      <div className="row between">
        <h1>Productos</h1>
        <Btn href="/admin/products/new">Nuevo producto</Btn>
      </div>
      <div className="scroll">
        <table>
          <thead><tr><th></th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Visible</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug}>
                <td className="thumb"><Art p={p} /></td>
                <td><Link href={`/admin/products/${p.slug}`}>{p.name}</Link></td>
                <td>{money(p.price_cents)}</td>
                <td>{p.stock ?? 'Sin control'}</td>
                <td>{p.active ? 'Sí' : 'Oculto'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
