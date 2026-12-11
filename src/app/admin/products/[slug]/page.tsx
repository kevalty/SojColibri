import { notFound } from 'next/navigation';
import { getAllProducts } from '@/server/data';
import { ProductForm } from '../ProductForm';

export default async function EditProduct({ params }: PageProps<'/admin/products/[slug]'>) {
  const { slug } = await params;
  const p = (await getAllProducts()).find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <h1>{p.name}</h1>
      <ProductForm key={p.slug} p={p} />
    </>
  );
}
