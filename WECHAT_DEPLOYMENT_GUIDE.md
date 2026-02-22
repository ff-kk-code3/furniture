# 微信访问部署指南 - 方式一（直接访问）

## 🎯 目标
将产品管理系统部署到 Vercel，然后通过微信浏览器访问。

---

## 📋 前置要求

### 1. Supabase 账号（必需）
- 如果还没有，先注册：https://supabase.com
- 创建一个新项目

### 2. Vercel 账号（必需）
- 访问：https://vercel.com
- 使用 GitHub、GitLab 或 Bitbucket 账号登录

### 3. GitHub 账号（推荐）
- 访问：https://github.com
- 创建一个新仓库

---

## 🚀 部署步骤

### 第一步：准备 Supabase 配置

#### 1.1 登录 Supabase
访问 https://supabase.com/dashboard

#### 1.2 创建项目
```
1. 点击 "New Project"
2. 选择组织（如果没有则创建）
3. 填写项目信息：
   - Name: product-management
   - Database Password: 设置一个强密码
   - Region: 选择最近的区域（推荐 Singapore Northeast (Singapore)）
4. 点击 "Create new project"
5. 等待项目创建完成（约1-2分钟）
```

#### 1.3 获取配置信息
```
1. 在左侧菜单点击 "Settings" → "API"
2. 复制以下信息：
   - Project URL: https://xxxx.supabase.co
   - anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 1.4 创建数据表
```
1. 在左侧菜单点击 "Table Editor"
2. 点击 "Create a new table"
3. 创建以下表：

【产品表 - products】
- Name: products
- Columns:
  * id: int8, primary key, auto increment
  * model: text, unique, not null
  * size: text, nullable
  * price: numeric, not null
  * material: text, nullable
  * quantity: int8, not null, default 0
  * remark: text, nullable
  * image_url: text, nullable
  * created_at: timestamp, default now()
  * updated_at: timestamp, nullable

【标签表 - tags】
- Name: tags
- Columns:
  * id: int8, primary key, auto increment
  * name: text, unique, not null
  * color: text, default 'blue'
  * created_at: timestamp, default now()
  * updated_at: timestamp, nullable

【产品标签关联表 - product_tags】
- Name: product_tags
- Columns:
  * id: int8, primary key, auto increment
  * product_id: int8, not null, references products(id)
  * tag_id: int8, not null, references tags(id)
  * created_at: timestamp, default now()
```

---

### 第二步：推送代码到 GitHub

#### 2.1 初始化 Git 仓库
```bash
cd /workspace/projects

# 如果还没有初始化
git init

# 添加 .gitignore（如果还没有）
echo "node_modules
.next
.env.local
.DS_Store" > .gitignore
```

#### 2.2 提交代码
```bash
git add .
git commit -m "Initial commit: Product management system"
```

#### 2.3 推送到 GitHub
```bash
# 替换为你的用户名和仓库名
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

**或者使用 GitHub CLI（更简单）：**
```bash
# 安装 GitHub CLI（如果没有）
# macOS: brew install gh
# Windows: 下载安装 https://cli.github.com/

# 登录
gh auth login

# 创建仓库并推送
gh repo create product-management --public --source=. --remote=origin --push
```

---

### 第三步：部署到 Vercel

#### 方法A：通过 Vercel CLI（推荐）

3.1 安装 Vercel CLI
```bash
npm install -g vercel
```

3.2 登录 Vercel
```bash
vercel login
```
会提示选择登录方式（GitHub、GitLab 或 Bitbucket）

3.3 部署项目
```bash
cd /workspace/projects
vercel
```

按照提示操作：
```
? Set up and deploy “~/projects”? [Y/n] Y
? Which scope do you want to deploy to? Your Name
? Link to existing project? [y/N] N
? What's your project's name? product-management
? In which directory is your code located? ./
? Want to modify these settings? [y/N] N
```

3.4 配置环境变量
部署成功后，Vercel 会显示一个临时 URL。接下来配置环境变量：

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production
# 输入你的 Supabase Project URL

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
# 输入你的 Supabase anon key
```

#### 方法B：通过 Vercel Dashboard

3.1 登录 Vercel
访问 https://vercel.com/dashboard

3.2 添加新项目
```
1. 点击 "Add New" → "Project"
2. 在 "Import Git Repository" 中找到你的 GitHub 仓库
3. 点击 "Import"
```

3.3 配置项目
```
Project Name: product-management
Framework Preset: Next.js
Root Directory: ./
Build Command: pnpm run build
Output Directory: .next
Install Command: pnpm install
```

3.4 添加环境变量
在 "Environment Variables" 部分添加：
```
NEXT_PUBLIC_SUPABASE_URL = https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3.5 部署
点击 "Deploy" 按钮，等待部署完成（约2-3分钟）

---

### 第四步：获取部署链接

部署成功后，Vercel 会提供：
- **预览链接**：`https://product-management-xxx.vercel.app`
- **生产链接**：`https://product-management.vercel.app`

**重要：** 记下你的生产链接！

---

### 第五步：在微信中访问

#### 方法1：复制链接打开
```
1. 复制你的 Vercel 生产链接
2. 打开微信
3. 粘贴链接到任意对话框
4. 点击链接打开
```

#### 方法2：生成二维码扫码
```
1. 在电脑浏览器打开你的 Vercel 链接
2. 使用在线二维码生成器：
   https://cli.im/
3. 粘贴链接，生成二维码
4. 微信扫码打开
```

#### 方法3：收藏到微信
```
1. 在微信中打开链接
2. 点击右上角 "..."
3. 选择 "收藏"
4. 填写备注（如：产品管理系统）
5. 以后从"我" → "收藏"中访问
```

#### 方法4：添加到手机桌面
```
iOS:
1. 在微信中打开链接
2. 点击右上角 "..."
3. 选择 "在浏览器打开"
4. 点击浏览器底部的 "分享" 图标
5. 选择 "添加到主屏幕"
6. 点击 "添加"

Android:
1. 在微信中打开链接
2. 点击右上角 "..."
3. 选择 "在浏览器打开"
4. 点击浏览器菜单
5. 选择 "添加到主屏幕" 或 "创建快捷方式"
```

---

## 🧪 测试部署

### 测试清单

在微信中测试以下功能：

- [ ] 页面能正常打开
- [ ] 产品列表能正常显示
- [ ] 搜索功能正常
- [ ] 标签筛选正常
- [ ] 导入页面能打开
- [ ] 标签管理页面能打开
- [ ] 移动端显示正常

### 常见问题排查

**问题1：页面打不开**
```
原因：
- Vercel 部署失败
- 环境变量未配置
- Supabase 连接失败

解决：
1. 检查 Vercel Dashboard 部署日志
2. 确认环境变量已正确配置
3. 检查 Supabase 项目是否正常运行
```

**问题2：页面打开但没有数据**
```
原因：
- Supabase 数据表未创建
- 数据库连接配置错误

解决：
1. 确认 Supabase 数据表已创建
2. 检查环境变量是否正确
3. 查看 Vercel 日志错误信息
```

**问题3：图片加载失败**
```
原因：
- 图片 URL 不支持跨域
- Supabase Storage 权限未配置

解决：
1. 在 Supabase Dashboard 配置 Storage 权限
2. 检查图片 URL 是否正确
```

---

## 📊 监控和日志

### 查看 Vercel 日志
```
1. 访问 https://vercel.com/dashboard
2. 选择你的项目
3. 点击 "Deployments"
4. 点击最近的部署记录
5. 查看 "Function Logs" 或 "Build Logs"
```

### 查看 Supabase 日志
```
1. 访问 https://supabase.com/dashboard
2. 选择你的项目
3. 点击 "Logs"
```

---

## 🔄 更新部署

### 自动部署（推荐）
```
1. 修改代码后推送到 GitHub
2. Vercel 自动检测到更新
3. 自动重新部署
4. 几分钟后即可访问新版本
```

### 手动部署
```bash
# 修改代码后
git add .
git commit -m "Update feature"
git push

# 手动触发部署
vercel --prod
```

---

## 💡 优化建议

### 1. 添加自定义域名
```
1. 在 Vercel Dashboard 点击 "Settings"
2. 选择 "Domains"
3. 添加你的域名（如：app.yourdomain.com）
4. 配置 DNS 记录
```

### 2. 启用图片优化
```
Next.js 自动优化图片，无需额外配置
```

### 3. 启用缓存
```
在 API 路由中添加缓存头部
```

### 4. 配置 CDN
```
Vercel 自动提供全球 CDN，无需额外配置
```

---

## 📱 分享给他人

### 生成分享链接
```
直接分享你的 Vercel 链接即可
https://your-app.vercel.app
```

### 生成二维码
```
使用在线工具生成二维码
https://cli.im/ 或 https://www.qrcode-generator.com/
```

---

## 🆘 获取帮助

### 文档
- Vercel 文档：https://vercel.com/docs
- Supabase 文档：https://supabase.com/docs
- Next.js 文档：https://nextjs.org/docs

### 支持
- Vercel 支持：https://vercel.com/support
- Supabase 支持：https://supabase.com/support

---

## ✅ 部署完成检查清单

- [ ] Supabase 项目已创建
- [ ] Supabase 数据表已创建
- [ ] 代码已推送到 GitHub
- [ ] 项目已部署到 Vercel
- [ ] 环境变量已配置
- [ ] 部署链接可以正常访问
- [ ] 微信中可以正常打开
- [ ] 所有功能测试通过

---

**完成以上步骤后，你就可以在微信中使用产品管理系统了！** 🎉
