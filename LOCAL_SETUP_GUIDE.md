# 📥 在本地电脑推送代码到 Gitee - 完整操作指南

## 🎯 目标
将项目代码从沙箱下载到本地电脑，然后推送到 Gitee。

---

## 📋 准备工作

### 需要的工具
- ✅ Git（下载：https://git-scm.com/downloads）
- ✅ 代码编辑器（推荐 VS Code：https://code.visualstudio.com）
- ✅ Gitee 账号（https://gitee.com）

---

## 📦 第一步：下载项目代码

### 方法A：如果你能访问沙箱文件系统（推荐）

#### 1.1 创建项目文件夹

在你的电脑上创建一个文件夹：
```
D:\projects\product-management
或
~/projects/product-management
```

#### 1.2 下载文件

由于沙箱文件很多，建议使用以下方式之一：

**方式1：使用文件管理器（如果有访问权限）**
```
1. 访问 /workspace/projects 目录
2. 全选所有文件（Ctrl+A 或 Cmd+A）
3. 复制文件（Ctrl+C 或 Cmd+C）
4. 在你的电脑上粘贴（Ctrl+V 或 Cmd+V）
```

**方式2：逐个复制重要文件**

如果只能复制部分文件，优先复制这些：

```
必须复制的文件：
├── src/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── storage/
│   ├── app/layout.tsx
│   ├── app/globals.css
│   └── app/wechat-optimization.css
├── wxminiprogram/
├── public/
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tailwind.config.ts
├── vercel.json
├── .coze
└── node_modules/（可选，不推荐，建议重新安装）
```

### 方法B：手动重建项目（如果无法下载）

如果无法下载，可以手动创建项目结构，我会提供所有必要的代码。

#### 2.1 创建项目结构

```bash
# 在你的电脑上执行
mkdir product-management
cd product-management

# 创建目录结构
mkdir -p src/app/api/products
mkdir -p src/app/api/tags/[id]
mkdir -p src/app/api/products/[productId]/tags
mkdir -p src/app/api/wechat/signature
mkdir -p src/components/ui
mkdir -p src/hooks
mkdir -p src/storage/database/shared
mkdir -p wxminiprogram/pages/index
mkdir -p public
```

#### 2.2 创建 package.json

创建 `package.json` 文件，内容如下：

```json
{
  "name": "product-management",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "16.1.1",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "@supabase/supabase-js": "2.95.3",
    "xlsx": "^0.18.5",
    "lucide-react": "^0.468.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "tailwindcss": "^4",
    "eslint": "^9",
    "eslint-config-next": "16.1.1"
  }
}
```

---

## 🔧 第二步：在本地初始化项目

### 2.1 进入项目目录

```bash
cd D:\projects\product-management
# 或
cd ~/projects/product-management
```

### 2.2 初始化 Git 仓库

```bash
# 初始化 Git
git init
```

### 2.3 添加所有文件

```bash
# 添加所有文件
git add .

# 查看状态（可选）
git status
```

### 2.4 提交代码

```bash
# 提交
git commit -m "Initial commit: 产品管理系统

- 产品列表和搜索
- 产品导入导出（Excel/JSON）
- 标签分类系统
- 标签筛选功能
- 微信分享功能
- 移动端优化
- 微信小程序版本"
```

---

## 🔗 第三步：连接 Gitee 仓库

### 3.1 添加远程仓库

```bash
# 添加 Gitee 远程仓库
git remote add origin https://gitee.com/jin_liangll/product-management.git

# 查看远程仓库（可选）
git remote -v
```

### 3.2 设置主分支

```bash
# 设置主分支为 main
git branch -M main
```

---

## 🚀 第四步：推送到 Gitee

### 4.1 执行推送命令

```bash
# 推送到 Gitee
git push -u origin main
```

### 4.2 输入凭据

执行后会提示输入：

```
Username for 'https://gitee.com': [输入你的 Gitee 用户名]
Password for 'https://gitee.com': [输入你的 Gitee 密码]
```

**注意：**
- 用户名可能是：手机号、邮箱或用户名
- 密码输入时**不会显示**，正常输入即可

### 4.3 等待推送完成

```
Enumerating objects: 100, done.
Counting objects: 100% (100/100), done.
Delta compression using up to 8 threads
Compressing objects: 100% (100/100), done.
Writing objects: 100% (100/100), 10.00 MiB | 5.00 MiB/s, done.
Total 100 (delta 20), reused 0 (delta 0)
remote: Resolving deltas: 100% (20/20), done.
To https://gitee.com/jin_liangll/product-management.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

看到类似输出说明推送成功！

---

## ✅ 第五步：验证推送成功

### 5.1 访问 Gitee 仓库

打开浏览器，访问：
```
https://gitee.com/jin_liangll/product-management
```

### 5.2 检查文件

确认以下内容都在：
- ✅ src/ 目录
- ✅ package.json
- ✅ vercel.json
- ✅ wxminiprogram/ 目录
- ✅ 所有文档文件

### 5.3 检查提交记录

点击 "代码" → "提交"，应该能看到你的提交。

---

## 🔄 后续更新代码

### 提交新更改

```bash
# 1. 修改代码后，查看变更
git status

# 2. 添加修改的文件
git add .

# 3. 提交
git commit -m "添加新功能：xxx"

# 4. 推送到 Gitee
git push
```

### 拉取远程更新

```bash
# 从 Gitee 拉取最新代码
git pull origin main
```

---

## 🎯 从 Gitee 部署到 Vercel

推送成功后，可以部署到 Vercel：

### 方法1：先导入 GitHub

1. **登录 GitHub**
   ```
   访问：https://github.com
   ```

2. **导入 Gitee 仓库**
   ```
   1. 点击 "+" → "Import repository"
   2. Repository name: product-management
   3. Your old repository's clone URL:
      https://gitee.com/jin_liangll/product-management.git
   4. 点击 "Begin import"
   5. 等待导入完成
   ```

3. **在 Vercel 部署**
   ```
   1. 登录 https://vercel.com
   2. 点击 "Add New" → "Project"
   3. 选择刚导入的 GitHub 仓库
   4. 配置环境变量
   5. 点击 "Deploy"
   ```

### 方法2：直接部署（无需 GitHub）

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **登录**
   ```bash
   vercel login
   ```

3. **部署**
   ```bash
   cd D:\projects\product-management
   vercel
   ```

---

## ❓ 常见问题

### 问题1：git: 'https' is not a git command

**原因：** 命令拼写错误

**解决：**
```bash
# 错误
git https://gitee.com/...

# 正确
git remote add origin https://gitee.com/...
```

### 问题2：fatal: not a git repository

**原因：** 没有初始化 Git

**解决：**
```bash
git init
```

### 问题3：error: failed to push some refs

**原因：** 远程有本地没有的提交

**解决：**
```bash
git pull origin main --rebase
git push -u origin main
```

### 问题4：Username/Password 输入后还是失败

**原因：** 凭据错误

**解决：**
```bash
# 清除凭据缓存
git config --global credential.helper store

# 重新推送
git push -u origin main
```

### 问题5：fatal: remote origin already exists

**原因：** 远程仓库已存在

**解决：**
```bash
# 删除原有远程仓库
git remote remove origin

# 重新添加
git remote add origin https://gitee.com/jin_liangll/product-management.git

# 推送
git push -u origin main
```

---

## 📚 常用 Git 命令速查

### 基础命令
```bash
git init                    # 初始化仓库
git clone <url>            # 克隆仓库
git status                 # 查看状态
git add .                  # 添加所有文件
git add <file>             # 添加指定文件
git commit -m "message"    # 提交
git push                   # 推送
git pull                   # 拉取
git log                    # 查看日志
```

### 分支命令
```bash
git branch                 # 查看分支
git branch <name>          # 创建分支
git checkout <name>        # 切换分支
git checkout -b <name>     # 创建并切换
git merge <name>           # 合并分支
git branch -d <name>       # 删除分支
```

### 远程命令
```bash
git remote -v              # 查看远程仓库
git remote add <name> <url>  # 添加远程仓库
git remote remove <name>   # 删除远程仓库
git remote set-url <name> <url>  # 修改远程仓库
```

---

## ✅ 检查清单

推送完成后，确认：

- [ ] 项目已下载到本地电脑
- [ ] Git 已初始化
- [ ] 代码已提交
- [ ] 远程仓库已添加
- [ ] 代码已推送到 Gitee
- [ ] 在 Gitee 验证文件都在
- [ ] 在 Gitee 验证提交记录

---

## 🎉 完成！

推送成功后，你就可以：

1. ✅ 在 Gitee 管理代码
2. ✅ 从 Gitee 导入到 GitHub
3. ✅ 部署到 Vercel
4. ✅ 在微信中访问应用

---

## 📞 需要帮助？

如果遇到问题，可以：
1. 查看本文档的常见问题部分
2. 查看详细的 Gitee 文档：https://gitee.com/help
3. 查看详细的 Git 文档：https://git-scm.com/doc

**祝你推送成功！** 🚀
