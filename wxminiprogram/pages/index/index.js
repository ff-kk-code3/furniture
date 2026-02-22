// pages/index/index.js
const app = getApp();

Page({
  data: {
    webviewUrl: '',
    loading: true,
    error: false,
    errorMessage: '',
    showConfig: false,
    configUrl: ''
  },

  onLoad(options) {
    console.log('页面加载', options);

    // 获取URL参数
    const url = options.url;
    if (url) {
      app.updateWebviewUrl(decodeURIComponent(url));
    }

    // 加载WebView URL
    this.loadWebviewUrl();
  },

  onReady() {
    console.log('页面渲染完成');
  },

  onShow() {
    console.log('页面显示');
  },

  onHide() {
    console.log('页面隐藏');
  },

  onUnload() {
    console.log('页面卸载');
  },

  // 加载WebView URL
  loadWebviewUrl() {
    this.setData({ loading: true, error: false });

    try {
      const url = app.getWebviewUrl();

      if (!url || url === 'https://your-app.vercel.app') {
        // 默认URL未配置，显示配置提示
        this.setData({
          loading: false,
          error: true,
          errorMessage: '请先配置WebView访问地址',
          configUrl: url || ''
        });
        return;
      }

      // 验证URL格式
      if (!this.isValidUrl(url)) {
        this.setData({
          loading: false,
          error: true,
          errorMessage: 'URL格式不正确',
          configUrl: url
        });
        return;
      }

      this.setData({
        webviewUrl: url,
        loading: false
      });

      console.log('WebView URL:', url);

    } catch (error) {
      console.error('加载WebView URL失败:', error);
      this.setData({
        loading: false,
        error: true,
        errorMessage: '加载失败，请重试'
      });
    }
  },

  // 验证URL格式
  isValidUrl(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (error) {
      return false;
    }
  },

  // WebView加载完成
  onWebviewLoad() {
    console.log('WebView加载完成');
    this.setData({ loading: false });
  },

  // WebView加载失败
  onWebviewError(e) {
    console.error('WebView加载失败:', e);
    this.setData({
      loading: false,
      error: true,
      errorMessage: '页面加载失败，请检查网络连接'
    });
  },

  // 重新加载
  handleReload() {
    this.loadWebviewUrl();
  },

  // 显示配置弹窗
  showConfigModal() {
    this.setData({
      showConfig: true,
      configUrl: app.getWebviewUrl()
    });
  },

  // 隐藏配置弹窗
  hideConfigModal() {
    this.setData({
      showConfig: false
    });
  },

  // 配置URL输入
  handleConfigInput(e) {
    this.setData({
      configUrl: e.detail.value
    });
  },

  // 保存配置
  handleSaveConfig() {
    const url = this.data.configUrl.trim();

    if (!url) {
      wx.showToast({
        title: '请输入URL',
        icon: 'none'
      });
      return;
    }

    if (!this.isValidUrl(url)) {
      wx.showToast({
        title: 'URL格式不正确',
        icon: 'none'
      });
      return;
    }

    // 保存URL
    app.updateWebviewUrl(url);

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    // 隐藏配置弹窗
    this.hideConfigModal();

    // 重新加载
    this.loadWebviewUrl();
  },

  // 取消配置
  handleCancelConfig() {
    this.hideConfigModal();
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '产品管理系统',
      path: '/pages/index/index',
      imageUrl: '/share-image.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '产品管理系统',
      imageUrl: '/share-image.png'
    };
  }
});
