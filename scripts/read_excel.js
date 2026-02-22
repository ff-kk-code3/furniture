const XLSX = require('xlsx');
const fs = require('fs');

// 读取Excel文件
const workbook = XLSX.readFile('/tmp/test_products.xlsx');
const firstSheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[firstSheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet);

console.log('Excel数据:');
console.log(JSON.stringify(jsonData, null, 2));

// 转换为API需要的格式
const products = jsonData.map(row => ({
  model: String(row['型号'] || ''),
  size: String(row['尺寸'] || ''),
  price: String(row['单价'] || '0'),
  material: String(row['材质'] || ''),
  quantity: Number(row['数量']) || 0,
  remark: String(row['备注'] || ''),
  image_url: String(row['图片链接'] || '')
}));

console.log('\n转换后的产品数据:');
console.log(JSON.stringify(products, null, 2));

// 保存JSON文件
fs.writeFileSync('/tmp/test_products.json', JSON.stringify(products, null, 2));
console.log('\nJSON文件已保存: /tmp/test_products.json');
