'use client';

import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Upload, Download, FileSpreadsheet, AlertCircle } from 'lucide-react';

export default function ImportPage() {
  const [jsonInput, setJsonInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [overwrite, setOverwrite] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingImport, setPendingImport] = useState<any[]>([]);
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
    }
  ];

  const handleImport = async () => {
    try {
      setLoading(true);
      setMessage('');

      if (!jsonInput.trim()) {
        setMessage('✗ 请输入JSON数据');
        return;
      }

      let products;
      try {
        products = JSON.parse(jsonInput);
      } catch (parseError) {
        const errorMsg = parseError instanceof Error ? parseError.message : '未知错误';
        setMessage(`✗ JSON格式错误：${errorMsg}`);
        return;
      }

      if (!Array.isArray(products)) {
        setMessage('✗ 数据必须是数组格式');
        return;
      }

      if (products.length === 0) {
        setMessage('✗ 数据为空');
        return;
      }

      // 显示确认对话框
      setPendingImport(products);
      setShowConfirmDialog(true);
    } catch (error) {
      setMessage(`✗ 导入失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const confirmImport = async () => {
    try {
      setLoading(true);
      setShowConfirmDialog(false);

      const requestBody = { data: pendingImport, overwrite };
      const response = await fetch('/api/products/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(`✓ ${result.message}`);
        setJsonInput('');
        setPreviewData([]);
        setUploadedFileName('');
        setOverwrite(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setMessage(`✗ ${result.error || '导入失败'}`);
      }
    } catch (error) {
      setMessage(`✗ 导入失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
      setPendingImport([]);
    }
  };

  const handleExcelImport = async () => {
    if (previewData.length === 0) {
      setMessage('✗ 请先上传Excel文件');
      return;
    }

    // 验证并转换数据
    const validProducts = previewData.map((row, i) => {
      const rowNumber = i + 2;
      const model = String(row['型号'] || '').trim();
      const size = row['尺寸'] ? String(row['尺寸']).trim() : '';
      const price = String(row['单价'] || '0').trim();
      const material = row['材质'] ? String(row['材质']).trim() : '';
      const quantity = Number(row['数量']) || 0;
      const remark = row['备注'] ? String(row['备注']).trim() : '';
      const image_url = row['图片链接'] ? String(row['图片链接']).trim() : '';

      return {
        model,
        size: size === '-' ? '' : size,
        price,
        material: material === '-' ? '' : material,
        quantity,
        remark: remark === '-' ? '' : remark,
        image_url: image_url === '-' ? '' : image_url
      };
    }).filter(p => p.model && p.model !== '');

    if (validProducts.length === 0) {
      setMessage('✗ 没有有效的产品数据');
      return;
    }

    setPendingImport(validProducts);
    setShowConfirmDialog(true);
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

        setPreviewData(jsonData);
        setMessage(`✓ 成功读取 ${jsonData.length} 条数据`);
      } catch (error) {
        setMessage('✗ 读取Excel文件失败');
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplate = () => {
    const templateData = [{
      "型号": "PRD-001",
      "尺寸": "100x200cm",
      "单价": "299.00",
      "材质": "实木",
      "数量": 50,
      "备注": "热销产品",
      "图片链接": "https://example.com/image.jpg"
    }];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '产品数据');
    XLSX.writeFile(wb, '产品导入模板.xlsx');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">导入产品数据</h1>
          <Button variant="outline" onClick={() => window.location.href = '/'}>
            返回列表
          </Button>
        </div>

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
                  <p className="text-sm text-blue-800 font-medium mb-2">
                    导入步骤：
                  </p>
                  <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                    <li>下载Excel模板</li>
                    <li>按照模板格式填写产品数据</li>
                    <li>上传填写好的Excel文件</li>
                    <li>选择是否覆盖重复型号</li>
                    <li>点击"导入数据"按钮</li>
                    <li>确认导入信息</li>
                  </ol>
                </div>

                <div>
                  <Button onClick={downloadTemplate} variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    下载 Excel 模板
                  </Button>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">上传 Excel 文件</label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".xlsx,.xls"
                    onChange={handleFileUpload}
                    className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700"
                  />
                  {uploadedFileName && (
                    <p className="text-sm text-green-600 mt-2">✓ 已选择: {uploadedFileName}</p>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="overwrite"
                    checked={overwrite}
                    onCheckedChange={(checked) => setOverwrite(checked as boolean)}
                  />
                  <label htmlFor="overwrite" className="text-sm font-medium">
                    覆盖重复型号的产品
                  </label>
                </div>
                <p className="text-xs text-gray-500 -mt-4 ml-6">
                  开启后，相同型号的产品将被完全替换
                </p>

                {previewData.length > 0 && (
                  <div className="bg-gray-100 p-4 rounded-lg max-h-60 overflow-y-auto">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      数据预览（前5条）：
                    </p>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-1 px-2">型号</th>
                          <th className="text-left py-1 px-2">尺寸</th>
                          <th className="text-left py-1 px-2">单价</th>
                          <th className="text-left py-1 px-2">数量</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.slice(0, 5).map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-1 px-2">{row['型号']}</td>
                            <td className="py-1 px-2">{row['尺寸']}</td>
                            <td className="py-1 px-2">{row['单价']}</td>
                            <td className="py-1 px-2">{row['数量']}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {message && (
                  <div className={`p-3 rounded-lg whitespace-pre-line ${message.startsWith('✓') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="json" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>JSON 数据导入</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>提示：</strong>如果导入相同型号的产品，会根据"覆盖重复型号"选项决定是否替换。
                  </p>
                </div>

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

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="overwrite-json"
                    checked={overwrite}
                    onCheckedChange={(checked) => setOverwrite(checked as boolean)}
                  />
                  <label htmlFor="overwrite-json" className="text-sm font-medium">
                    覆盖重复型号的产品
                  </label>
                </div>

                {message && (
                  <div className={`p-3 rounded-lg whitespace-pre-line ${message.startsWith('✓') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                  </div>
                )}

                <Button
                  onClick={handleImport}
                  disabled={loading || !jsonInput.trim()}
                  className="w-full"
                >
                  {loading ? '导入中...' : '导入数据'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 确认对话框 */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
                确认导入
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <p className="text-sm text-yellow-800 font-medium mb-2">
                  即将导入 {pendingImport.length} 个产品
                </p>
                <p className="text-sm text-yellow-700">
                  {overwrite
                    ? '相同型号的产品将被完全替换。此操作不可撤销！'
                    : '相同型号的产品将被跳过，不会重复导入。'
                  }
                </p>
              </div>

              <div className="bg-gray-100 p-4 rounded-lg max-h-60 overflow-y-auto">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  产品列表：
                </p>
                {pendingImport.slice(0, 10).map((product, index) => (
                  <div key={index} className="text-sm py-1 border-b border-gray-200 last:border-0">
                    {index + 1}. {product.model} - ¥{product.price}
                  </div>
                ))}
                {pendingImport.length > 10 && (
                  <p className="text-sm text-gray-500 pt-2">
                    ...还有 {pendingImport.length - 10} 个产品
                  </p>
                )}
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                  取消
                </Button>
                <Button onClick={confirmImport} disabled={loading}>
                  {loading ? '导入中...' : '确认导入'}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
