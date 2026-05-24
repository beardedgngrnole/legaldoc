import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, firmName, email, password } = await request.json();

    // Use anon key for signup
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Sign up user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json({ error: authError?.message || 'Failed to create user' }, { status: 400 });
    }

    // Try to create user profile — may fail but don't block signup
    try {
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );

      await supabaseAdmin.from('users').insert({
        id: authData.user.id,
        email,
        first_name: firstName,
        last_name: lastName,
        firm_name: firmName,
        plan: 'starter',
        documents_remaining: 5,
        created_at: new Date().toISOString(),
      });
    } catch (profileErr) {
      console.error('Profile creation failed (non-blocking):', profileErr);
    }

    return NextResponse.json({ success: true, userId: authData.user.id });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('Signup error:', errorMsg, error);
    return NextResponse.json({ error: `Internal server error: ${errorMsg}` }, { status: 500 });
  }
}
