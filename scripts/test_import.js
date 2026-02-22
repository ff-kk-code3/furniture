const XLSX = require('xlsx');

// 读取导出的Excel文件
console.log('1. 读取Excel文件...');
const workbook = XLSX.readFile('/tmp/exported_products.xlsx');
const firstSheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[firstSheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet);

console.log('读取到的原始数据:');
console.log(JSON.stringify(jsonData, null, 2));

// 模拟前端的数据清理和验证逻辑
console.log('\n2. 数据清理和验证...');
const errors = [];
const validProducts = [];

for (let i = 0; i < jsonData.length; i++) {
  const row = jsonData[i];
  const rowNumber = i + 2;
  
  console.log(`\n处理第 ${rowNumber} 行:`, row);
  
  // 检查必填字段
  if (!row['型号'] || String(row['型号']).trim() === '' || String(row['型号']) === '-') {
    errors.push(`第 ${rowNumber} 行：型号不能为空`);
    continue;
  }

  if (!row['单价'] && row['单价'] !== 0) {
    errors.push(`第 ${rowNumber} 行：单价不能为空`);
    continue;
  }

  if (!row['数量'] && row['数量'] !== 0) {
    errors.push(`第 ${rowNumber} 行：数量不能为空`);
    continue;
  }

  // 清理数据
  const model = String(row['型号']).trim();
  const size = row['尺寸'] ? String(row['尺寸']).trim() : '';
  const price = String(row['单价']).trim();
  const material = row['材质'] ? String(row['材质']).trim() : '';
  const quantity = Number(row['数量']) || 0;
  const remark = row['备注'] ? String(row['备注']).trim() : '';
  const image_url = row['图片链接'] ? String(row['图片链接']).trim() : '';

  console.log(`  清理后数据:`);
  console.log(`    model: "${model}"`);
  console.log(`    size: "${size}"`);
  console.log(`    price: "${price}"`);
  console.log(`    material: "${material}"`);
  console.log(`    quantity: ${quantity}`);
  console.log(`    remark: "${remark}"`);
  console.log(`    image_url: "${image_url}"`);

  // 验证单价格式
  if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
    errors.push(`第 ${rowNumber} 行：单价格式错误（${price}）`);
    continue;
  }

  // 验证数量格式
  if (isNaN(quantity) || quantity < 0) {
    errors.push(`第 ${rowNumber} 行：数量格式错误（${row['数量']}）`);
    continue;
  }

  // 清理占位符
  const cleanSize = size === '-' ? '' : size;
  const cleanMaterial = material === '-' ? '' : material;
  const cleanRemark = remark === '-' ? '' : remark;
  const cleanImageUrl = image_url === '-' ? '' : image_url;

  validProducts.push({
    model: model,
    size: cleanSize,
    price: price,
    material: cleanMaterial,
    quantity: quantity,
    remark: cleanRemark,
    image_url: cleanImageUrl
  });

  console.log(`  ✓ 数据有效`);
}

console.log('\n3. 验证结果:');
console.log(`  有效数据: ${validProducts.length} 条`);
console.log(`  错误数: ${errors.length} 个`);

if (errors.length > 0) {
  console.log('\n错误列表:');
  errors.forEach(err => console.log(`  - ${err}`));
} else {
  console.log('\n✓ 所有数据验证通过');
}

console.log('\n4. 最终产品数据:');
console.log(JSON.stringify(validProducts, null, 2));

// 保存JSON文件用于API测试
const fs = require('fs');
fs.writeFileSync('/tmp/cleaned_products.json', JSON.stringify(validProducts, null, 2));
console.log('\n清理后的数据已保存: /tmp/cleaned_products.json');
