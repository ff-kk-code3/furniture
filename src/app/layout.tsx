import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';
import './wechat-optimization.css';

export const metadata: Metadata = {
  title: {
    default: '产品管理系统',
    template: '%s | 产品管理系统',
  },
  description: '专业的产品管理工具，支持产品展示、搜索、批量导入导出和标签管理',
  keywords: [
    '产品管理',
    '库存管理',
    '报价系统',
    'Excel导入导出',
    '标签分类',
  ],
  authors: [{ name: '产品管理系统' }],
  generator: 'Product Management System',
  openGraph: {
    title: '产品管理系统',
    description: '专业的产品管理工具，支持产品展示、搜索、批量导入导出和标签管理',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  // 微信分享配置
  other: {
    'weixin:title': '产品管理系统',
    'weixin:description': '专业的产品管理工具，支持产品展示、搜索、批量导入导出和标签管理',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
