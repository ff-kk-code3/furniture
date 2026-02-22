import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface RouteContext {
  params: Promise<{ productId: string }>;
}

// GET - 获取产品的标签
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('product_tags')
      .select('tags(*)')
      .eq('product_id', productId);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    const tags = data.map(item => item.tags).filter(Boolean);
    return NextResponse.json({ tags });
  } catch (error) {
    console.error('获取产品标签失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// POST - 为产品添加标签（或设置标签）
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { productId } = await context.params;
    const body = await request.json();
    const { tagIds } = body;

    if (!tagIds || !Array.isArray(tagIds)) {
      return NextResponse.json(
        { error: 'tagIds 必须是数组' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    // 先删除旧标签
    await client
      .from('product_tags')
      .delete()
      .eq('product_id', productId);

    // 插入新标签
    if (tagIds.length > 0) {
      const insertData = tagIds.map((tagId: number) => ({
        product_id: productId,
        tag_id: tagId
      }));

      const { error } = await client
        .from('product_tags')
        .insert(insertData);

      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('设置产品标签失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// PUT - 设置产品标签（与 POST 功能相同，提供兼容性）
export async function PUT(request: NextRequest, context: RouteContext) {
  return POST(request, context);
}
