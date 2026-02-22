# 🚀 推送到 Gitee - 快速开始（3分钟版本）

## 方式一：HTTPS 方式（最简单）

### 步骤1：在 Gitee 创建仓库

```
1. 访问 https://gitee.com 并登录
2. 点击 "+" → "新建仓库"
3. 填写：
   - 仓库名称：product-management
   - 是否公开：☑ 公开
   - 不要勾选"初始化仓库"
4. 点击"创建"
5. 复制 HTTPS 地址：https://gitee.com/你的用户名/product-management.git
```

### 步骤2：推送代码

```bash
cd /workspace/projects

# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: 产品管理系统"

# 添加远程仓库（替换成你的地址）
git remote add origin https://gitee.com/你的用户名/product-management.git

# 设置主分支
git branch -M main

# 推送（会提示输入用户名和密码）
git push -u origin main
```

### 步骤3：输入凭据

```
Username: 你的 Gitee 用户名/手机号/邮箱
Password: 你的 Gitee 密码
```

**完成！** 访问 https://gitee.com/你的用户名/product-management 查看

---

## 方式二：SSH 方式（推荐，更安全）

### 步骤1：生成 SSH 密钥

```bash
# 生成密钥
ssh-keygen -t ed25519 -C "你的邮箱"

# 查看公钥
cat ~/.ssh/id_ed25519.pub
```

### 步骤2：添加到 Gitee

```
1. 登录 Gitee
2. 点击头像 → 设置
3. 左侧点击 "SSH 公钥"
4. 粘贴公钥内容
5. 点击"确定"
```

### 步骤3：推送代码

```bash
cd /workspace/projects

# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: 产品管理系统"

# 添加远程仓库（使用 SSH）
git remote add origin git@gitee.com:你的用户名/product-management.git

# 设置主分支
git branch -M main

# 推送（无需密码）
git push -u origin main
```

---

## 🔄 从 Gitee 部署到 Vercel

### 最简单方法：先导入 GitHub

```
1. 登录 GitHub
2. 点击 "+" → "Import repository"
3. 填写：
   - Repository name: product-management
   - Your old repository's clone URL: https://gitee.com/你的用户名/product-management.git
4. 点击 "Begin import"
5. 等待导入完成
6. 在 Vercel 导入这个 GitHub 仓库
```

---

## 💡 快速命令参考

```bash
# 查看状态
git status

# 提交更改
git add .
git commit -m "更新说明"
git push

# 拉取更新
git pull

# 查看提交历史
git log
```

---

## ❓ 常见问题

**问题：推送失败，提示 Authentication failed**

解决：
```bash
# 重新输入密码
git push
```

**问题：提示 remote origin already exists**

解决：
```bash
git remote remove origin
git remote add origin https://gitee.com/你的用户名/product-management.git
git push -u origin main
```

**问题：提示 failed to push some refs**

解决：
```bash
git pull origin main --rebase
git push -u origin main
```

---

**需要详细步骤？** 查看 `PUSH_TO_GITEE.md` 完整文档 📖
