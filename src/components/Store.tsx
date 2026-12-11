'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { cleanBag, setQty, type Catalog, type Line } from '@/lib/shop';

type Store = Catalog & {
  ready: boolean; // false hasta leer lo guardado en el navegador
  bag: Line[];
  saved: string[];
  add: (slug: string, size: string) => void;
  change: (slug: string, size: string, qty: number) => void;
  clear: () => void;
  toggleSaved: (slug: string) => void;
};

const Context = createContext<Store | null>(null);
export const useStore = () => useContext(Context)!;

// El almacenamiento puede estar bloqueado o tener basura; la tienda debe funcionar igual.
const load = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]');
  } catch {
    return [];
  }
};
const store = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export function StoreProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const [state, setState] = useState<{ ready: boolean; bag: Line[]; saved: string[] }>({
    ready: false,
    bag: [],
    saved: [],
  });

  useEffect(() => {
    const read = () => {
      const saved = load('saved');
      setState({
        ready: true,
        bag: cleanBag(load('bag'), catalog),
        saved: Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : [],
      });
    };
    read();
    addEventListener('storage', read); // otra pestaña cambió la bolsa
    return () => removeEventListener('storage', read);
  }, [catalog]);

  const setBag = (next: (bag: Line[]) => Line[]) =>
    setState((s) => {
      const bag = next(s.bag);
      store('bag', bag);
      return { ...s, bag };
    });

  const value: Store = {
    ...catalog,
    ...state,
    add: (slug, size) =>
      setBag((bag) =>
        setQty(bag, catalog, slug, size, (bag.find((l) => l.slug === slug && l.size === size)?.qty ?? 0) + 1),
      ),
    change: (slug, size, qty) => setBag((bag) => setQty(bag, catalog, slug, size, qty)),
    clear: () => setBag(() => []),
    toggleSaved: (slug) =>
      setState((s) => {
        const saved = s.saved.includes(slug) ? s.saved.filter((x) => x !== slug) : [...s.saved, slug];
        store('saved', saved);
        return { ...s, saved };
      }),
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
