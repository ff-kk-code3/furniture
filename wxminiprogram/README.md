# 微信小程序 WebView 版本部署指南

## 项目结构

```
wxminiprogram/
├── app.js                 # 小程序逻辑
├── app.json              # 小程序配置
├── app.wxss              # 全局样式
├── project.config.json   # 项目配置
├── sitemap.json          # 站点地图
└── pages/
    └── index/
        ├── index.js      # 首页逻辑
        ├── index.json    # 首页配置
        ├── index.wxml    # 首页结构
        └── index.wxss    # 首页样式
```

## 部署步骤

### 第一步：注册微信小程序

1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
2. 注册小程序账号
3. 完成认证（个人或企业）
4. 获取 `AppID`

### 第二步：安装微信开发者工具

1. 下载 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 安装并启动开发者工具
3. 使用微信扫码登录

### 第三步：导入项目

1. 点击 "+" 按钮，创建新项目
2. 项目目录：选择 `wxminiprogram` 文件夹
3. AppID：填入你的小程序 AppID
4. 项目名称：产品管理系统
5. 开发模式：小程序
6. 后端服务：不使用云服务

### 第四步：配置 WebView URL

**方式一：修改代码**
打开 `app.js`，修改 `globalData` 中的 `webviewUrl`：

```javascript
globalData: {
  userInfo: null,
  webviewUrl: 'https://your-app.vercel.app', // 替换为你的 Vercel 部署地址
}
```

**方式二：使用配置界面（推荐）**
1. 运行小程序后，点击右下角的 ⚙️ 按钮
2. 在弹出的输入框中输入你的 Vercel 部署地址
3. 点击"保存"

### 第五步：配置业务域名

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" → "开发管理" → "开发设置"
3. 找到"业务域名"部分
4. 点击"设置"
5. 添加你的 Vercel 域名（如：`your-app.vercel.app`）
6. 下载校验文件，上传到你的 Vercel 项目根目录
7. 重新部署 Vercel 项目
8. 在微信公众平台点击"确认"

**注意**：业务域名必须是 HTTPS，且已经配置了有效的 SSL 证书。

### 第六步：本地开发与调试

1. 在微信开发者工具中点击"编译"
2. 预览效果
3. 使用"真机调试"功能在真实手机上测试

### 第七步：上传代码

1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 点击"上传"

### 第八步：提交审核

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"版本管理" → "审核版本"
3. 选择刚上传的版本
4. 点击"提交审核"
5. 填写审核信息并提交

### 第九步：发布上线

审核通过后：
1. 在微信公众平台点击"发布"
2. 全量发布或分阶段发布
3. 发布后用户可在微信中搜索使用

## 配置业务域名校验文件

### 方法一：通过 Vercel 部署

1. 下载微信提供的校验文件（如：`MP_verify_xxxxx.txt`）
2. 将文件放到 Next.js 项目的 `public` 目录
3. 提交代码并重新部署

### 方法二：通过 API 路由

创建 `/workspace/projects/src/app/api/[...slug]/route.ts`：

```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await params;
  const fileName = slug.join('/');

  // 如果是微信校验文件
  if (fileName.startsWith('MP_verify_')) {
    return new NextResponse('your_verification_code', {
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }

  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
```

## 高级配置

### 1. 自定义分享

在 `pages/index/index.js` 中修改分享内容：

```javascript
onShareAppMessage() {
  return {
    title: '产品管理系统',
    path: '/pages/index/index',
    imageUrl: '/share-image.png'
  };
}
```

### 2. 添加小程序自定义导航栏

在 `app.json` 中配置：

```json
{
  "window": {
    "navigationStyle": "custom"
  }
}
```

### 3. 配置网络超时

在 `app.json` 中配置：

```json
{
  "networkTimeout": {
    "request": 60000,
    "downloadFile": 10000,
    "uploadFile": 60000,
    "connectSocket": 60000
  }
}
```

### 4. 添加权限配置

在 `app.json` 中配置：

```json
{
  "permission": {
    "scope.userLocation": {
      "desc": "你的位置信息将用于小程序定位"
    }
  }
}
```

## 常见问题

### 1. WebView 加载失败

**原因**：
- 业务域名未配置
- 域名没有 HTTPS
- 网络问题
- URL 格式错误

**解决方法**：
- 确保业务域名已正确配置
- 确保使用 HTTPS 协议
- 检查网络连接
- 验证 URL 格式

### 2. 无法配置业务域名

**原因**：
- 没有上传校验文件
- 校验文件内容不正确
- 域名未解析

**解决方法**：
- 将校验文件上传到项目根目录
- 确保校验文件内容正确
- 确保域名已正确解析到 Vercel

### 3. 小程序审核被拒绝

**原因**：
- WebView 内容不符合规范
- 业务域名未备案（企业小程序需要）
- 功能描述不清晰

**解决方法**：
- 确保 WebView 内容合规
- 企业小程序需完成域名备案
- 完善小程序功能描述

### 4. 性能问题

**原因**：
- WebView 页面过大
- 资源加载慢
- 网络不稳定

**解决方法**：
- 优化 Next.js 页面性能
- 使用 CDN 加速
- 添加加载提示

## 更新与维护

### 更新小程序

1. 修改代码
2. 在微信开发者工具中测试
3. 上传新版本
4. 提交审核
5. 发布上线

### 更新 Web 应用

1. 修改 Next.js 代码
2. 提交到 GitHub
3. Vercel 自动部署
4. 用户刷新即可看到更新

### 版本管理

- 小程序版本管理：通过微信开发者工具管理
- Web 应用版本管理：通过 Git 和 Vercel 自动部署

## 监控与日志

### 小程序监控

- 登录微信公众平台
- 查看"开发" → "运维中心" → "监控"
- 查看访问数据、错误日志等

### Web 应用监控

- 在 Vercel Dashboard 查看部署日志
- 使用 Vercel Analytics 查看访问数据
- 配置错误追踪（如 Sentry）

## 技术支持

- 微信小程序开发文档：https://developers.weixin.qq.com/miniprogram/dev/framework/
- WebView 组件文档：https://developers.weixin.qq.com/miniprogram/dev/component/web-view.html
- Vercel 文档：https://vercel.com/docs
