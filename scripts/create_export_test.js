const XLSX = require('xlsx');

// 模拟从系统导出的数据（包含 '-' 占位符和数字类型的单价）
const exportData = [
  {
    "型号": "PRD-001",
    "尺寸": "100x200cm",
    "单价": 299,        // 注意：这里可能是数字类型
    "材质": "实木",
    "数量": 50,
    "备注": "热销产品",
    "图片链接": "https://via.placeholder.com/400x400"
  },
  {
    "型号": "PRD-002",
    "尺寸": "-",         // 空值使用 '-' 占位
    "单价": 199,
    "材质": "-",         // 空值使用 '-' 占位
    "数量": 30,
    "备注": "-",         // 空值使用 '-' 占位
    "图片链接": "https://via.placeholder.com/400x400"
  },
  {
    "型号": "NEW-001",
    "尺寸": "  150x200cm  ",  // 包含前后空格
    "单价": "  399.00  ",     // 包含前后空格
    "材质": "",
    "数量": 25,
    "备注": "新导入的产品",
    "图片链接": ""
  }
];

// 创建Excel文件
const ws = XLSX.utils.json_to_sheet(exportData);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, '产品报价清单');
XLSX.writeFile(wb, '/tmp/exported_products.xlsx');

console.log('导出的Excel文件已创建: /tmp/exported_products.xlsx');
console.log('包含各种边界情况：');
console.log('- 数字类型的单价');
console.log('- 空值使用 "-" 占位');
console.log('- 包含前后空格的数据');
console.log('- 空字符串');
