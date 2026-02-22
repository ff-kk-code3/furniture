import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    // 记录请求信息
    const bodyText = await request.text();
    console.log('=== API 接收到的请求 ===');
    console.log('Content-Type:', request.headers.get('content-type'));
    console.log('请求体长度:', bodyText.length);
    console.log('请求体前 500 字符:', bodyText.substring(0, 500));

    let parsedBody;
    try {
      parsedBody = JSON.parse(bodyText);
    } catch (parseError) {
      console.error('JSON 解析失败:', parseError);
      const errorResponse = {
        error: `JSON解析错误：${parseError instanceof Error ? parseError.message : '未知错误'}`
      };

      console.log('=== API 返回错误响应 ===');
      console.log('状态码:', 400);
      console.log('响应内容:', JSON.stringify(errorResponse));

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    // 支持两种格式：直接数组或包含 data 字段的对象
    let products;
    let overwrite = false;

    if (Array.isArray(parsedBody)) {
      // 直接数组格式
      products = parsedBody;
    } else if (parsedBody.data && Array.isArray(parsedBody.data)) {
      // 对象格式，包含 data 字段
      products = parsedBody.data;
      overwrite = parsedBody.overwrite === true;
    } else if (parsedBody.products && Array.isArray(parsedBody.products)) {
      // 对象格式，包含 products 字段
      products = parsedBody.products;
      overwrite = parsedBody.overwrite === true;
    } else {
      console.error('无效的请求格式:', parsedBody);
      const errorResponse = {
        error: '数据格式错误，必须是数组或包含 data/products 字段的对象'
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    console.log('覆盖模式:', overwrite);

    if (products.length === 0) {
      const errorResponse = {
        error: '数据为空'
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    // 验证每个产品数据
    const errors: string[] = [];
    const validProducts = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const index = i + 1;

      if (!product.model || typeof product.model !== 'string' || product.model.trim() === '') {
        errors.push(`第 ${index} 条数据：型号无效（${JSON.stringify(product.model)}）`);
        continue;
      }

      if (!product.price || (typeof product.price !== 'string' && typeof product.price !== 'number')) {
        errors.push(`第 ${index} 条数据：单价无效（${JSON.stringify(product.price)}）`);
        continue;
      }

      if (product.quantity === undefined || product.quantity === null || typeof product.quantity !== 'number') {
        errors.push(`第 ${index} 条数据：数量无效（${JSON.stringify(product.quantity)}）`);
        continue;
      }

      // 清理和转换数据
      validProducts.push({
        model: String(product.model).trim(),
        size: product.size ? String(product.size).trim() : null,
        price: String(product.price),
        material: product.material ? String(product.material).trim() : null,
        quantity: Number(product.quantity),
        remark: product.remark ? String(product.remark).trim() : null,
        image_url: product.image_url ? String(product.image_url).trim() : null
      });
    }

    if (errors.length > 0) {
      const displayErrors = errors.slice(0, 5);
      const errorSummary = displayErrors.join('; ') + (errors.length > 5 ? ` ...还有 ${errors.length - 5} 个错误` : '');

      const errorResponse = {
        error: `数据验证失败：${errorSummary}`
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    if (validProducts.length === 0) {
      const errorResponse = {
        error: '没有有效的产品数据'
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    const client = getSupabaseClient();

    console.log('准备导入产品数量:', validProducts.length);
    console.log('示例数据:', JSON.stringify(validProducts.slice(0, 2), null, 2));

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    const results = [];

    for (const product of validProducts) {
      if (overwrite) {
        // 覆盖模式：先查找是否存在
        const { data: existing } = await client
          .from('products')
          .select('id')
          .eq('model', product.model)
          .single();

        if (existing) {
          // 存在则更新
          const { data: updated, error: updateError } = await client
            .from('products')
            .update({
              ...product,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)
            .select()
            .single();

          if (updateError) {
            console.error('更新失败:', updateError);
          } else {
            updatedCount++;
            results.push(updated);
          }
        } else {
          // 不存在则插入
          const { data: created, error: insertError } = await client
            .from('products')
            .insert(product)
            .select()
            .single();

          if (insertError) {
            console.error('插入失败:', insertError);
          } else {
            createdCount++;
            results.push(created);
          }
        }
      } else {
        // 非覆盖模式：直接插入
        const { data: existing } = await client
          .from('products')
          .select('id')
          .eq('model', product.model)
          .single();

        if (existing) {
          // 型号已存在，跳过
          skippedCount++;
        } else {
          // 不存在则插入
          const { data: created, error: insertError } = await client
            .from('products')
            .insert(product)
            .select()
            .single();

          if (insertError) {
            console.error('插入失败:', insertError);
          } else {
            createdCount++;
            results.push(created);
          }
        }
      }
    }

    const successResponse = {
      success: true,
      message: `成功导入 ${createdCount} 个产品` +
        (updatedCount > 0 ? `，更新 ${updatedCount} 个产品` : '') +
        (skippedCount > 0 ? `，跳过 ${skippedCount} 个重复产品` : ''),
      summary: {
        created: createdCount,
        updated: updatedCount,
        skipped: skippedCount
      },
      products: results
    };

    return new Response(JSON.stringify(successResponse), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache'
      }
    });

  } catch (error) {
    console.error('导入异常:', error);

    const errorResponse = {
      error: `服务器错误：${error instanceof Error ? error.message : '未知错误'}`
    };

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache'
      }
    });
  }
}
