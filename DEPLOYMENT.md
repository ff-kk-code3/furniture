# Vercel 部署指南

## 快速部署

### 方式一：通过 Vercel CLI 部署

1. 安装 Vercel CLI
```bash
npm install -g vercel
```

2. 登录 Vercel
```bash
vercel login
```

3. 部署项目
```bash
vercel
```

4. 生产环境部署
```bash
vercel --prod
```

### 方式二：通过 GitHub 自动部署

1. 将项目推送到 GitHub 仓库
2. 在 [Vercel](https://vercel.com) 注册账号
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. 配置环境变量
6. 点击 "Deploy"

## 环境变量配置

在 Vercel 项目设置中添加以下环境变量：

### 必需变量
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase 项目 URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase 匿名访问密钥

### 可选变量（微信分享功能）
- `NEXT_PUBLIC_WECHAT_APPID` - 微信公众号 AppID
- `WECHAT_APPSECRET` - 微信公众号 AppSecret

### 应用配置
- `NEXT_PUBLIC_APP_NAME` - 应用名称（默认：产品管理系统）
- `NEXT_PUBLIC_APP_URL` - 应用 URL（部署后自动设置）

## 部署后配置

### 1. 更新微信 JS 接口安全域名
如果你的应用需要微信分享功能：

1. 登录微信公众平台
2. 进入"公众号设置" → "功能设置" → "JS接口安全域名"
3. 添加你的 Vercel 域名（如：your-app.vercel.app）

### 2. 配置 Supabase CORS
确保 Supabase 允许你的 Vercel 域名访问：

1. 登录 Supabase Dashboard
2. 进入 "Authentication" → "URL Configuration"
3. 添加你的 Vercel 域名到 "Site URL" 和 "Redirect URLs"

### 3. 自定义域名（可选）
1. 在 Vercel 项目设置中添加自定义域名
2. 配置 DNS 记录
3. 等待 SSL 证书自动生成

## 常见问题

### 部署失败
```bash
# 清理缓存并重新部署
rm -rf .next node_modules
pnpm install
vercel --prod
```

### 环境变量不生效
- 确保以 `NEXT_PUBLIC_` 开头的变量在客户端可用
- 修改环境变量后需要重新部署

### 图片加载失败
- 确保图片 URL 支持跨域
- 检查 Supabase Storage 的 CORS 设置

### 微信分享不生效
- 确保 JS 接口安全域名配置正确
- 检查 AppID 和 AppSecret 是否正确
- 查看 Vercel 日志排查错误

## 性能优化

### 1. 启用图片优化
```typescript
// 确保使用 next/image 组件
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="Logo"
  width={200}
  height={200}
  priority // 关键图片使用
/>
```

### 2. 配置 CDN
Vercel 自动提供全球 CDN，无需额外配置。

### 3. 启用缓存
```typescript
// 在 API 路由中设置缓存
export async function GET() {
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
```

## 监控和日志

### 查看部署日志
1. 进入 Vercel Dashboard
2. 选择你的项目
3. 点击 "Deployments"
4. 选择特定部署查看日志

### 查看实时日志
```bash
vercel logs
```

## 备份和恢复

### 备份数据库
Supabase 自动备份，也可以手动导出：
1. 进入 Supabase Dashboard
2. 选择你的项目
3. 点击 "Database" → "Backups"

### 恢复数据
1. 选择对应的备份
2. 点击 "Restore"

## 联系支持

如果遇到部署问题：
- Vercel 支持：https://vercel.com/support
- Supabase 支持：https://supabase.com/support
