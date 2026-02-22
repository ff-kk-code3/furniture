const XLSX = require('xlsx');
const fs = require('fs');

// 读取Excel文件
const workbook = XLSX.readFile('/tmp/fixed_test.xlsx');
const firstSheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[firstSheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet);

console.log('读取到的Excel数据:');
console.log(JSON.stringify(jsonData, null, 2));

// 转换为API需要的格式
const products = [];
for (let i = 0; i < jsonData.length; i++) {
  const row = jsonData[i];
  
  const model = String(row['型号']).trim();
  const size = row['尺寸'] ? String(row['尺寸']).trim() : '';
  const price = String(row['单价']).trim();
  const material = row['材质'] ? String(row['材质']).trim() : '';
  const quantity = Number(row['数量']) || 0;
  const remark = row['备注'] ? String(row['备注']).trim() : '';
  const image_url = row['图片链接'] ? String(row['图片链接']).trim() : '';

  const cleanSize = size === '-' ? '' : size;
  const cleanMaterial = material === '-' ? '' : material;
  const cleanRemark = remark === '-' ? '' : remark;
  const cleanImageUrl = image_url === '-' ? '' : image_url;

  products.push({
    model: model,  // 修复：使用 model 而不是 cleanSize
    size: cleanSize,
    price: price,
    material: cleanMaterial,
    quantity: quantity,
    remark: cleanRemark,
    image_url: cleanImageUrl
  });
}

console.log('\n转换后的产品数据:');
console.log(JSON.stringify(products, null, 2));

// 保存JSON文件
fs.writeFileSync('/tmp/fixed_test.json', JSON.stringify(products, null, 2));
console.log('\nJSON文件已保存: /tmp/fixed_test.json');
