const {optimizePrompt,refinePrompt,generateImage}=require('../../utils/ai.js');
const SIZES={'1:1':'1024x1024','9:16':'720x1280','16:9':'1280x720','3:4':'960x1280','4:3':'1280x960'};
Page({data:{simple:'',prompt:'',style:'写实摄影',styles:['写实摄影','电影感','动漫','水彩','古风','赛博朋克','油画','极简'],ratio:'1:1',ratios:Object.keys(SIZES),optimizing:false,refining:false,generating:false,imageUrl:'',fromLib:'',refImage:'',refDataUrl:''},
 onShow(){const p=getApp().globalData.pendingPrompt;if(p){getApp().globalData.pendingPrompt=null;this.setData({prompt:p.prompt,ratio:SIZES[p.ratio]?p.ratio:'1:1',fromLib:p.title,imageUrl:''});wx.showToast({title:'已载入提示词，可直接生图',icon:'none'});}},
 onSimple(e){this.setData({simple:e.detail.value})},onPrompt(e){this.setData({prompt:e.detail.value})},
 pickStyle(e){this.setData({style:e.currentTarget.dataset.v})},pickRatio(e){this.setData({ratio:e.currentTarget.dataset.v})},
 async optimize(){const s=this.data.simple.trim();if(!s)return wx.showToast({title:'先写一句简单描述',icon:'none'});this.setData({optimizing:true});
  try{const t=await optimizePrompt(s,this.data.style);this.setData({prompt:t});}catch(err){console.error(err);wx.showModal({title:'优化失败',content:String(err&&err.message||err)+'。请确认云环境ID与模型已启用。',showCancel:false});}
  this.setData({optimizing:false});},
 async refine(){const cur=this.data.prompt.trim();if(!cur)return wx.showToast({title:'提示词框是空的，先生成或填写',icon:'none'});this.setData({refining:true});
  try{const t=await refinePrompt(cur,this.data.style);this.setData({prompt:t});wx.showToast({title:'已优化当前提示词',icon:'none'});}catch(err){console.error(err);wx.showModal({title:'优化失败',content:String(err&&err.message||err),showCancel:false});}
  this.setData({refining:false});},
 async generate(){const p=this.data.prompt.trim()||this.data.simple.trim();if(!p)return wx.showToast({title:'先描述或优化提示词',icon:'none'});this.setData({generating:true,imageUrl:''});
  try{const img=await generateImage(p,SIZES[this.data.ratio],this.data.refDataUrl||null);this.setData({imageUrl:img.url});
   const hist=wx.getStorageSync('works')||[];hist.unshift({url:img.url,prompt:p,ratio:this.data.ratio,time:Date.now()});wx.setStorageSync('works',hist.slice(0,50));
  }catch(err){console.error(err);wx.showModal({title:'生图失败',content:String(err&&err.message||err)+'。请确认基础库≥3.17.4、云环境ID正确、成长计划额度已到账。',showCancel:false});}
  this.setData({generating:false});},
 chooseRef(){wx.chooseMedia({count:1,mediaType:['image'],sizeType:['compressed'],sourceType:['album','camera'],success:r=>{const file=r.tempFiles[0];if(file.size>6*1024*1024)return wx.showToast({title:'参考图太大，换一张小点的',icon:'none'});const ext=(file.tempFilePath.split('.').pop()||'jpg').toLowerCase();const mime=ext==='png'?'image/png':'image/jpeg';wx.getFileSystemManager().readFile({filePath:file.tempFilePath,encoding:'base64',success:res=>this.setData({refImage:file.tempFilePath,refDataUrl:'data:'+mime+';base64,'+res.data}),fail:()=>wx.showToast({title:'读取参考图失败',icon:'none'})});}});},
 clearRef(){this.setData({refImage:'',refDataUrl:''});},
 preview(){if(this.data.imageUrl)wx.previewImage({urls:[this.data.imageUrl]});},
 async save(){if(!this.data.imageUrl)return;wx.showLoading({title:'保存中',mask:true});
  try{
   const cf=await wx.cloud.callFunction({name:'saveImage',data:{url:this.data.imageUrl}});
   const fileID=cf&&cf.result&&cf.result.fileID; if(!fileID) throw new Error((cf&&cf.result&&cf.result.error)||'云函数未返回文件');
   const dl=await wx.cloud.downloadFile({fileID});
   await new Promise((resolve,reject)=>wx.saveImageToPhotosAlbum({filePath:dl.tempFilePath,success:resolve,fail:reject}));
   wx.hideLoading(); wx.showToast({title:'已保存到相册'});
  }catch(err){wx.hideLoading(); console.error(err);
   const msg=String(err&&err.errMsg||err&&err.message||err);
   if(msg.includes('auth deny')||msg.includes('authorize')){wx.showModal({title:'需要相册权限',content:'请在设置里允许保存到相册',confirmText:'去设置',success:r=>{if(r.confirm)wx.openSetting();}});}
   else wx.showModal({title:'保存失败',content:msg+'。也可以点图片预览后长按保存。',showCancel:false});}}
});
