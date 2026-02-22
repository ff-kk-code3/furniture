const XLSX = require('xlsx');

// 创建测试Excel数据
const testData = [
  {
    "型号": "FIXED-001",
    "尺寸": "100x200cm",
    "单价": "299.00",
    "材质": "实木",
    "数量": 50,
    "备注": "修复后测试",
    "图片链接": "https://via.placeholder.com/400x400"
  },
  {
    "型号": "FIXED-002",
    "尺寸": "-",
    "单价": "199.00",
    "材质": "-",
    "数量": 30,
    "备注": "-",
    "图片链接": "https://via.placeholder.com/400x400"
  }
];

// 创建Excel文件
const ws = XLSX.utils.json_to_sheet(testData);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, '产品数据');
XLSX.writeFile(wb, '/tmp/fixed_test.xlsx');

console.log('测试Excel文件已创建: /tmp/fixed_test.xlsx');
