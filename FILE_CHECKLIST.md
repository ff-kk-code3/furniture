# 📋 项目文件清单

## 核心目录结构

```
workspace/projects/
├── src/                           # ✅ 必须 - 源代码
│   ├── app/                       # ✅ 必须 - Next.js App Router
│   │   ├── page.tsx               # ✅ 必须 - 主页面
│   │   ├── layout.tsx             # ✅ 必须 - 布局
│   │   ├── globals.css            # ✅ 必须 - 全局样式
│   │   ├── wechat-optimization.css # ✅ 重要 - 微信优化样式
│   │   └── api/                   # ✅ 必须 - API 路由
│   │       ├── products/          # ✅ 必须 - 产品API
│   │       │   ├── route.ts
│   │       │   └── import/route.ts
│   │       ├── tags/              # ✅ 必须 - 标签API
│   │       │   └── [id]/route.ts
│   │       └── wechat/            # ⭐ 重要 - 微信API
│   │           └── signature/route.ts
│   ├── components/                # ✅ 必须 - 组件
│   │   └── ui/                    # ✅ 必须 - UI组件库
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── table.tsx
│   │       └── ...
│   ├── hooks/                     # ✅ 重要 - 自定义Hooks
│   │   └── useProductData.ts
│   └── storage/                   # ✅ 重要 - 数据库相关
│       └── database/shared/
│           ├── types.ts
│           └── sql.ts
├── wxminiprogram/                 # ⭐ 重要 - 微信小程序
│   ├── pages/
│   │   └── index/
│   │       ├── index.wxml
│   │       ├── index.wxss
│   │       ├── index.js
│   │       └── index.json
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   └── project.config.json
├── public/                        # ✅ 重要 - 静态资源
│   ├── icons/
│   └── images/
├── package.json                   # ✅ 必须 - 依赖配置
├── pnpm-lock.yaml                 # ✅ 重要 - 锁定版本
├── tsconfig.json                  # ✅ 必须 - TypeScript配置
├── tailwind.config.ts             # ✅ 必须 - Tailwind配置
├── vercel.json                    # ✅ 必须 - Vercel配置
├── .coze                          # ✅ 重要 - 项目配置
├── .env.example                   # ✅ 重要 - 环境变量示例
└── node_modules/                  # ⚠️ 不推荐 - 建议重新安装
```

---

## 文件优先级

### 🔴 必须复制（核心功能）

```
✅ src/（整个目录）
✅ package.json
✅ tsconfig.json
✅ tailwind.config.ts
✅ vercel.json
```

### 🟡 重要复制（增强功能）

```
⭐ wxminiprogram/（微信小程序）
⭐ public/（静态资源）
⭐ .env.example（环境变量）
⭐ .coze（项目配置）
```

### 🟢 可选复制（文档）

```
📚 LOCAL_SETUP_GUIDE.md（本地操作指南）
📚 QUICK_LOCAL_SETUP.md（快速指南）
📚 DEPLOYMENT.md（部署指南）
📚 WECHAT_DEPLOYMENT_GUIDE.md（微信部署）
📚 CODE_DOCUMENTATION.md（代码文档）
```

### ⚪ 不推荐复制

```
❌ node_modules/（依赖包，建议重新安装）
```

---

## 最小化文件列表（如果只能复制部分）

如果无法复制全部文件，至少复制这些：

### 核心文件（25个关键文件）

```
1. src/app/page.tsx
2. src/app/layout.tsx
3. src/app/globals.css
4. src/app/wechat-optimization.css
5. src/app/api/products/route.ts
6. src/app/api/products/import/route.ts
7. src/app/api/tags/[id]/route.ts
8. src/app/api/wechat/signature/route.ts
9. src/components/ui/button.tsx
10. src/components/ui/input.tsx
11. src/components/ui/table.tsx
12. src/components/ui/card.tsx
13. src/hooks/useProductData.ts
14. src/storage/database/shared/types.ts
15. src/storage/database/shared/sql.ts
16. package.json
17. tsconfig.json
18. tailwind.config.ts
19. vercel.json
20. .env.example
21. wxminiprogram/pages/index/index.wxml
22. wxminiprogram/pages/index/index.wxss
23. wxminiprogram/pages/index/index.js
24. wxminiprogram/app.json
25. wxminiprogram/project.config.json
```

---

## 文件大小估算

```
📦 完整项目（含node_modules）: ~500MB - 1GB
📦 完整项目（不含node_modules）: ~10MB - 20MB
📦 最小化文件（核心25个）: ~500KB - 1MB
📦 源代码（src目录）: ~5MB - 10MB
📦 微信小程序（wxminiprogram）: ~1MB - 2MB
```

---

## 下载方式建议

### 方式1：完整下载（推荐）

```
下载整个 /workspace/projects/ 目录
优点：功能完整，无需额外操作
缺点：文件较大
```

### 方式2：源代码+配置（平衡）

```
下载：
- src/（完整）
- wxminiprogram/（完整）
- public/（完整）
- package.json
- tsconfig.json
- tailwind.config.ts
- vercel.json
- .env.example
- .coze

优点：功能完整，文件较小
缺点：缺少文档
```

### 方式3：最小化下载（快速开始）

```
下载上面的"核心文件（25个关键文件）"

优点：文件最小，快速开始
缺点：缺少部分功能，需要手动补充
```

---

## 本地操作步骤（复制文件后）

```bash
# 1. 进入项目目录
cd product-management

# 2. 安装依赖（如果有node_modules则跳过）
pnpm install
# 或
npm install

# 3. 初始化Git
git init
git add .
git commit -m "Initial commit: 产品管理系统"

# 4. 连接Gitee
git remote add origin https://gitee.com/jin_liangll/product-management.git
git branch -M main

# 5. 推送到Gitee
git push -u origin main
# 输入 Gitee 用户名和密码
```

---

## 验证清单

复制文件后，确认：

- [ ] src/ 目录存在且完整
- [ ] package.json 存在
- [ ] wxminiprogram/ 目录存在（如果需要微信功能）
- [ ] vercel.json 存在
- [ ] tsconfig.json 存在
- [ ] tailwind.config.ts 存在

---

## 💡 提示

1. **推荐使用方式2**：下载源代码+配置，功能完整且文件不大

2. **安装依赖**：复制文件后，先执行 `pnpm install` 安装依赖

3. **本地测试**：推送前可以在本地测试，执行 `pnpm dev`

4. **Git操作**：确保Git已安装，执行 `git --version` 检查

5. **文件完整性**：复制后检查关键文件是否存在

---

**需要帮助？查看快速指南或告诉我！** 🎯
