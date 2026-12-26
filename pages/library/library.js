const ALL=require('../../data/prompts.js');
Page({data:{kw:'',kind:'image',topic:'全部',topics:['全部'],list:[],total:ALL.length},
 onLoad(){const ts=['全部',...new Set(ALL.map(i=>i.topic))];this.setData({topics:ts});this.filter();},
 onKw(e){this.setData({kw:e.detail.value});this.filter();},
 pickKind(e){this.setData({kind:e.currentTarget.dataset.v});this.filter();},
 pickTopic(e){this.setData({topic:e.currentTarget.dataset.v});this.filter();},
 filter(){const{kw,topic,kind}=this.data;const k=kw.trim().toLowerCase();
  const list=ALL.filter(i=>(kind==='all'||i.kind===kind)&&(topic==='全部'||i.topic===topic)&&(!k||i.title.toLowerCase().includes(k)||i.prompt.toLowerCase().includes(k)||i.tags.join(' ').toLowerCase().includes(k)));
  this.setData({list});},
 use(e){const item=ALL.find(i=>i.slug===e.currentTarget.dataset.slug);if(!item)return;
  getApp().globalData.pendingPrompt=item;wx.switchTab({url:'/pages/create/create'});}
});
