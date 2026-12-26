Page({data:{works:[]},onShow(){this.setData({works:wx.getStorageSync('works')||[]});},
 preview(e){wx.previewImage({current:e.currentTarget.dataset.url,urls:this.data.works.map(w=>w.url)});},
 copy(e){wx.setClipboardData({data:e.currentTarget.dataset.p});},
 clear(){wx.showModal({title:'清空作品记录？',content:'只清本地记录，不删相册',success:r=>{if(r.confirm){wx.removeStorageSync('works');this.setData({works:[]});}}});}});
