import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');

  const client = getSupabaseClient();

  let supabaseQuery = client
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (query && query.trim()) {
    supabaseQuery = supabaseQuery.ilike('model', `%${query.trim()}%`);
  }

  const { data, error } = await supabaseQuery;

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ products: data });
}
