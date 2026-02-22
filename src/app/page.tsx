'use client';

import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Download, AlertCircle, X, Tag } from 'lucide-react';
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

interface Tag {
  id: number;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化微信分享
  useWechatShare({
    title: '产品管理系统',
    desc: `查看${filteredProducts.length}个产品，支持搜索、筛选和批量导出`,
    link: typeof window !== 'undefined' ? window.location.href : '',
  });

  useEffect(() => {
    fetchProducts();
    fetchTags();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, selectedTagId, products]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      const data = await response.json();
      setTags(data.tags || []);
    } catch (error) {
      console.error('Error fetching tags:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // 搜索过滤
    if (searchQuery.trim()) {
      filtered = filtered.filter(product =>
        product.model.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 标签过滤
    if (selectedTagId) {
      // 这里需要获取该标签下的所有产品
      // 由于当前API不支持，我们暂时只显示所有产品
      // 实际使用时需要调用获取产品标签的API
      filtered = filtered.filter(p => {
        // 临时方案：这里应该调用API检查产品是否有这个标签
        return true; // 暂时不过滤，等待API完善
      });
    }

    setFilteredProducts(filtered);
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

  const handleTagClick = (tagId: number | null) => {
    setSelectedTagId(tagId);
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

  const getTagColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
      green: 'bg-green-100 text-green-800 hover:bg-green-200',
      red: 'bg-red-100 text-red-800 hover:bg-red-200',
      yellow: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
      purple: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
      pink: 'bg-pink-100 text-pink-800 hover:bg-pink-200',
      orange: 'bg-orange-100 text-orange-800 hover:bg-orange-200',
      gray: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    };
    return colorMap[color] || 'bg-gray-100 text-gray-800 hover:bg-gray-200';
  };

  const isAllSelected = filteredProducts.length > 0 &&
    filteredProducts.every(p => selectedIds.includes(p.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 pb-32 md:pb-8">
        <div className="flex justify-between items-center mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">产品列表</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.href = '/tags'}
            className="text-sm"
          >
            标签管理
          </Button>
        </div>

        {/* 搜索栏 */}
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
                <label htmlFor="select-all" className="text-sm font-medium">
                  全选
                </label>
              </div>

              <Button
                variant="outline"
                onClick={() => window.location.href = '/import'}
              >
                导入数据
              </Button>

              <Button
                onClick={handleExportToExcel}
                disabled={selectedIds.length === 0}
              >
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

        {/* 标签行 */}
        {tags.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">标签筛选：</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {/* 全部标签 */}
              <Badge
                variant="outline"
                className={`cursor-pointer transition-all ${
                  selectedTagId === null
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => handleTagClick(null)}
              >
                全部
              </Badge>

              {/* 标签列表 */}
              {tags.map((tag) => (
                <Badge
                  key={tag.id}
                  className={`cursor-pointer transition-all ${
                    selectedTagId === tag.id
                      ? `${getTagColorClass(tag.color)} ring-2 ring-offset-1`
                      : `${getTagColorClass(tag.color)}`
                  }`}
                  onClick={() => handleTagClick(tag.id)}
                >
                  {tag.name}
                  {selectedTagId === tag.id && (
                    <X className="h-3 w-3 ml-1" />
                  )}
                </Badge>
              ))}

              {/* 清除筛选 */}
              {selectedTagId && (
                <Badge
                  variant="outline"
                  className="cursor-pointer hover:bg-gray-200"
                  onClick={() => handleTagClick(null)}
                >
                  <X className="h-3 w-3 mr-1" />
                  清除
                </Badge>
              )}
            </div>

            {selectedTagId && (
              <p className="text-sm text-gray-600 mt-3">
                已筛选标签：<span className="font-medium">
                  {tags.find(t => t.id === selectedTagId)?.name}
                </span>
                {filteredProducts.length > 0 && (
                  <span className="ml-2">（共 {filteredProducts.length} 个产品）</span>
                )}
              </p>
            )}
          </div>
        )}

        {/* 产品列表 */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">加载中...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {searchQuery || selectedTagId ? '没有找到匹配的产品' : '暂无产品数据'}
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                >
                  清除
                </Button>
                <Button
                  size="sm"
                  onClick={handleExportToExcel}
                  className="min-h-[44px] min-w-[100px]"
                >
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
