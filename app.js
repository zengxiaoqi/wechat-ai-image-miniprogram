const config=require('./utils/config.js');
App({onLaunch(){ if(!wx.cloud){wx.showToast({title:'基础库过低，请升级微信',icon:'none'});return;} wx.cloud.init({env:config.ENV_ID,traceUser:true}); },globalData:{pendingPrompt:null}});
