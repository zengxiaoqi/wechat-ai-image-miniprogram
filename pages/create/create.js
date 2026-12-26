const {optimizePrompt,generateImage}=require('../../utils/ai.js');
const SIZES={'1:1':'1024x1024','9:16':'720x1280','16:9':'1280x720','3:4':'960x1280','4:3':'1280x960'};
Page({data:{simple:'',prompt:'',style:'写实摄影',styles:['写实摄影','电影感','动漫','水彩','古风','赛博朋克','油画','极简'],ratio:'1:1',ratios:Object.keys(SIZES),optimizing:false,generating:false,imageUrl:'',fromLib:''},
 onShow(){const p=getApp().globalData.pendingPrompt;if(p){getApp().globalData.pendingPrompt=null;this.setData({prompt:p.prompt,ratio:SIZES[p.ratio]?p.ratio:'1:1',fromLib:p.title,imageUrl:''});wx.showToast({title:'已载入提示词，可直接生图',icon:'none'});}},
 onSimple(e){this.setData({simple:e.detail.value})},onPrompt(e){this.setData({prompt:e.detail.value})},
 pickStyle(e){this.setData({style:e.currentTarget.dataset.v})},pickRatio(e){this.setData({ratio:e.currentTarget.dataset.v})},
 async optimize(){const s=this.data.simple.trim();if(!s)return wx.showToast({title:'先写一句简单描述',icon:'none'});this.setData({optimizing:true});
  try{const t=await optimizePrompt(s,this.data.style);this.setData({prompt:t});}catch(err){console.error(err);wx.showModal({title:'优化失败',content:String(err&&err.message||err)+'。请确认云环境ID与模型已启用。',showCancel:false});}
  this.setData({optimizing:false});},
 async generate(){const p=this.data.prompt.trim()||this.data.simple.trim();if(!p)return wx.showToast({title:'先描述或优化提示词',icon:'none'});this.setData({generating:true,imageUrl:''});
  try{const img=await generateImage(p,SIZES[this.data.ratio]);this.setData({imageUrl:img.url});
   const hist=wx.getStorageSync('works')||[];hist.unshift({url:img.url,prompt:p,ratio:this.data.ratio,time:Date.now()});wx.setStorageSync('works',hist.slice(0,50));
  }catch(err){console.error(err);wx.showModal({title:'生图失败',content:String(err&&err.message||err)+'。请确认基础库≥3.17.4、云环境ID正确、成长计划额度已到账。',showCancel:false});}
  this.setData({generating:false});},
 preview(){if(this.data.imageUrl)wx.previewImage({urls:[this.data.imageUrl]});},
 save(){if(!this.data.imageUrl)return;wx.showLoading({title:'保存中'});
  wx.downloadFile({url:this.data.imageUrl,success:r=>{wx.saveImageToPhotosAlbum({filePath:r.tempFilePath,success:()=>wx.showToast({title:'已保存到相册'}),fail:()=>wx.showToast({title:'保存失败，检查相册权限',icon:'none'})});},fail:()=>wx.showToast({title:'下载失败，长按预览保存',icon:'none'}),complete:()=>wx.hideLoading()});}
});
