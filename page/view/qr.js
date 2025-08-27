var QR = require("../../util/js/qrcode.js")
Page({
  data: {
    qrImagePath: ''
  },
  onLoad:function(options){
    var that = this;
    /**
     * 将ID渲染到页面内。
     */
    that.setData({
      id:options.id,
      username:options.username,
      name:options.name,
      desc:options.desc
    })
    // 本地生成二维码
    that.generateLocalQRCode();
  },

  // 本地生成二维码的方法
  generateLocalQRCode: function() {
    var that = this;
    // 构建otpauth URL格式的字符串
    var otpauthUrl = "otpauth://totp/" + encodeURIComponent(that.data.name) + ":" + encodeURIComponent(that.data.username) + "?secret=" + that.data.id + "&issuer=" + encodeURIComponent(that.data.name);
    
    // 设置canvas大小
    var size = that.setCanvasSize();
    // 生成二维码
    that.createQrCode(otpauthUrl, "qrCanvas", size.w, size.h);
  },

  // 设置canvas大小
  setCanvasSize: function () {
    var size = {};
    try {
      var res = wx.getSystemInfoSync();
      var scale = 750 / 600;
      var width = res.windowWidth / scale;
      var height = width;
      size.w = width;
      size.h = height;
    } catch (e) {
      // 默认大小
      size.w = 200;
      size.h = 200;
    }
    return size;
  },

  // 创建二维码
  createQrCode: function (url, canvasId, cavW, cavH) {
    QR.qrApi.draw(url, canvasId, cavW, cavH);
    var that = this;
    // 延迟获取图片路径
    var st = setTimeout(function () {
      that.canvasToTempImage();
      clearTimeout(st);
    }, 1000);
  },

  // 获取临时图片路径
  canvasToTempImage: function () {
    var that = this;
    wx.canvasToTempFilePath({
      canvasId: 'qrCanvas',
      success: function (res) {
        that.setData({
          qrImagePath: res.tempFilePath
        });
      },
      fail: function (res) {
        console.log('生成二维码图片失败:', res);
      }
    });
  },

  /**
   * 预览函数，使用本地生成的二维码图片
   */
  previewImg:function(e){
    if (this.data.qrImagePath) {
      wx.previewImage({
        current: this.data.qrImagePath,
        urls: [this.data.qrImagePath]
      })
    } else {
      wx.showToast({
        title: "二维码生成中，请稍候",
        icon: "none"
      })
    }
  },
  alertInfo:function(e){
    wx.showToast({
      title:"长按预览图片并保存",
      icon:"success"
    })
  }

})