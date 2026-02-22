import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface RouteContext {
  params: Promise<{ id: string }>;
}

// PUT - 更新标签
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { name, color } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: '标签名称不能为空' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    // 检查标签名称是否与其他标签重复
    const { data: existing } = await client
      .from('tags')
      .select('id')
      .ilike('name', name.trim())
      .neq('id', parseInt(id))
      .single();

    if (existing) {
      return NextResponse.json(
        { error: '标签名称已存在' },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from('tags')
      .update({
        name: name.trim(),
        color: color || '#3B82F6',
        updatedAt: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ tag: data });
  } catch (error) {
    console.error('更新标签失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// DELETE - 删除标签
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const client = getSupabaseClient();

    const { error } = await client
      .from('tags')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('删除标签失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
