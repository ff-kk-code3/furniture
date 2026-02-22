'use client';

import { useEffect, useState } from 'react';

interface WechatConfig {
  appId: string;
  timestamp: number;
  nonceStr: string;
  signature: string;
}

declare global {
  interface Window {
    wx: any;
  }
}

interface ShareConfig {
  title?: string;
  desc?: string;
  link?: string;
  imgUrl?: string;
}

export function useWechatShare(shareConfig: ShareConfig = {}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // 检测是否在微信环境
    const isWechat = /micromessenger/i.test(navigator.userAgent);
    if (!isWechat) {
      return;
    }

    // 加载微信JSSDK
    loadWechatSDK();
  }, []);

  const loadWechatSDK = async () => {
    if (typeof window === 'undefined') return;

    // 如果已经加载过，直接返回
    if (window.wx) {
      setIsLoaded(true);
      initWechatSDK();
      return;
    }

    // 动态加载微信JSSDK
    const script = document.createElement('script');
    script.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js';
    script.async = true;
    script.onload = () => {
      setIsLoaded(true);
      initWechatSDK();
    };
    document.head.appendChild(script);
  };

  const initWechatSDK = async () => {
    try {
      // 获取当前页面URL
      const url = window.location.href.split('#')[0];

      // 调用后端API获取微信签名
      const response = await fetch('/api/wechat/signature', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        console.error('获取微信签名失败');
        return;
      }

      const data = await response.json();

      // 配置微信JSSDK
      window.wx.config({
        debug: process.env.NODE_ENV === 'development',
        appId: data.appId,
        timestamp: data.timestamp,
        nonceStr: data.nonceStr,
        signature: data.signature,
        jsApiList: [
          'updateAppMessageShareData', // 分享给朋友
          'updateTimelineShareData', // 分享到朋友圈
          'onMenuShareAppMessage', // 分享给朋友（旧版）
          'onMenuShareTimeline', // 分享到朋友圈（旧版）
        ],
      });

      // 配置分享内容
      window.wx.ready(() => {
        const shareData = {
          title: shareConfig.title || '产品管理系统',
          desc: shareConfig.desc || '专业的产品管理工具，支持产品展示、搜索、批量导入导出和标签管理',
          link: shareConfig.link || window.location.href,
          imgUrl: shareConfig.imgUrl || '/og-image.png',
        };

        // 新版分享接口
        window.wx.updateAppMessageShareData({
          ...shareData,
          success: () => {
            console.log('分享给朋友配置成功');
          },
          cancel: () => {
            console.log('取消分享给朋友');
          },
        });

        window.wx.updateTimelineShareData({
          ...shareData,
          success: () => {
            console.log('分享到朋友圈配置成功');
          },
          cancel: () => {
            console.log('取消分享到朋友圈');
          },
        });

        // 旧版分享接口（兼容性）
        window.wx.onMenuShareAppMessage({
          ...shareData,
          success: () => {
            console.log('分享给朋友配置成功（旧版）');
          },
        });

        window.wx.onMenuShareTimeline({
          ...shareData,
          success: () => {
            console.log('分享到朋友圈配置成功（旧版）');
          },
        });
      });

      window.wx.error((res: any) => {
        console.error('微信JSSDK配置失败:', res);
      });
    } catch (error) {
      console.error('初始化微信JSSDK失败:', error);
    }
  };

  const updateShare = (config: ShareConfig) => {
    if (isLoaded && window.wx && window.wx.ready) {
      const shareData = {
        title: config.title || shareConfig.title || '产品管理系统',
        desc: config.desc || shareConfig.desc || '专业的产品管理工具，支持产品展示、搜索、批量导入导出和标签管理',
        link: config.link || shareConfig.link || window.location.href,
        imgUrl: config.imgUrl || shareConfig.imgUrl || '/og-image.png',
      };

      window.wx.updateAppMessageShareData(shareData);
      window.wx.updateTimelineShareData(shareData);
    }
  };

  return { isLoaded, updateShare };
}
