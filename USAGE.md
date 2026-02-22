# 使用说明

## 应用访问

您的产品管理系统已经部署完成，可以在以下地址访问：

- **本地开发**：http://localhost:5000
- **产品列表页面**：/
- **数据导入页面**：/import

## 核心功能

### 1️⃣ 产品浏览
以网格形式展示所有产品，每个产品卡片包含：
- 产品图片
- 型号
- 尺寸
- 单价（红色高亮显示）
- 材质
- 数量
- 备注

### 2️⃣ 模糊搜索
在顶部搜索框输入产品型号即可快速查找：
- 支持部分匹配
- 实时过滤
- 大小写不敏感

示例：
- 输入 "PRD" → 找到所有 PRD 开头的产品
- 输入 "001" → 找到所有包含 001 的产品

### 3️⃣ 多选产品
两种选择方式：
1. **单选**：点击产品卡片上的复选框
2. **全选**：点击顶部的"全选"复选框

已选择的产品数量会实时显示在顶部。

### 4️⃣ 导出Excel
选择产品后，点击"导出Excel"按钮，系统会自动生成包含以下信息的报价清单：
- 型号
- 尺寸
- 单价
- 材质
- 数量
- 备注
- 图片链接

## 数据导入

### 第一次使用
1. 访问 `/import` 页面
2. 准备您的产品数据（JSON格式）
3. 粘贴数据到文本框
4. 点击"导入数据"
5. 等待导入成功提示

### 数据格式要求
```json
[
  {
    "model": "产品型号（必填）",
    "size": "尺寸（选填）",
    "price": "单价（必填，字符串格式）",
    "material": "材质（选填）",
    "quantity": 数量（必填，数字格式）,
    "remark": "备注（选填）",
    "image_url": "图片链接（选填）"
  }
]
```

### Excel 转 JSON 工具推荐
1. 在线工具：
   - https://beautifytools.com/excel-to-json-converter.php
   - https://convertio.co/zh/xls-json/

2. Python 脚本：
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

## 微信中使用

### 方式一：直接访问 URL
将应用部署到公网后，在微信中直接访问应用 URL 即可。

### 方式二：嵌入公众号
将应用 URL 配置为公众号的自定义菜单。

### 注意事项
- 导出 Excel 功能会调用系统浏览器或微信内置浏览器
- 图片链接必须是公网可访问的
- 建议使用 HTTPS 协议

## 性能优化建议

### 1. 图片优化
- 使用 WebP 格式
- 控制图片大小（建议不超过 500KB）
- 使用 CDN 加速

### 2. 数据分页
对于超大数据量（超过 1000 条），建议：
- 使用分页加载
- 实现虚拟滚动

### 3. 缓存策略
- 使用浏览器缓存
- 合理设置 Supabase 缓存

## 常见问题

### Q: 为什么图片显示不出来？
A: 请检查：
1. 图片链接是否正确
2. 图片是否可以公网访问
3. 是否需要配置 CORS

### Q: 搜索功能不工作？
A: 请确保：
1. 输入的是型号字段
2. 数据库中有对应的数据
3. 网络连接正常

### Q: 导出 Excel 失败？
A: 可能原因：
1. 没有选择任何产品
2. 浏览器不支持文件下载
3. 数据格式异常

### Q: 如何更新已导入的产品？
A: 当前版本不支持更新功能，需要：
1. 删除旧数据（通过数据库直接操作）
2. 重新导入新数据

## 开发相关

### 修改界面样式
主要样式文件：
- `/src/app/page.tsx` - 主页面
- `/src/app/globals.css` - 全局样式

### 修改数据结构
1. 编辑 `/src/storage/database/shared/schema.ts`
2. 运行 `coze-coding-ai db upgrade`
3. 重启应用

### 添加新功能
主要目录：
- `/src/app/api/` - API 路由
- `/src/app/` - 页面组件
- `/src/components/ui/` - UI 组件

## 技术栈

- **前端**：Next.js 16 + React 19
- **UI 框架**：shadcn/ui + Tailwind CSS 4
- **数据库**：Supabase (PostgreSQL)
- **Excel 处理**：xlsx 库
- **图标**：lucide-react

## 部署

应用已配置好 Coze CLI，可以一键部署：

```bash
# 生产构建
coze build

# 启动生产服务
coze start
```

默认端口：5000

## 联系支持

如需技术支持或有任何问题，请查看：
- README.md - 技术文档
- QUICKSTART.md - 快速开始指南
