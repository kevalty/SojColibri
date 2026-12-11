import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/server/data';

export const metadata: Metadata = { title: 'Administración', robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="panel wide" lang="es">
      <nav className="row tabs" aria-label="Administración">
        <Link href="/admin">Pedidos</Link>
        <Link href="/admin/products">Productos</Link>
        <Link href="/admin/settings">Ajustes</Link>
      </nav>
      {children}
    </div>
  );
}
