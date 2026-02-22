# ⚡ 快速本地推送指南（3分钟搞定）

## 🎯 快速步骤

### 1️⃣ 下载项目到本地

**方式A：复制整个文件夹**
```
从沙箱下载：/workspace/projects/
保存到本地：D:\product-management\
```

**方式B：如果无法下载，执行以下命令创建项目**

```bash
# 1. 创建文件夹
mkdir product-management
cd product-management

# 2. 创建 package.json（复制沙箱中的 package.json 内容）

# 3. 创建目录结构
mkdir -p src/app/api/products
mkdir -p src/components/ui
mkdir -p src/hooks
mkdir -p src/storage/database/shared
mkdir -p wxminiprogram/pages/index
mkdir -p public
```

---

### 2️⃣ 初始化 Git（在本地执行）

```bash
cd D:\product-management

# 初始化
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: 产品管理系统"
```

---

### 3️⃣ 连接 Gitee 并推送

```bash
# 添加远程仓库
git remote add origin https://gitee.com/jin_liangll/product-management.git

# 设置主分支
git branch -M main

# 推送（会提示输入用户名和密码）
git push -u origin main
```

**输入：**
- Username: 你的 Gitee 用户名
- Password: 你的 Gitee 密码

---

## ✅ 验证

访问：https://gitee.com/jin_liangll/product-management

确认文件都在，推送成功！

---

## 🔧 如果遇到问题

### 问题1：无法从沙箱下载文件

**解决：** 手动重建项目

1. 按上面的"方式B"创建目录结构
2. 从沙箱复制所有代码文件到对应目录
3. 复制 package.json
4. 继续执行 Git 命令

### 问题2：git push 失败

**解决：** 尝试这些命令

```bash
# 清除凭据
git config --global credential.helper store

# 重新推送
git push -u origin main
```

### 问题3：远程仓库已存在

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

## 📦 需要复制的核心文件

如果只能复制部分文件，优先复制这些：

```
✅ 必须复制：
├── src/（整个目录）
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vercel.json
└── .env.example

⭐ 重要文件：
├── wxminiprogram/
├── public/
└── node_modules/（不推荐，建议重新安装）
```

---

## 🚀 下一步：部署到 Vercel

推送成功后：

1. 访问 Gitee：https://gitee.com/jin_liangll/product-management

2. 在 GitHub 导入：
   - 访问：https://github.com/new/import
   - 输入：https://gitee.com/jin_liangll/product-management.git
   - 点击导入

3. 在 Vercel 部署：
   - 访问：https://vercel.com
   - 点击 "Add New" → "Project"
   - 选择 GitHub 仓库
   - 配置环境变量
   - 点击 "Deploy"

---

## 📚 完整文档

查看详细指南：`LOCAL_SETUP_GUIDE.md`

---

**需要帮助？查看完整文档或告诉我！** 🎯
