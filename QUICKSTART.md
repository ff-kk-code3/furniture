# 快速开始指南

## 如何将您的 Excel 数据导入系统

### 方法一：Excel 表格导入（推荐）⭐

这是最简单直接的方式，无需转换数据格式：

1. 访问应用中的 `/import` 页面
2. 切换到"Excel 导入"标签
3. 点击"下载 Excel 模板"按钮
4. 使用 Excel 打开模板文件
5. 按照模板格式填写您的产品数据
6. 保存 Excel 文件
7. 在导入页面点击"选择文件"，上传您的 Excel 文件
8. 查看数据预览，确认无误后点击"导入数据"

**Excel 列名要求**：
- 型号（必填）
- 尺寸
- 单价（必填）
- 材质
- 数量（必填）
- 备注
- 图片链接

详细说明请查看 [EXCEL_IMPORT_GUIDE.md](./EXCEL_IMPORT_GUIDE.md)

### 方法二：JSON 格式导入

如果您更习惯使用 JSON 格式：

1. 准备您的 JSON 数据，确保包含以下字段：
   - model（型号，必填）
   - size（尺寸）
   - price（单价，必填）
   - material（材质）
   - quantity（数量，必填）
   - remark（备注）
   - image_url（图片链接）

2. 访问应用中的 `/import` 页面
3. 切换到"JSON 导入"标签
4. 将 JSON 数据粘贴到文本框中
5. 点击"导入数据"按钮

如果您有 Excel 数据需要转换为 JSON，可以使用以下方法：

**使用在线工具**：
- https://beautifytools.com/excel-to-json-converter.php
- https://convertio.co/zh/xls-json/

**使用 Python 脚本**：
```python
import pandas as pd

# 读取 Excel
df = pd.read_excel('products.xlsx')

# 转换为 JSON
data = df.to_dict('records')

# 格式化字段名
formatted_data = []
for row in data:
    formatted_data.append({
        'model': str(row['型号']),
        'size': str(row.get('尺寸', '')),
        'price': str(row['单价']),
        'material': str(row.get('材质', '')),
        'quantity': int(row['数量']),
        'remark': str(row.get('备注', '')),
        'image_url': str(row.get('图片链接', ''))
    })

# 输出 JSON
import json
print(json.dumps(formatted_data, ensure_ascii=False, indent=2))
```

### 方法三：使用 API 接口

如果您熟悉编程，可以直接调用 API 接口：

```bash
curl -X POST -H "Content-Type: application/json" -d '[
  {
    "model": "PRD-001",
    "size": "100x200cm",
    "price": "299.00",
    "material": "实木",
    "quantity": 50,
    "remark": "热销产品",
    "image_url": "https://your-cdn.com/image.jpg"
  }
]' http://localhost:5000/api/products/import
```

### 示例数据格式

```json
[
  {
    "model": "PRD-001",
    "size": "100x200cm",
    "price": "299.00",
    "material": "实木",
    "quantity": 50,
    "remark": "热销产品",
    "image_url": "https://example.com/image.jpg"
  },
  {
    "model": "PRD-002",
    "size": "80x120cm",
    "price": "199.00",
    "material": "金属",
    "quantity": 30,
    "remark": "",
    "image_url": "https://example.com/image2.jpg"
  }
]
```

## 使用系统功能

### 1. 搜索产品
- 在顶部搜索框输入产品型号（支持模糊搜索）
- 例如：输入 "PRD" 可以找到所有 PRD 开头的产品

### 2. 选择产品
- 点击产品卡片上的复选框选择单个产品
- 点击"全选"按钮选择所有显示的产品

### 3. 导出报价清单
- 选择需要导出的产品
- 点击"导出Excel"按钮
- 系统会自动下载 Excel 文件

## 数据要求

- **型号**：必填，用于唯一标识产品
- **单价**：必填，字符串格式（如 "299.00"）
- **数量**：必填，数字格式（如 50）
- **尺寸、材质、备注**：选填，可以为空字符串
- **图片链接**：选填，建议使用对象存储或 CDN 链接

## 注意事项

1. **图片存储**：建议将图片上传到对象存储服务，获取公开访问的 URL 后再导入
2. **数据格式**：确保单价是字符串格式，数量是数字格式
3. **批量导入**：支持一次性导入大量数据（上万个产品）
4. **微信使用**：应用可以在微信中直接访问和操作

## 常见问题

### Q: 如何批量转换 Excel 数据为 JSON？
A: 可以使用以下在线工具：
   - https://beautifytools.com/excel-to-json-converter.php
   - https://convertio.co/zh/xls-json/
   - 或使用 Python 的 pandas 库

### Q: 图片链接应该怎么获取？
A: 建议使用对象存储服务（如阿里云 OSS、腾讯云 COS），上传图片后获取公开访问的 URL

### Q: 导出的 Excel 格式可以自定义吗？
A: 目前导出格式是固定的，包含：型号、尺寸、单价、材质、数量、备注、图片链接

### Q: 可以删除已导入的产品吗？
A: 当前版本仅支持导入和查询，不支持删除功能

## 技术支持

如有问题，请查看 README.md 文件或联系开发团队。
