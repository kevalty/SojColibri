import { requireAdmin } from '@/server/data';
import { ProductForm } from '../ProductForm';

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <h1>Nuevo producto</h1>
      <ProductForm />
    </>
  );
}
