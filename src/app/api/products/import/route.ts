import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    const products = await request.json();

    if (!Array.isArray(products)) {
      return NextResponse.json(
        { error: '数据格式错误，必须是数组' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('products')
      .insert(products)
      .select();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: `成功导入 ${data.length} 个产品`,
      products: data 
    });
  } catch (error) {
    return NextResponse.json(
      { error: '导入失败' },
      { status: 500 }
    );
  }
}
