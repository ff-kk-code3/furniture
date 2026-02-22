const XLSX = require('xlsx');

// 创建测试Excel数据
const testData = [
  {
    "型号": "TEST-001",
    "尺寸": "120x180cm",
    "单价": "399.00",
    "材质": "橡木",
    "数量": 25,
    "备注": "测试产品1",
    "图片链接": "https://via.placeholder.com/400x400/FF0000"
  },
  {
    "型号": "TEST-002",
    "尺寸": "90x150cm",
    "单价": "259.00",
    "材质": "松木",
    "数量": 40,
    "备注": "测试产品2",
    "图片链接": "https://via.placeholder.com/400x400/00FF00"
  },
  {
    "型号": "TEST-003",
    "尺寸": "200x200cm",
    "单价": "899.00",
    "材质": "胡桃木",
    "数量": 10,
    "备注": "高端测试产品",
    "图片链接": "https://via.placeholder.com/400x400/0000FF"
  }
];

// 创建工作簿
const ws = XLSX.utils.json_to_sheet(testData);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, '产品数据');

// 保存文件
XLSX.writeFile(wb, '/tmp/test_products.xlsx');
console.log('测试Excel文件已创建: /tmp/test_products.xlsx');
