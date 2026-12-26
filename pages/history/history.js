Page({data:{works:[]},
 onShow(){this.setData({works:wx.getStorageSync('works')||[]});},
 saveWorks(works){wx.setStorageSync('works',works);this.setData({works});},
 preview(e){wx.previewImage({current:e.currentTarget.dataset.url,urls:this.data.works.map(w=>w.url)});},
 copy(e){wx.setClipboardData({data:e.currentTarget.dataset.p});},
 edit(e){const i=e.currentTarget.dataset.i;const w=this.data.works[i];if(!w)return;
  wx.showModal({title:'编辑提示词',editable:true,placeholderText:'输入新的提示词',content:w.prompt,success:r=>{
   if(r.confirm&&r.content&&r.content.trim()){const works=this.data.works.slice();works[i]={...w,prompt:r.content.trim()};this.saveWorks(works);wx.showToast({title:'已保存修改',icon:'none'});}}});},
 redo(e){const w=this.data.works[e.currentTarget.dataset.i];if(!w)return;
  getApp().globalData.pendingPrompt={prompt:w.prompt,ratio:w.ratio,title:'我的作品（重做）'};
  wx.switchTab({url:'/pages/create/create'});},
 async save(e){const w=this.data.works[e.currentTarget.dataset.i];if(!w)return;wx.showLoading({title:'保存中',mask:true});
  try{
   const cf=await wx.cloud.callFunction({name:'saveImage',data:{url:w.url}});
   const fileID=cf&&cf.result&&cf.result.fileID;if(!fileID)throw new Error((cf&&cf.result&&cf.result.error)||'云函数未返回文件');
   const dl=await wx.cloud.downloadFile({fileID});
   await new Promise((resolve,reject)=>wx.saveImageToPhotosAlbum({filePath:dl.tempFilePath,success:resolve,fail:reject}));
   wx.hideLoading();wx.showToast({title:'已保存到相册'});
  }catch(err){wx.hideLoading();const msg=String(err&&err.errMsg||err&&err.message||err);
   wx.showModal({title:'保存失败',content:msg+'。图片链接可能已过12小时有效期。',showCancel:false});}},
 del(e){const i=e.currentTarget.dataset.i;
  wx.showModal({title:'删除这条作品？',content:'只删本地记录，不删相册里已保存的图片',confirmText:'删除',confirmColor:'#f87171',success:r=>{
   if(r.confirm){const works=this.data.works.slice();works.splice(i,1);this.saveWorks(works);wx.showToast({title:'已删除',icon:'none'});}}});},
 clear(){wx.showModal({title:'清空作品记录？',content:'只清本地记录，不删相册',success:r=>{if(r.confirm){wx.removeStorageSync('works');this.setData({works:[]});}}});}});
