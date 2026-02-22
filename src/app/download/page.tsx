'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, FileText, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function DownloadPage() {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/CODE_DOCUMENTATION.md';
    link.download = 'CODE_DOCUMENTATION.md';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回首页
            </Button>
          </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">文档下载</h1>
          <p className="text-gray-600">下载产品管理系统完整代码文档</p>
        </div>

        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-semibold text-gray-900 mb-1">
                  CODE_DOCUMENTATION.md
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  产品管理系统完整代码文档
                </p>
                <div className="text-xs text-gray-500">
                  包含项目结构、API代码、页面组件、配置文件等
                </div>
              </div>

              <div className="flex-shrink-0">
                <Button onClick={handleDownload} size="lg" className="min-h-[44px] min-w-[120px]">
                  <Download className="h-4 w-4 mr-2" />
                  下载文档
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">文档内容</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>项目结构说明</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>数据库Schema定义</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>所有API路由代码（6个接口）</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>所有页面组件代码</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>自定义Hooks</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>配置文件和样式文件</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>微信小程序代码</span>
            </li>
          </ul>
        </div>

        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>提示：</strong>如果下载按钮无法使用，可以直接访问
            <a href="/CODE_DOCUMENTATION.md" className="ml-1 underline hover:text-blue-900">
              /CODE_DOCUMENTATION.md
            </a>
            并在浏览器中右键选择"另存为"
          </p>
        </div>
      </div>
    </div>
  );
}
