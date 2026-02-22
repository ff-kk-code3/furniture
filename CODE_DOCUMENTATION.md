# 产品管理系统 - 代码文档

> 项目地址：`/workspace/projects/`
> 技术栈：Next.js 16 + React 19 + TypeScript + Supabase + shadcn/ui + Tailwind CSS 4

---

## 📁 项目结构

```
workspace/projects/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API路由
│   │   │   ├── products/             # 产品API
│   │   │   │   ├── route.ts          # 产品列表和创建
│   │   │   │   └── import/           # 批量导入
│   │   │   │       └── route.ts      # 导入逻辑
│   │   │   ├── tags/                 # 标签API
│   │   │   │   ├── route.ts          # 标签列表和创建
│   │   │   │   └── [id]/             # 标签详情
│   │   │   │       └── route.ts      # 更新和删除
│   │   │   ├── products/             # 产品-标签关联
│   │   │   │   └── [productId]/
│   │   │   │       └── tags/
│   │   │   │           └── route.ts  # 产品标签管理
│   │   │   └── wechat/               # 微信相关
│   │   │       └── signature/
│   │   │           └── route.ts      # 微信签名API
│   │   ├── page.tsx                  # 产品列表页
│   │   ├── import/                   # 导入页面
│   │   │   └── page.tsx
│   │   ├── tags/                     # 标签管理页
│   │   │   └── page.tsx
│   │   ├── layout.tsx                # 根布局
│   │   ├── globals.css               # 全局样式
│   │   └── wechat-optimization.css   # 微信优化样式
│   ├── components/                   # 组件
│   │   └── ui/                       # shadcn/ui组件
│   ├── hooks/                        # 自定义Hooks
│   │   └── useWechatShare.ts         # 微信分享Hook
│   ├── storage/                      # 数据存储
│   │   └── database/                 # 数据库
│   │       ├── supabase-client.ts    # Supabase客户端
│   │       └── shared/
│   │           └── schema.ts         # 数据库schema
├── wxminiprogram/                    # 微信小程序
│   ├── pages/
│   │   └── index/                    # 首页
│   ├── app.js/json/wxss              # 小程序主文件
│   └── README.md                     # 小程序部署指南
├── vercel.json                       # Vercel配置
├── .env.example                      # 环境变量示例
├── package.json                      # 依赖配置
└── DEPLOYMENT.md                     # 部署指南
```

---

## 🗄️ 数据库Schema

**文件：** `src/storage/database/shared/schema.ts`

```typescript
import { defineDb } from '@supabase-db';

export const db = defineDb({
  // 产品表
  products: {
    id: {
      type: 'integer',
      primaryKey: true,
      autoIncrement: true
    },
    model: {
      type: 'text',
      unique: true,
      notNull: true
    },
    size: {
      type: 'text',
      default: null
    },
    price: {
      type: 'numeric',
      notNull: true
    },
    material: {
      type: 'text',
      default: null
    },
    quantity: {
      type: 'integer',
      notNull: true,
      default: 0
    },
    remark: {
      type: 'text',
      default: null
    },
    image_url: {
      type: 'text',
      default: null
    },
    created_at: {
      type: 'timestamp',
      default: 'now()'
    },
    updated_at: {
      type: 'timestamp',
      default: null
    }
  },

  // 标签表
  tags: {
    id: {
      type: 'integer',
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: 'text',
      unique: true,
      notNull: true
    },
    color: {
      type: 'text',
      default: 'blue'
    },
    created_at: {
      type: 'timestamp',
      default: 'now()'
    },
    updated_at: {
      type: 'timestamp',
      default: null
    }
  },

  // 产品-标签关联表
  product_tags: {
    id: {
      type: 'integer',
      primaryKey: true,
      autoIncrement: true
    },
    product_id: {
      type: 'integer',
      notNull: true,
      references: 'products.id'
    },
    tag_id: {
      type: 'integer',
      notNull: true,
      references: 'tags.id'
    },
    created_at: {
      type: 'timestamp',
      default: 'now()'
    }
  }
});
```

---

## 📡 API Routes

### 1. 产品API

**文件：** `src/app/api/products/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET - 获取产品列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '100');
    const search = searchParams.get('search') || '';
    const tagId = searchParams.get('tagId');

    const client = getSupabaseClient();
    let query = client.from('products').select('*').order('created_at', { ascending: false });

    // 搜索过滤
    if (search) {
      query = query.ilike('model', `%${search}%`);
    }

    // 标签过滤
    if (tagId) {
      query = query.eq('tag_id', parseInt(tagId));
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ products: data });
  } catch (error) {
    console.error('获取产品列表失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST - 创建产品
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, model, size, price, material, quantity, remark, image_url } = body;

    if (!model || !price || !quantity) {
      return NextResponse.json(
        { error: '型号、单价和数量为必填项' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('products')
      .insert([{
        name,
        model,
        size,
        price,
        material,
        quantity,
        remark,
        image_url
      }])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch (error) {
    console.error('创建产品失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
```

### 2. 批量导入API

**文件：** `src/app/api/products/import/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// POST - 批量导入产品
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 兼容多种数据格式
    let products = [];
    let overwrite = false;

    if (Array.isArray(body)) {
      products = body;
    } else if (body.data && Array.isArray(body.data)) {
      products = body.data;
      overwrite = body.overwrite || false;
    } else if (body.products && Array.isArray(body.products)) {
      products = body.products;
      overwrite = body.overwrite || false;
    } else {
      return NextResponse.json(
        { error: '数据格式错误' },
        { status: 400 }
      );
    }

    if (products.length === 0) {
      return NextResponse.json(
        { error: '没有产品数据' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();
    const results = {
      created: 0,
      updated: 0,
      skipped: 0
    };

    const importedProducts = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      // 数据验证
      if (!product.model || !product.price || !product.quantity) {
        console.error(`第 ${i + 1} 条数据：缺少必填字段`);
        continue;
      }

      // 检查是否已存在
      const { data: existing } = await client
        .from('products')
        .select('id')
        .eq('model', product.model)
        .maybeSingle();

      if (existing) {
        if (overwrite) {
          // 更新现有产品
          const { data: updated } = await client
            .from('products')
            .update({
              name: product.name,
              size: product.size,
              price: product.price,
              material: product.material,
              quantity: product.quantity,
              remark: product.remark,
              image_url: product.image_url,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id)
            .select()
            .single();

          if (updated) {
            results.updated++;
            importedProducts.push(updated);
          }
        } else {
          // 跳过重复
          results.skipped++;
        }
      } else {
        // 插入新产品
        const { data: created } = await client
          .from('products')
          .insert([{
            name: product.name,
            model: product.model,
            size: product.size,
            price: product.price,
            material: product.material,
            quantity: product.quantity,
            remark: product.remark,
            image_url: product.image_url
          }])
          .select()
          .single();

        if (created) {
          results.created++;
          importedProducts.push(created);
        }
      }
    }

    const message = `成功导入 ${results.created} 个产品` +
      (results.updated > 0 ? `，更新 ${results.updated} 个产品` : '') +
      (results.skipped > 0 ? `，跳过 ${results.skipped} 个重复产品` : '');

    return NextResponse.json({
      success: true,
      message,
      summary: results,
      products: importedProducts
    });
  } catch (error) {
    console.error('导入产品失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
```

### 3. 标签管理API

**文件：** `src/app/api/tags/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET - 获取所有标签
export async function GET() {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('tags')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ tags: data });
  } catch (error) {
    console.error('获取标签列表失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST - 创建标签
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name) {
      return NextResponse.json(
        { error: '标签名称不能为空' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('tags')
      .insert([{ name, color: color || 'blue' }])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ tag: data }, { status: 201 });
  } catch (error) {
    console.error('创建标签失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
```

### 4. 标签详情API

**文件：** `src/app/api/tags/[id]/route.ts`

```typescript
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

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('tags')
      .update({ name, color, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ tag: data });
  } catch (error) {
    console.error('更新标签失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// DELETE - 删除标签
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const client = getSupabaseClient();

    // 先删除关联的产品标签
    await client.from('product_tags').delete().eq('tag_id', id);

    // 删除标签
    const { error } = await client.from('tags').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('删除标签失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
```

### 5. 产品标签关联API

**文件：** `src/app/api/products/[productId]/tags/route.ts`

```typescript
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
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const tags = data.map(item => item.tags).filter(Boolean);
    return NextResponse.json({ tags });
  } catch (error) {
    console.error('获取产品标签失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// POST - 设置产品标签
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
    await client.from('product_tags').delete().eq('product_id', productId);

    // 插入新标签
    if (tagIds.length > 0) {
      const insertData = tagIds.map((tagId: number) => ({
        product_id: productId,
        tag_id: tagId
      }));

      const { error } = await client.from('product_tags').insert(insertData);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('设置产品标签失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// PUT - 设置产品标签（兼容POST）
export async function PUT(request: NextRequest, context: RouteContext) {
  return POST(request, context);
}
```

### 6. 微信签名API

**文件：** `src/app/api/wechat/signature/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

const WECHAT_APPID = process.env.NEXT_PUBLIC_WECHAT_APPID || '';
const WECHAT_APPSECRET = process.env.WECHAT_APPSECRET || '';

let accessTokenCache: { token: string; expiresAt: number } | null = null;
let jsapiTicketCache: { ticket: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (accessTokenCache && accessTokenCache.expiresAt > now) {
    return accessTokenCache.token;
  }

  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}`;
  const response = await fetch(url);
  const data = await response.json();

  if (data.errcode) {
    throw new Error(`获取access_token失败: ${data.errmsg}`);
  }

  accessTokenCache = {
    token: data.access_token,
    expiresAt: now + (data.expires_in - 300) * 1000,
  };

  return data.access_token;
}

async function getJsapiTicket(): Promise<string> {
  const now = Date.now();
  if (jsapiTicketCache && jsapiTicketCache.expiresAt > now) {
    return jsapiTicketCache.ticket;
  }

  const accessToken = await getAccessToken();
  const url = `https://api.weixin.qq.com/cgi-bin/ticket/getticket?access_token=${accessToken}&type=jsapi`;
  const response = await fetch(url);
  const data = await response.json();

  if (data.errcode) {
    throw new Error(`获取jsapi_ticket失败: ${data.errmsg}`);
  }

  jsapiTicketCache = {
    ticket: data.ticket,
    expiresAt: now + (data.expires_in - 300) * 1000,
  };

  return data.ticket;
}

function generateSignature(ticket: string, nonceStr: string, timestamp: number, url: string): string {
  const crypto = require('crypto');
  const str = `jsapi_ticket=${ticket}&noncestr=${nonceStr}&timestamp=${timestamp}&url=${url}`;
  return crypto.createHash('sha1').update(str).digest('hex');
}

function generateNonceStr(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: '缺少url参数' }, { status: 400 });
    }

    if (!WECHAT_APPID || !WECHAT_APPSECRET) {
      return NextResponse.json({
        error: '微信配置缺失',
        appId: 'your_app_id',
        timestamp: Date.now(),
        nonceStr: generateNonceStr(),
        signature: 'demo_signature'
      });
    }

    const jsapiTicket = await getJsapiTicket();
    const nonceStr = generateNonceStr();
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = generateSignature(jsapiTicket, nonceStr, timestamp, url);

    return NextResponse.json({
      appId: WECHAT_APPID,
      timestamp,
      nonceStr,
      signature,
    });
  } catch (error) {
    console.error('获取微信签名失败:', error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
```

---

## 📄 页面组件

### 1. 产品列表页

**文件：** `src/app/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Download, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { useWechatShare } from '@/hooks/useWechatShare';

interface Product {
  id: number;
  model: string;
  size: string;
  price: string | number;
  material: string;
  quantity: number;
  remark: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // 初始化微信分享
  useWechatShare({
    title: '产品管理系统',
    desc: `查看${filteredProducts.length}个产品，支持搜索、筛选和批量导出`,
    link: typeof window !== 'undefined' ? window.location.href : '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = products.filter(product =>
        product.model.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data.products);
      setFilteredProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredProducts.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectProduct = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(productId => productId !== id));
    }
  };

  const handleExportToExcel = () => {
    const selectedProducts = products.filter(p => selectedIds.includes(p.id));

    if (selectedProducts.length === 0) {
      alert('请先选择要导出的产品');
      return;
    }

    const exportData = selectedProducts.map(p => ({
      '型号': p.model,
      '尺寸': p.size || '-',
      '单价': p.price,
      '材质': p.material || '-',
      '数量': p.quantity,
      '备注': p.remark || '-',
      '图片链接': p.image_url || '-'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品报价清单');
    XLSX.writeFile(wb, '产品报价清单.xlsx');
  };

  const isAllSelected = filteredProducts.length > 0 &&
    filteredProducts.every(p => selectedIds.includes(p.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 pb-32 md:pb-8">
        <div className="flex justify-between items-center mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">产品列表</h1>
          <Button variant="outline" size="sm" onClick={() => window.location.href = '/tags'}>
            标签管理
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="搜索产品型号..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="select-all"
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                />
                <label htmlFor="select-all" className="text-sm font-medium">全选</label>
              </div>

              <Button variant="outline" onClick={() => window.location.href = '/import'}>
                导入数据
              </Button>

              <Button onClick={handleExportToExcel} disabled={selectedIds.length === 0}>
                <Download className="h-4 w-4 mr-2" />
                导出Excel
              </Button>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <p className="text-sm text-gray-600 mt-3">
              已选择 {selectedIds.length} 个产品
            </p>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">加载中...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {searchQuery ? '没有找到匹配的产品' : '暂无产品数据'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <Checkbox
                      id={`product-${product.id}`}
                      checked={selectedIds.includes(product.id)}
                      onCheckedChange={(checked) =>
                        handleSelectProduct(product.id, checked as boolean)
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate">{product.model}</h3>
                    </div>
                  </div>

                  <div className="relative w-full h-48 mb-3 bg-gray-100 rounded-lg overflow-hidden">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.model}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        无图片
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">尺寸：</span>
                      <span>{product.size || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">单价：</span>
                      <span className="font-semibold text-blue-600">¥{product.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">数量：</span>
                      <span>{product.quantity}</span>
                    </div>
                    {product.material && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">材质：</span>
                        <span>{product.material}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* 移动端底部操作栏 */}
        {selectedIds.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg md:hidden z-50">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  已选择 {selectedIds.length} 个产品
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>
                  清除
                </Button>
                <Button size="sm" onClick={handleExportToExcel} className="min-h-[44px] min-w-[100px]">
                  <Download className="h-4 w-4 mr-1" />
                  导出
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

### 2. 导入页面

**文件：** `src/app/import/page.tsx`

```typescript
'use client';

import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Download, Upload, FileSpreadsheet, FileJson, ArrowLeft, CheckCircle } from 'lucide-react';

interface Product {
  name?: string;
  model: string;
  size?: string;
  price: string | number;
  material?: string;
  quantity: number;
  remark?: string;
  image_url?: string;
}

export default function ImportPage() {
  const [activeTab, setActiveTab] = useState('excel');
  const [excelData, setExcelData] = useState<Product[]>([]);
  const [jsonData, setJsonData] = useState('');
  const [parsedJsonData, setParsedJsonData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 下载Excel模板
  const downloadTemplate = () => {
    const template = [
      {
        '型号': 'PROD-001',
        '尺寸': '200x300',
        '单价': 100,
        '材质': '钢材',
        '数量': 10,
        '备注': '示例产品',
        '图片链接': 'https://example.com/image.jpg'
      }
    ];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '模板');
    XLSX.writeFile(wb, '产品导入模板.xlsx');
  };

  // 处理Excel文件
  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);

        const products: Product[] = jsonData.map((row: any) => ({
          name: row['名称'] || row['name'],
          model: row['型号'] || row['model'],
          size: row['尺寸'] || row['size'],
          price: row['单价'] || row['price'],
          material: row['材质'] || row['material'],
          quantity: row['数量'] || row['quantity'],
          remark: row['备注'] || row['remark'],
          image_url: row['图片链接'] || row['image_url']
        }));

        setExcelData(products);
      } catch (error) {
        console.error('解析Excel失败:', error);
        alert('解析Excel文件失败，请检查文件格式');
      } finally {
        setLoading(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  // 处理JSON数据
  const handleJsonChange = (value: string) => {
    setJsonData(value);
    try {
      const parsed = JSON.parse(value);
      const products = Array.isArray(parsed) ? parsed : [parsed];
      setParsedJsonData(products);
    } catch (error) {
      setParsedJsonData([]);
    }
  };

  // 导入数据
  const handleImport = async () => {
    const dataToImport = activeTab === 'excel' ? excelData : parsedJsonData;

    if (dataToImport.length === 0) {
      alert('没有可导入的数据');
      return;
    }

    setImporting(true);

    try {
      const response = await fetch('/api/products/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          products: dataToImport,
          overwrite
        })
      });

      const text = await response.text();
      const result = JSON.parse(text);

      if (result.success) {
        alert(`${result.message}\n新增: ${result.summary.created}, 更新: ${result.summary.updated}, 跳过: ${result.summary.skipped}`);
        // 重置数据
        if (activeTab === 'excel') {
          setExcelData([]);
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        } else {
          setJsonData('');
          setParsedJsonData([]);
        }
        setShowConfirm(false);
        // 返回列表页
        window.location.href = '/';
      } else {
        alert(result.error || '导入失败');
      }
    } catch (error) {
      console.error('导入失败:', error);
      alert('导入失败，请重试');
    } finally {
      setImporting(false);
    }
  };

  const showConfirmDialog = () => {
    const dataToImport = activeTab === 'excel' ? excelData : parsedJsonData;
    if (dataToImport.length === 0) {
      alert('没有可导入的数据');
      return;
    }
    setShowConfirm(true);
  };

  const previewData = activeTab === 'excel' ? excelData : parsedJsonData;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">导入产品数据</h1>
          <Button variant="outline" onClick={() => window.location.href = '/'}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回列表
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="excel">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Excel 导入
            </TabsTrigger>
            <TabsTrigger value="json">
              <FileJson className="h-4 w-4 mr-2" />
              JSON 导入
            </TabsTrigger>
          </TabsList>

          <TabsContent value="excel" className="mt-6">
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4">Excel 表格导入</h2>
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium mb-2">导入步骤：</p>
                  <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                    <li>下载Excel模板</li>
                    <li>按照模板格式填写产品数据</li>
                    <li>上传填写好的Excel文件</li>
                    <li>选择是否覆盖重复型号</li>
                    <li>点击"导入数据"按钮</li>
                    <li>确认导入信息</li>
                  </ol>
                </div>
              </div>

              <div>
                <Button onClick={downloadTemplate} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  下载Excel模板
                </Button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  上传Excel文件
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelUpload}
                  disabled={loading}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
              </div>

              {excelData.length > 0 && (
                <div>
                  <h3 className="text-md font-semibold mb-2">预览数据（{excelData.length}条）</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">型号</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">尺寸</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">单价</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数量</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {excelData.slice(0, 5).map((product, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.model}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.size || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.price}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {excelData.length > 5 && (
                    <p className="text-sm text-gray-500 mt-2">还有 {excelData.length - 5} 条数据...</p>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="json" className="mt-6">
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4">JSON 数据导入</h2>
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800 font-medium mb-2">JSON格式示例：</p>
                  <pre className="text-xs text-yellow-700 overflow-x-auto">
{`[
  {
    "model": "PROD-001",
    "size": "200x300",
    "price": 100,
    "material": "钢材",
    "quantity": 10,
    "remark": "示例产品",
    "image_url": "https://example.com/image.jpg"
  }
]`}
                  </pre>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  粘贴JSON数据
                </label>
                <Textarea
                  value={jsonData}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  placeholder="粘贴JSON数据..."
                  rows={10}
                  className="font-mono text-sm"
                />
              </div>

              {parsedJsonData.length > 0 && (
                <div>
                  <p className="text-sm text-green-600">
                    ✓ 成功解析 {parsedJsonData.length} 条数据
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {previewData.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                id="overwrite"
                checked={overwrite}
                onCheckedChange={(checked) => setOverwrite(checked as boolean)}
              />
              <label htmlFor="overwrite" className="text-sm font-medium text-gray-700">
                覆盖重复型号的产品数据
              </label>
            </div>

            <Button
              onClick={showConfirmDialog}
              disabled={importing}
              className="w-full sm:w-auto"
            >
              <Upload className="h-4 w-4 mr-2" />
              {importing ? '导入中...' : '导入数据'}
            </Button>
          </div>
        )}

        {/* 确认对话框 */}
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认导入</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-800 font-medium">
                      准备导入 {previewData.length} 条产品数据
                    </p>
                    {overwrite && (
                      <p className="text-sm text-orange-600 mt-1">
                        ⚠️ 已启用覆盖模式，重复型号的产品将被更新
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowConfirm(false)}>
                  取消
                </Button>
                <Button onClick={handleImport} disabled={importing}>
                  {importing ? '导入中...' : '确认导入'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
```

### 3. 标签管理页面

**文件：** `src/app/tags/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

interface Tag {
  id: number;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [formData, setFormData] = useState({ name: '', color: 'blue' });

  const colorOptions = [
    { value: 'blue', label: '蓝色', bg: 'bg-blue-500' },
    { value: 'green', label: '绿色', bg: 'bg-green-500' },
    { value: 'red', label: '红色', bg: 'bg-red-500' },
    { value: 'yellow', label: '黄色', bg: 'bg-yellow-500' },
    { value: 'purple', label: '紫色', bg: 'bg-purple-500' },
    { value: 'pink', label: '粉色', bg: 'bg-pink-500' },
    { value: 'orange', label: '橙色', bg: 'bg-orange-500' },
    { value: 'gray', label: '灰色', bg: 'bg-gray-500' },
  ];

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      const data = await response.json();
      setTags(data.tags);
    } catch (error) {
      console.error('获取标签失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('请输入标签名称');
      return;
    }

    try {
      const url = editingTag ? `/api/tags/${editingTag.id}` : '/api/tags';
      const method = editingTag ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        alert(editingTag ? '更新成功' : '创建成功');
        setShowDialog(false);
        setEditingTag(null);
        setFormData({ name: '', color: 'blue' });
        fetchTags();
      } else {
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('保存失败:', error);
      alert('操作失败');
    }
  };

  const handleEdit = (tag: Tag) => {
    setEditingTag(tag);
    setFormData({ name: tag.name, color: tag.color });
    setShowDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个标签吗？')) {
      return;
    }

    try {
      const response = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
      if (response.ok) {
        alert('删除成功');
        fetchTags();
      } else {
        const data = await response.json();
        alert(data.error || '删除失败');
      }
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">标签管理</h1>
          <Button onClick={() => window.location.href = '/'}>
            返回列表
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold">标签列表</h2>
              <p className="text-sm text-gray-600">共 {tags.length} 个标签</p>
            </div>

            <Dialog open={showDialog} onOpenChange={(open) => {
              setShowDialog(open);
              if (!open) {
                setEditingTag(null);
                setFormData({ name: '', color: 'blue' });
              }
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  新建标签
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingTag ? '编辑标签' : '新建标签'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      标签名称
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="输入标签名称"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      标签颜色
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {colorOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setFormData({ ...formData, color: option.value })}
                          className={`w-8 h-8 rounded-full ${option.bg} ${
                            formData.color === option.value ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                          }`}
                          title={option.label}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end">
                    <Button variant="outline" onClick={() => setShowDialog(false)}>
                      取消
                    </Button>
                    <Button onClick={handleSave}>
                      保存
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">加载中...</p>
          </div>
        ) : tags.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">暂无标签</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {tags.map((tag) => (
              <Card key={tag.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={`bg-${tag.color}-500`}>
                      {tag.name}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(tag)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(tag.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    创建于 {new Date(tag.created_at).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 🎣 自定义Hooks

### 微信分享Hook

**文件：** `src/hooks/useWechatShare.ts`

```typescript
'use client';

import { useEffect, useState } from 'react';

interface ShareConfig {
  title?: string;
  desc?: string;
  link?: string;
  imgUrl?: string;
}

export function useWechatShare(shareConfig: ShareConfig = {}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const isWechat = /micromessenger/i.test(navigator.userAgent);
    if (!isWechat) return;

    loadWechatSDK();
  }, []);

  const loadWechatSDK = async () => {
    if (typeof window === 'undefined') return;

    if (window.wx) {
      setIsLoaded(true);
      initWechatSDK();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js';
    script.async = true;
    script.onload = () => {
      setIsLoaded(true);
      initWechatSDK();
    };
    document.head.appendChild(script);
  };

  const initWechatSDK = async () => {
    try {
      const url = window.location.href.split('#')[0];
      const response = await fetch('/api/wechat/signature', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) return;

      const data = await response.json();

      window.wx.config({
        debug: process.env.NODE_ENV === 'development',
        appId: data.appId,
        timestamp: data.timestamp,
        nonceStr: data.nonceStr,
        signature: data.signature,
        jsApiList: [
          'updateAppMessageShareData',
          'updateTimelineShareData',
          'onMenuShareAppMessage',
          'onMenuShareTimeline',
        ],
      });

      window.wx.ready(() => {
        const shareData = {
          title: shareConfig.title || '产品管理系统',
          desc: shareConfig.desc || '专业的产品管理工具',
          link: shareConfig.link || window.location.href,
          imgUrl: shareConfig.imgUrl || '/og-image.png',
        };

        window.wx.updateAppMessageShareData(shareData);
        window.wx.updateTimelineShareData(shareData);
      });
    } catch (error) {
      console.error('初始化微信JSSDK失败:', error);
    }
  };

  return { isLoaded };
}
```

---

## 🎨 样式文件

### 微信优化样式

**文件：** `src/app/wechat-optimization.css`

```css
/* 微信浏览器优化 */
html, body {
  -webkit-text-size-adjust: 100% !important;
  text-size-adjust: 100% !important;
  -webkit-tap-highlight-color: transparent;
}

body {
  overscroll-behavior-y: contain;
}

button, a, [role="button"] {
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
}

* {
  -webkit-overflow-scrolling: touch;
}

@media (max-width: 640px) {
  h1 { font-size: 1.5rem !important; }
  h2 { font-size: 1.25rem !important; }
  h3 { font-size: 1.125rem !important; }

  button, [role="button"] {
    min-height: 44px;
    min-width: 44px;
  }

  input, textarea {
    min-height: 44px;
    font-size: 16px !important;
  }

  .card { margin: 0 0 1rem 0; }

  .mobile-bottom-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    padding: 12px 16px;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
    z-index: 50;
  }

  .has-mobile-bottom-bar {
    padding-bottom: 80px;
  }
}
```

---

## 📦 配置文件

### Vercel配置

**文件：** `vercel.json`

```json
{
  "version": 2,
  "name": "product-management-system",
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "routes": [
    { "src": "/(.*)", "dest": "/" }
  ],
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key",
    "NEXT_PUBLIC_WECHAT_APPID": "@wechat-appid",
    "WECHAT_APPSECRET": "@wechat-appsecret"
  },
  "buildCommand": "pnpm run build",
  "outputDirectory": ".next",
  "installCommand": "pnpm install"
}
```

### 环境变量示例

**文件：** `.env.example`

```bash
# Supabase配置
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# 微信配置（可选）
NEXT_PUBLIC_WECHAT_APPID=your_wechat_appid
WECHAT_APPSECRET=your_wechat_appsecret

# 应用配置
NEXT_PUBLIC_APP_NAME=产品管理系统
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

---

## 📱 微信小程序代码

### 小程序主文件

**文件：** `wxminiprogram/app.js`

```javascript
App({
  onLaunch() {
    this.checkLogin();
  },

  onShow() {
    console.log('小程序显示');
  },

  onHide() {
    console.log('小程序隐藏');
  },

  onError(error) {
    console.error('小程序错误:', error);
  },

  globalData: {
    userInfo: null,
    webviewUrl: 'https://your-app.vercel.app',
  },

  checkLogin() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.globalData.userInfo = userInfo;
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  },

  updateWebviewUrl(url) {
    this.globalData.webviewUrl = url;
    wx.setStorageSync('webviewUrl', url);
  },

  getWebviewUrl() {
    try {
      const url = wx.getStorageSync('webviewUrl');
      if (url) {
        this.globalData.webviewUrl = url;
      }
    } catch (error) {
      console.error('获取WebView URL失败:', error);
    }
    return this.globalData.webviewUrl;
  }
});
```

### 小程序配置

**文件：** `wxminiprogram/app.json`

```json
{
  "pages": [
    "pages/index/index"
  ],
  "window": {
    "navigationBarTitleText": "产品管理系统",
    "navigationBarBackgroundColor": "#ffffff",
    "navigationBarTextStyle": "black",
    "backgroundColor": "#f5f5f5"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json",
  "lazyCodeLoading": "requiredComponents"
}
```

### 首页逻辑

**文件：** `wxminiprogram/pages/index/index.js`

```javascript
const app = getApp();

Page({
  data: {
    webviewUrl: '',
    loading: true,
    error: false,
    errorMessage: '',
    showConfig: false,
    configUrl: ''
  },

  onLoad(options) {
    const url = options.url;
    if (url) {
      app.updateWebviewUrl(decodeURIComponent(url));
    }
    this.loadWebviewUrl();
  },

  loadWebviewUrl() {
    this.setData({ loading: true, error: false });

    try {
      const url = app.getWebviewUrl();

      if (!url || url === 'https://your-app.vercel.app') {
        this.setData({
          loading: false,
          error: true,
          errorMessage: '请先配置WebView访问地址',
          configUrl: url || ''
        });
        return;
      }

      this.setData({
        webviewUrl: url,
        loading: false
      });

    } catch (error) {
      this.setData({
        loading: false,
        error: true,
        errorMessage: '加载失败，请重试'
      });
    }
  },

  handleReload() {
    this.loadWebviewUrl();
  },

  showConfigModal() {
    this.setData({
      showConfig: true,
      configUrl: app.getWebviewUrl()
    });
  },

  hideConfigModal() {
    this.setData({ showConfig: false });
  },

  handleConfigInput(e) {
    this.setData({ configUrl: e.detail.value });
  },

  handleSaveConfig() {
    const url = this.data.configUrl.trim();
    if (!url) {
      wx.showToast({ title: '请输入URL', icon: 'none' });
      return;
    }
    app.updateWebviewUrl(url);
    wx.showToast({ title: '保存成功', icon: 'success' });
    this.hideConfigModal();
    this.loadWebviewUrl();
  },

  onShareAppMessage() {
    return {
      title: '产品管理系统',
      path: '/pages/index/index'
    };
  }
});
```

### 首页视图

**文件：** `wxminiprogram/pages/index/index.wxml`

```xml
<view class="container">
  <view wx:if="{{loading}}" class="loading">
    <view class="loading-icon">⟳</view>
    <text class="loading-text">正在加载...</text>
  </view>

  <view wx:if="{{error && !loading}}" class="error">
    <view class="error-icon">⚠️</view>
    <view class="error-title">加载失败</view>
    <view class="error-desc">{{errorMessage}}</view>
    <button class="error-btn" bindtap="handleReload">重新加载</button>
  </view>

  <view wx:if="{{!loading && !error}}" class="webview-container">
    <web-view src="{{webviewUrl}}" bindload="onWebviewLoad" binderror="onWebviewError"></web-view>
  </view>

  <view class="config-btn" bindtap="showConfigModal" wx:if="{{!loading}}">⚙️</view>

  <view wx:if="{{showConfig}}" class="config-modal" catchtap="handleCancelConfig">
    <view class="config-modal-content" catchtap="">
      <view class="config-modal-title">配置WebView地址</view>
      <input
        class="config-modal-input"
        type="text"
        placeholder="请输入Vercel部署地址"
        value="{{configUrl}}"
        bindinput="handleConfigInput"
      />
      <view class="config-modal-tip">示例: https://your-app.vercel.app</view>
      <view class="config-modal-buttons">
        <button class="config-modal-btn config-modal-btn-cancel" bindtap="handleCancelConfig">取消</button>
        <button class="config-modal-btn config-modal-btn-confirm" bindtap="handleSaveConfig">保存</button>
      </view>
    </view>
  </view>
</view>
```

---

## 📚 相关文档

- **部署指南**：`DEPLOYMENT.md`
- **优化总结**：`OPTIMIZATION_SUMMARY.md`
- **小程序部署**：`wxminiprogram/README.md`

---

## 🔧 技术栈

- **框架**：Next.js 16 (App Router)
- **语言**：TypeScript 5
- **UI库**：shadcn/ui (Radix UI)
- **样式**：Tailwind CSS 4
- **数据库**：Supabase (PostgreSQL)
- **Excel处理**：xlsx
- **部署**：Vercel
- **小程序**：微信小程序 (WebView)

---

## 📝 注意事项

1. **环境变量**：部署前必须配置 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. **微信分享**：如需微信分享功能，需配置微信AppID和AppSecret，并在微信公众平台配置JS接口安全域名
3. **小程序**：部署小程序前需配置业务域名
4. **图片优化**：使用Next.js Image组件，需配置允许的域名

---

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start
```

---

*文档生成时间：2026年*
