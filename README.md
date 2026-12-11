# SOJ COLIBRI

Tienda de velas: catálogo, bolsa, pedidos, cuentas de clientes y panel de administración.
Next.js 16 + TypeScript + Supabase.

## Ponerlo a andar (una sola vez)

### 1. Crear el proyecto en Supabase
Entra a [supabase.com](https://supabase.com), crea un proyecto nuevo y espera a que termine.

### 2. Correr las migraciones
En Supabase abre **SQL Editor** y ejecuta estos archivos **en orden**, uno por uno (copiar, pegar, *Run*):

1. `supabase/migrations/20261210000001_esquema.sql` · tablas, permisos y funciones
2. `supabase/migrations/20261210000002_fotos.sql` · almacenamiento de fotos
3. `supabase/migrations/20261210000003_catalogo_inicial.sql` · los 12 productos y los ajustes

### 3. Variables
```bash
cp .env.example .env.local
```
Llena `.env.local` con la **Project URL** y la **Publishable key** (`sb_publishable_...`) de
*Project Settings → API Keys*. No hace falta la clave secreta.

### 4. Direcciones de los correos
En *Authentication → URL Configuration*:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** `http://localhost:3000/**`

Al publicar, cambia ambas (y `NEXT_PUBLIC_APP_URL`) por tu dominio.

### 5. Arrancar
```bash
npm install
npm run dev
```
Abre http://localhost:3000.

### 6. Hacerte administrador
Crea tu cuenta en la tienda (icono de persona → *Create an account*), confirma el correo y luego
ejecuta en el SQL Editor, con tu correo:

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'TU_CORREO');
```

Recarga la página: aparece **Admin**. En **Ajustes** escribe cómo te pagan (cuenta bancaria, WhatsApp).

## Cómo funciona un pedido

1. La clienta llena la bolsa y envía el pedido, con o sin cuenta.
2. La base de datos calcula precios y envío, descuenta stock y guarda el pedido.
3. La clienta ve el número de pedido y tus instrucciones de pago.
4. En **Admin → Pedidos** lo avanzas: Nuevo → Pagado → Enviado → Entregado. Cancelar devuelve el stock.

## Qué hay dónde

| Carpeta | Contenido |
| --- | --- |
| `src/app/` | Páginas. `admin/` es el panel |
| `src/components/` | Piezas de la interfaz |
| `src/lib/shop.ts` | Cuentas de la bolsa y utilidades |
| `src/server/data.ts` | Lectura de datos y control de acceso |
| `src/config/brand.ts` | Nombre de la tienda |
| `supabase/migrations/` | Base de datos |

## Comprobar que todo sigue bien

```bash
npm run check   # tipos, pruebas de la bolsa y pruebas de la base (no necesita Docker)
npm run build
```

## Todavía no incluye

- Pago en línea (Payphone u otro).
- Aviso por correo o WhatsApp cuando entra un pedido: revisa el panel.
- Captcha. Hay un límite de 5 pedidos por hora por correo y 100 en total.
