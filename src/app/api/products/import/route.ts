import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function POST(request: NextRequest) {
  try {
    const bodyText = await request.text();
    let products;

    try {
      products = JSON.parse(bodyText);
    } catch (parseError) {
      const errorResponse = {
        error: `JSON解析错误：${parseError instanceof Error ? parseError.message : '未知错误'}`
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    if (!Array.isArray(products)) {
      const errorResponse = {
        error: '数据格式错误，必须是数组'
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 400,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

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

    const { data, error } = await client
      .from('products')
      .insert(validProducts)
      .select();

    if (error) {
      console.error('数据库错误:', error);

      const errorResponse = {
        error: `数据库错误：${error.message}`
      };

      return new Response(JSON.stringify(errorResponse), {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    const successResponse = {
      success: true,
      message: `成功导入 ${data.length} 个产品`,
      products: data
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
