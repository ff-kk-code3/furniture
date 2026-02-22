# 🚀 微信访问 - 快速开始（5分钟版本）

## 📱 最快方式（如果你已有Supabase账号）

### 步骤1：推送代码到 GitHub
```bash
cd /workspace/projects

# 如果还没有 git 初始化
git init
git add .
git commit -m "Initial commit"

# 推送到 GitHub（替换成你的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

### 步骤2：部署到 Vercel

**方法A：使用 GitHub（最简单）**
```
1. 访问 https://vercel.com
2. 登录你的 GitHub 账号
3. 点击 "Add New" → "Project"
4. 找到你的仓库，点击 "Import"
5. 添加环境变量（见步骤3）
6. 点击 "Deploy"
```

**方法B：使用命令行**
```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录
vercel login

# 部署
vercel
```

### 步骤3：配置环境变量（必需！）

在 Vercel 项目设置中添加：

```
NEXT_PUBLIC_SUPABASE_URL = https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**如何获取这两个值？**

1. 登录 https://supabase.com/dashboard
2. 选择你的项目
3. 点击左侧 "Settings" → "API"
4. 复制 "Project URL" 和 "anon public key"

### 步骤4：等待部署完成
```
通常需要 2-3 分钟
```

### 步骤5：在微信中打开
```
1. 复制 Vercel 提供的链接（如：https://your-app.vercel.app）
2. 打开微信
3. 粘贴链接并发送
4. 点击链接打开
```

### 步骤6：收藏到微信
```
1. 在微信中打开链接
2. 点击右上角 "..."
3. 选择 "收藏"
4. 以后从"我" → "收藏"中访问
```

---

## 📝 如果还没有 Supabase

### 快速创建 Supabase 项目

1. **注册账号**
   - 访问 https://supabase.com
   - 点击 "Start your project"
   - 使用 GitHub 登录

2. **创建项目**
   ```
   1. 点击 "New Project"
   2. 填写：
      - Name: product-management
      - Database Password: 设置密码
      - Region: Singapore (推荐)
   3. 点击 "Create new project"
   4. 等待1-2分钟
   ```

3. **创建数据表**
   ```
   在 Supabase Dashboard 点击 "Table Editor" → "Create a new table"

   【products 表】
   - id: int8, primary key
   - model: text, unique
   - size: text
   - price: numeric
   - material: text
   - quantity: int8, default 0
   - remark: text
   - image_url: text
   - created_at: timestamp

   【tags 表】
   - id: int8, primary key
   - name: text, unique
   - color: text, default 'blue'
   - created_at: timestamp

   【product_tags 表】
   - id: int8, primary key
   - product_id: int8
   - tag_id: int8
   ```

4. **获取配置信息**
   ```
   1. 点击 "Settings" → "API"
   2. 复制：
      - Project URL
      - anon public key
   ```

然后回到上面的"步骤3"配置环境变量。

---

## 🎯 完成后你将拥有

✅ 一个可以在微信中访问的产品管理系统
✅ 链接格式：`https://your-app.vercel.app`
✅ 可以分享给任何人使用
✅ 自动 HTTPS（安全）
✅ 全球 CDN 加速

---

## 💡 提示

1. **每次更新代码**：
   - 推送到 GitHub
   - Vercel 自动重新部署
   - 2-3分钟后新版本就上线了

2. **查看部署日志**：
   - 访问 Vercel Dashboard
   - 点击你的项目
   - 查看 "Deployments"

3. **自定义域名**：
   - 在 Vercel 设置中添加
   - 如：`app.yourdomain.com`

---

## ❓ 遇到问题？

**页面打不开？**
- 检查环境变量是否配置
- 查看 Vercel 部署日志

**没有数据？**
- 确认 Supabase 数据表已创建
- 检查 Supabase 项目是否正常运行

**图片加载失败？**
- 检查图片 URL 是否正确
- 确认 Supabase Storage 权限

---

**需要详细步骤？** 查看 `WECHAT_DEPLOYMENT_GUIDE.md` 完整文档 📖
