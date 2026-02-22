# 产品管理系统

这是一个基于 Next.js 和 Supabase 的产品管理 Web 应用，可以在微信中直接使用。

## 功能特性

- ✅ **Excel 导入**：支持上传 Excel 表格批量导入产品数据
- ✅ **JSON 导入**：支持 JSON 格式的数据导入
- ✅ **模糊搜索**：输入产品型号，快速查找对应产品
- ✅ **产品展示**：网格视图展示所有产品图片和详细信息
- ✅ **多选功能**：支持勾选多个产品
- ✅ **导出Excel**：一键导出选中产品的报价清单

## 技术栈

- **前端框架**：Next.js 16 (App Router)
- **UI 组件**：shadcn/ui
- **样式**：Tailwind CSS 4
- **数据库**：Supabase (PostgreSQL)
- **Excel 导出**：xlsx 库

## 数据结构

产品表（products）包含以下字段：

- `id`：主键
- `model`：型号（必填）
- `size`：尺寸
- `price`：单价（必填）
- `material`：材质
- `quantity`：数量（必填）
- `remark`：备注
- `image_url`：图片链接
- `created_at`：创建时间
- `updated_at`：更新时间

## 使用说明

### 1. 导入产品数据

访问 `/import` 页面，支持两种导入方式：

#### 方式一：Excel 表格导入（推荐）

1. 点击"下载 Excel 模板"按钮
2. 按照模板格式填写产品数据
3. 上传填写好的 Excel 文件
4. 查看数据预览，确认无误后点击"导入数据"

Excel 必需列名：型号、单价、数量
Excel 可选列名：尺寸、材质、备注、图片链接

**导出的Excel文件可以直接修改后重新导入**，系统会自动：
- 去除前后空格
- 清理占位符 "-" 和空值
- 验证数据格式
- 显示具体的错误提示

详细说明请查看 [IMPORT_OPTIMIZATION.md](./IMPORT_OPTIMIZATION.md)

#### 方式二：JSON 格式导入

粘贴 JSON 格式的产品数据：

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
  }
]
```

详细使用说明请查看 [EXCEL_IMPORT_GUIDE.md](./EXCEL_IMPORT_GUIDE.md)

### 2. 浏览产品

- 在首页可以看到所有产品的网格视图
- 每个产品卡片显示：图片、型号、尺寸、单价、材质、数量、备注

### 3. 搜索产品

- 在搜索框中输入产品型号（支持模糊搜索）
- 系统会自动过滤显示匹配的产品

### 4. 多选产品

- 点击产品卡片上的复选框选择产品
- 或点击"全选"按钮选择所有显示的产品
- 顶部会显示已选择的产品数量

### 5. 导出报价清单

- 选择需要导出的产品后，点击"导出Excel"按钮
- 系统会自动生成并下载 Excel 文件，包含以下信息：
  - 型号
  - 尺寸
  - 单价
  - 材质
  - 数量
  - 备注
  - 图片链接

## 微信使用

1. 部署应用后，在微信中访问应用的 URL
2. 可以直接在微信中浏览产品、搜索、多选和导出

## 注意事项

- 图片建议使用对象存储或 CDN 链接
- 支持大量产品数据（上万个）
- 导出功能需要在浏览器中完成（微信会调用系统浏览器）

## API 接口

### 获取产品列表
```
GET /api/products?q={搜索关键词}
```

### 导入产品数据
```
POST /api/products/import
Content-Type: application/json

[
  {
    "model": "PRD-001",
    "size": "100x200cm",
    "price": "299.00",
    "material": "实木",
    "quantity": 50,
    "remark": "热销产品",
    "image_url": "https://example.com/image.jpg"
  }
]
```

## 开发和部署

### 开发环境
```bash
coze dev
```

### 生产构建
```bash
coze build
coze start
```

应用默认运行在 5000 端口。
