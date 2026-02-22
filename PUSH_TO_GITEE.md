# 将代码推送到 Gitee（码云）完整指南

## 📋 前置要求

- ✅ 已安装 Git
- ✅ 已注册 Gitee 账号（https://gitee.com）

---

## 🚀 推送步骤

### 第一步：检查 Git 配置

```bash
# 检查 Git 是否已安装
git --version

# 如果没有安装
# Windows: 下载安装 https://git-scm.com/download/win
# macOS: brew install git
# Linux: sudo apt-get install git

# 检查 Git 配置
git config --global user.name
git config --global user.email

# 如果没有配置，设置你的信息
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

---

### 第二步：在 Gitee 创建仓库

#### 方法A：通过网页创建（推荐）

1. **登录 Gitee**
   ```
   访问：https://gitee.com
   登录你的账号
   ```

2. **创建新仓库**
   ```
   1. 点击右上角的 "+" 号
   2. 选择 "新建仓库"
   ```

3. **填写仓库信息**
   ```
   仓库名称：product-management
   所属组织：个人（或选择你的组织）
   仓库介绍：产品管理系统 - 支持产品展示、搜索、导入导出和标签管理
   是否公开：☑ 公开（如果选私有，需要配置 SSH 密钥）
   初始化仓库：☑ 勾选（可选）
   ```
   
   **注意：** 如果勾选了"初始化仓库"，之后需要先 pull 一次再 push

4. **创建仓库**
   ```
   点击 "创建" 按钮
   ```

5. **获取仓库地址**
   ```
   在仓库页面找到并复制 HTTPS 地址，例如：
   https://gitee.com/YOUR_USERNAME/product-management.git
   ```

#### 方法B：通过 Gitee CLI（高级用户）

```bash
# 安装 Gitee CLI
npm install -g gitee-cli

# 登录
gitee login

# 创建仓库
gitee create product-management --public --desc "产品管理系统"
```

---

### 第三步：初始化 Git 仓库

```bash
# 进入项目目录
cd /workspace/projects

# 初始化 Git 仓库（如果还没有初始化）
git init

# 添加所有文件
git add .

# 第一次提交
git commit -m "Initial commit: 产品管理系统

- 产品列表和搜索
- 产品导入导出
- 标签分类系统
- 微信分享功能
- 移动端优化"
```

---

### 第四步：连接 Gitee 仓库

```bash
# 添加远程仓库（使用 HTTPS）
git remote add origin https://gitee.com/YOUR_USERNAME/product-management.git

# 或者使用 SSH（推荐，更安全）
# 首先需要配置 SSH 密钥（见下方说明）
git remote add origin git@gitee.com:YOUR_USERNAME/product-management.git

# 查看远程仓库
git remote -v
```

**替换说明：**
- 将 `YOUR_USERNAME` 替换为你的 Gitee 用户名
- 将 `product-management` 替换为你的仓库名

---

### 第五步：推送到 Gitee

#### 情况A：新仓库，没有初始化（推荐）

```bash
# 设置主分支
git branch -M main

# 推送代码
git push -u origin main
```

**如果提示输入用户名和密码：**
```
Username: 你的 Gitee 用户名（通常是手机号或邮箱）
Password: 你的 Gitee 密码
```

#### 情况B：仓库已初始化（有 README.md 等）

```bash
# 先拉取远程仓库
git pull origin main --allow-unrelated-histories

# 推送代码
git push -u origin main
```

#### 情况C：推送失败，提示错误

```bash
# 强制推送（谨慎使用，会覆盖远程）
git push -u origin main --force

# 或者重新设置远程仓库
git remote remove origin
git remote add origin https://gitee.com/YOUR_USERNAME/product-management.git
git push -u origin main
```

---

## 🔐 配置 SSH 密钥（推荐）

### 为什么使用 SSH？

✅ 更安全（无需输入密码）
✅ 更便捷（一次配置，永久使用）

### 配置步骤

#### 1. 生成 SSH 密钥

```bash
# 生成 SSH 密钥
ssh-keygen -t ed25519 -C "你的邮箱"

# 或者使用 RSA（兼容性更好）
ssh-keygen -t rsa -C "你的邮箱"

# 一路回车即可，或设置密码
```

#### 2. 查看公钥

```bash
# 查看公钥内容
cat ~/.ssh/id_ed25519.pub

# 或者
cat ~/.ssh/id_rsa.pub
```

#### 3. 复制公钥

复制输出的内容，从 `ssh-ed25519` 开始到结尾。

#### 4. 添加到 Gitee

```
1. 登录 Gitee
2. 点击右上角头像
3. 选择 "设置"
4. 左侧点击 "SSH 公钥"
5. 点击 "添加公钥"
6. 粘贴刚才复制的公钥
7. 点击 "确定"
```

#### 5. 测试连接

```bash
# 测试 SSH 连接
ssh -T git@gitee.com

# 如果看到 "Hi xxx! You've successfully authenticated..."
# 说明配置成功
```

#### 6. 切换到 SSH 地址

```bash
# 删除原有的 HTTPS 远程地址
git remote remove origin

# 添加 SSH 地址
git remote add origin git@gitee.com:YOUR_USERNAME/product-management.git

# 推送代码
git push -u origin main
```

---

## 🔄 常用 Git 命令

### 查看状态
```bash
git status              # 查看当前状态
git log                 # 查看提交历史
git diff                # 查看文件变更
```

### 提交和推送
```bash
git add .               # 添加所有文件
git add 文件名          # 添加指定文件
git commit -m "说明"    # 提交变更
git push                # 推送到远程
git pull                # 拉取远程更新
```

### 分支管理
```bash
git branch              # 查看分支
git branch 新分支名     # 创建新分支
git checkout 分支名     # 切换分支
git checkout -b 新分支名 # 创建并切换
git merge 分支名        # 合并分支
git branch -d 分支名    # 删除分支
```

### 其他常用
```bash
git clone 地址          # 克隆仓库
git stash              # 暂存变更
git stash pop          # 恢复暂存
git reset --hard HEAD  # 回退到上次提交（谨慎使用）
```

---

## 🐛 常见问题排查

### 问题1：推送时提示 "Authentication failed"

**原因：** 用户名或密码错误

**解决：**
```bash
# 检查远程仓库地址
git remote -v

# 重新配置远程仓库
git remote set-url origin https://gitee.com/YOUR_USERNAME/product-management.git

# 推送时重新输入密码
git push -u origin main
```

### 问题2：推送时提示 "Permission denied"

**原因：** 没有权限访问该仓库

**解决：**
- 确认仓库地址正确
- 确认你对该仓库有写入权限
- 如果是私有仓库，确认 SSH 密钥已添加

### 问题3：提示 "failed to push some refs"

**原因：** 远程有本地没有的提交

**解决：**
```bash
# 先拉取远程更新
git pull origin main --rebase

# 再推送
git push -u origin main
```

### 问题4：提示 "fatal: remote origin already exists"

**原因：** 远程仓库已存在

**解决：**
```bash
# 查看现有远程仓库
git remote -v

# 删除后重新添加
git remote remove origin
git remote add origin https://gitee.com/YOUR_USERNAME/product-management.git
```

### 问题5：文件太大，推送失败

**原因：** 单个文件超过 100MB

**解决：**
```bash
# 查看大文件
git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | awk '/^blob/ {print substr($0,6)}' | sort -k2 -n -r | head -10

# 从历史中删除大文件
git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch 文件名' --prune-empty --tag-name-filter cat -- --all
```

---

## 📤 从 Gitee 部署到 Vercel

### 方法A：使用 Gitee 集成（推荐）

1. **在 Gitee 导入到 GitHub**
   ```
   1. 登录 GitHub
   2. 点击 "+" → "Import repository"
   3. 选择 "Import from Gitee"
   4. 选择你的 Gitee 仓库
   5. 点击 "Begin import"
   ```

2. **在 Vercel 导入 GitHub 仓库**
   ```
   1. 登录 Vercel
   2. 点击 "Add New" → "Project"
   3. 选择刚导入的 GitHub 仓库
   4. 配置环境变量
   5. Deploy
   ```

### 方法B：使用 Vercel CLI（直接部署）

```bash
# 安装 Vercel CLI
npm install -g vercel

# 登录 Vercel
vercel login

# 部署（不需要 Git 仓库）
vercel
```

### 方法C：手动同步代码

```bash
# 从 Gitee 克隆
git clone https://gitee.com/YOUR_USERNAME/product-management.git

# 从 Gitee 推送到 GitHub
git remote add github https://github.com/YOUR_USERNAME/product-management.git
git push github main
```

---

## 🎯 完成后

### 验证推送成功

1. **访问 Gitee 仓库页面**
   ```
   https://gitee.com/YOUR_USERNAME/product-management
   ```

2. **检查文件是否都在**
   - ✅ src/ 目录
   - ✅ package.json
   - ✅ vercel.json
   - ✅ README.md 等文档

3. **检查提交记录**
   - 应该能看到你的提交信息

---

## 📚 相关文档

- Gitee 帮助文档：https://gitee.com/help
- Git 官方文档：https://git-scm.com/doc
- Gitee SSH 配置：https://gitee.com/help/articles/4181

---

## ✅ 检查清单

- [ ] 已注册 Gitee 账号
- [ ] 已在 Gitee 创建仓库
- [ ] Git 已配置用户名和邮箱
- [ ] 项目目录已初始化 Git
- [ ] 代码已提交
- [ ] 远程仓库已添加
- [ ] 代码已推送到 Gitee
- [ ] 在 Gitee 验证推送成功

---

## 💡 提示

1. **定期推送**
   - 每完成一个功能就推送一次
   - 做好提交信息记录

2. **使用分支**
   - 开发新功能时创建新分支
   - 测试通过后再合并到主分支

3. **忽略不必要的文件**
   - 确保 .gitignore 文件正确
   - 不要推送 node_modules 等

4. **代码审查**
   - 如果是团队开发，可以使用 Pull Request
   - 在合并前让他人审查代码

---

**完成以上步骤后，你的代码就成功推送到 Gitee 了！** 🎉
