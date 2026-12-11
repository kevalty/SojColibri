# SOJ COLIBRI · tienda de velas

Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind v4 (sin preflight) + `src/app/globals.css`,
Supabase (Postgres, Auth, Storage), Zod, Vitest. Paquetes con npm.

## Comandos
- `npm run dev` · `npm run build`
- `npm run check`: tipos, unitarias y base de datos (PGlite, sin Docker)

## Reglas
- Precios, envío y stock se calculan solo en la base (`create_order`). Nunca confiar en el navegador.
- Dinero en centavos enteros.
- Tabla nueva: RLS, políticas, `grant` explícito y caso en `supabase/tests/run.mjs`.
- Cambios al esquema ya aplicado: migración nueva, no editar las anteriores.
- Acceso de admin: `requireAdmin()` en cada página y acción, además de RLS.
- Tienda en inglés; panel de administración en español.
- El diseño replica el prototipo original (`../app/`). Mantener esa estética.

## Pendiente
- Pasarela de pago, aviso de pedido nuevo, captcha (Turnstile), despliegue en Vercel.
