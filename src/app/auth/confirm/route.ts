// Destino de los enlaces que Supabase envía por correo (confirmar cuenta, nueva contraseña).
import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { safePath } from '@/lib/shop';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const token_hash = params.get('token_hash');
  const type = params.get('type') as EmailOtpType | null;
  const db = await supabase();
  const result = code
    ? await db.auth.exchangeCodeForSession(code)
    : token_hash && type
      ? await db.auth.verifyOtp({ token_hash, type })
      : null;
  const ok = result && !result.error;
  return NextResponse.redirect(new URL(ok ? safePath(params.get('next')) : '/login?error=1', request.url));
}
