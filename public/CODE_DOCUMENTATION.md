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
