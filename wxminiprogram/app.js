// app.js
App({
  onLaunch() {
    // 小程序启动时执行
    console.log('小程序启动');

    // 检查登录状态
    this.checkLogin();
  },

  onShow() {
    // 小程序显示时执行
    console.log('小程序显示');
  },

  onHide() {
    // 小程序隐藏时执行
    console.log('小程序隐藏');
  },

  onError(error) {
    // 小程序出错时执行
    console.error('小程序错误:', error);
  },

  // 全局数据
  globalData: {
    userInfo: null,
    webviewUrl: 'https://your-app.vercel.app', // 替换为你的 Vercel 部署地址
  },

  // 检查登录状态
  checkLogin() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.globalData.userInfo = userInfo;
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  },

  // 更新WebView URL
  updateWebviewUrl(url) {
    this.globalData.webviewUrl = url;
    wx.setStorageSync('webviewUrl', url);
  },

  // 获取WebView URL
  getWebviewUrl() {
    // 优先从本地存储读取
    try {
      const url = wx.getStorageSync('webviewUrl');
      if (url) {
        this.globalData.webviewUrl = url;
      }
    } catch (error) {
      console.error('获取WebView URL失败:', error);
    }

    return this.globalData.webviewUrl;
  }
});
