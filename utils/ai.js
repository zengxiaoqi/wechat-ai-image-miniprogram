const config=require('./config.js');
// AI优化提示词：混元文本模型（成长计划额度）
async function optimizePrompt(simple,style){
  const model=wx.cloud.extend.AI.createModel('cloudbase');
  const res=await model.generateText({model:config.TEXT_MODEL,messages:[
    {role:'system',content:'你是文生图提示词专家。把用户简单描述扩写成一条高质量中文生图提示词：包含主体、场景、光影、构图、画质细节。只输出提示词本身，不要解释，不要引号，200字以内。'},
    {role:'user',content:`描述：${simple}\n风格：${style||'写实摄影'}`}]});
  const text=(res&&res.choices&&res.choices[0]&&res.choices[0].message&&res.choices[0].message.content)||(res&&res.text)||'';
  if(!text.trim()) throw new Error('优化结果为空');
  return text.trim();
}
// 文生图：hy-image（成长计划10万张额度），图片URL有效12小时
async function generateImage(prompt,size){
  const model=wx.cloud.extend.AI.createModel({modelName:config.IMAGE_MODEL,modelPath:'cloudbase/wand/hunyuan-image/v35-generation',extractPath:'choices.0.delta.image'});
  const res=await model.generateText({model:config.IMAGE_MODEL,size:size||'1024x1024',messages:[{role:'user',content:[{type:'text',text:prompt}]}]});
  const img=res&&res.choices&&res.choices[0]&&res.choices[0].delta&&res.choices[0].delta.image;
  if(!img||!img.url) throw new Error('未返回图片');
  return img;
}
module.exports={optimizePrompt,generateImage};
