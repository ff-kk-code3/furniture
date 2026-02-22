'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ImportPage() {
  const [jsonInput, setJsonInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleImport = async () => {
    try {
      setLoading(true);
      setMessage('');

      const products = JSON.parse(jsonInput);

      const response = await fetch('/api/products/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(products),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`✓ ${result.message}`);
        setJsonInput('');
      } else {
        setMessage(`✗ ${result.error}`);
      }
    } catch (error) {
      setMessage('✓ JSON格式错误，请检查数据格式');
    } finally {
      setLoading(false);
    }
  };

  const exampleData = [
    {
      "model": "PRD-001",
      "size": "100x200cm",
      "price": "299.00",
      "material": "实木",
      "quantity": 50,
      "remark": "热销产品",
      "image_url": "https://via.placeholder.com/400x400"
    },
    {
      "model": "PRD-002",
      "size": "80x120cm",
      "price": "199.00",
      "material": "金属",
      "quantity": 30,
      "remark": "",
      "image_url": "https://via.placeholder.com/400x400"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900">
          导入产品数据
        </h1>

        <Card>
          <CardHeader>
            <CardTitle>JSON 数据格式</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">示例数据格式：</p>
              <pre className="text-xs overflow-x-auto">
                {JSON.stringify(exampleData, null, 2)}
              </pre>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                粘贴产品数据（JSON格式）
              </label>
              <Textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder={JSON.stringify(exampleData, null, 2)}
                rows={15}
                className="font-mono text-sm"
              />
            </div>

            {message && (
              <div className={`p-3 rounded-lg ${message.startsWith('✓') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {message}
              </div>
            )}

            <div className="flex gap-4">
              <Button
                onClick={handleImport}
                disabled={loading || !jsonInput.trim()}
                className="flex-1"
              >
                {loading ? '导入中...' : '导入数据'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setJsonInput(JSON.stringify(exampleData, null, 2))}
              >
                加载示例数据
              </Button>
            </div>

            <div className="flex justify-center">
              <Button
                variant="link"
                onClick={() => window.location.href = '/'}
              >
                返回产品列表
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
