'use client';

import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Download, FileSpreadsheet } from 'lucide-react';

export default function ImportPage() {
  const [jsonInput, setJsonInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [previewData, setPreviewData] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exampleData = [
    {
      "型号": "PRD-001",
      "尺寸": "100x200cm",
      "单价": "299.00",
      "材质": "实木",
      "数量": 50,
      "备注": "热销产品",
      "图片链接": "https://via.placeholder.com/400x400"
    },
    {
      "型号": "PRD-002",
      "尺寸": "80x120cm",
      "单价": "199.00",
      "材质": "金属",
      "数量": 30,
      "备注": "",
      "图片链接": "https://via.placeholder.com/400x400"
    }
  ];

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
        setPreviewData([]);
        setUploadedFileName('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setMessage(`✗ ${result.error}`);
      }
    } catch (error) {
      setMessage('✗ JSON格式错误，请检查数据格式');
    } finally {
      setLoading(false);
    }
  };

  const handleExcelImport = async () => {
    try {
      setLoading(true);
      setMessage('');

      if (previewData.length === 0) {
        setMessage('✗ 请先上传Excel文件');
        return;
      }

      const products = previewData.map(row => ({
        model: String(row['型号'] || ''),
        size: String(row['尺寸'] || ''),
        price: String(row['单价'] || '0'),
        material: String(row['材质'] || ''),
        quantity: Number(row['数量']) || 0,
        remark: String(row['备注'] || ''),
        image_url: String(row['图片链接'] || '')
      }));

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
        setPreviewData([]);
        setUploadedFileName('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setMessage(`✗ ${result.error}`);
      }
    } catch (error) {
      setMessage('✗ 导入失败，请检查数据格式');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setMessage('');
    setPreviewData([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          setMessage('✗ Excel文件为空');
          return;
        }

        // 检查必要的列
        const firstRow = jsonData[0] as any;
        if (!firstRow['型号']) {
          setMessage('✗ Excel文件缺少"型号"列，请下载模板查看格式');
          return;
        }

        setPreviewData(jsonData);
        setMessage(`✓ 成功读取 ${jsonData.length} 条数据`);
      } catch (error) {
        setMessage('✗ 读取Excel文件失败，请确保文件格式正确');
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        "型号": "PRD-001",
        "尺寸": "100x200cm",
        "单价": "299.00",
        "材质": "实木",
        "数量": 50,
        "备注": "热销产品",
        "图片链接": "https://example.com/image.jpg"
      },
      {
        "型号": "PRD-002",
        "尺寸": "80x120cm",
        "单价": "199.00",
        "材质": "金属",
        "数量": 30,
        "备注": "",
        "图片链接": "https://example.com/image2.jpg"
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品数据');
    XLSX.writeFile(wb, '产品导入模板.xlsx');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-900">
          导入产品数据
        </h1>

        <Tabs defaultValue="excel" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="excel">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Excel 导入
            </TabsTrigger>
            <TabsTrigger value="json">
              JSON 导入
            </TabsTrigger>
          </TabsList>

          <TabsContent value="excel" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Excel 表格导入</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <p className="text-sm text-blue-800 mb-2">
                    <strong>步骤说明：</strong>
                  </p>
                  <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                    <li>下载Excel模板</li>
                    <li>按照模板格式填写产品数据</li>
                    <li>上传填写好的Excel文件</li>
                    <li>点击"导入数据"按钮</li>
                  </ol>
                </div>

                <div>
                  <Button
                    onClick={downloadTemplate}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    下载 Excel 模板
                  </Button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    上传 Excel 文件
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".xlsx,.xls"
                      onChange={handleFileUpload}
                      className="flex-1 text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {uploadedFileName && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ 已选择: {uploadedFileName}
                    </p>
                  )}
                </div>

                {previewData.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">
                      数据预览（前5条）：
                    </p>
                    <div className="bg-gray-100 p-4 rounded-lg max-h-60 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-1 px-2">型号</th>
                            <th className="text-left py-1 px-2">尺寸</th>
                            <th className="text-left py-1 px-2">单价</th>
                            <th className="text-left py-1 px-2">材质</th>
                            <th className="text-left py-1 px-2">数量</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.slice(0, 5).map((row, index) => (
                            <tr key={index} className="border-b">
                              <td className="py-1 px-2">{row['型号']}</td>
                              <td className="py-1 px-2">{row['尺寸']}</td>
                              <td className="py-1 px-2">{row['单价']}</td>
                              <td className="py-1 px-2">{row['材质']}</td>
                              <td className="py-1 px-2">{row['数量']}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {previewData.length > 5 && (
                        <p className="text-xs text-gray-500 mt-2 text-center">
                          ... 还有 {previewData.length - 5} 条数据
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {message && (
                  <div className={`p-3 rounded-lg ${message.startsWith('✓') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                  </div>
                )}

                <Button
                  onClick={handleExcelImport}
                  disabled={loading || previewData.length === 0}
                  className="w-full"
                >
                  {loading ? '导入中...' : '导入数据'}
                </Button>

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
          </TabsContent>

          <TabsContent value="json" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>JSON 数据格式</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">示例数据格式：</p>
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify(exampleData.map(item => ({
                      model: item.型号,
                      size: item.尺寸,
                      price: item.单价,
                      material: item.材质,
                      quantity: item.数量,
                      remark: item.备注,
                      image_url: item.图片链接
                    })), null, 2)}
                  </pre>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    粘贴产品数据（JSON格式）
                  </label>
                  <Textarea
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder={JSON.stringify(exampleData.map(item => ({
                      model: item.型号,
                      size: item.尺寸,
                      price: item.单价,
                      material: item.材质,
                      quantity: item.数量,
                      remark: item.备注,
                      image_url: item.图片链接
                    })), null, 2)}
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
                    onClick={() => setJsonInput(JSON.stringify(exampleData.map(item => ({
                      model: item.型号,
                      size: item.尺寸,
                      price: item.单价,
                      material: item.材质,
                      quantity: item.数量,
                      remark: item.备注,
                      image_url: item.图片链接
                    })), null, 2))}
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
