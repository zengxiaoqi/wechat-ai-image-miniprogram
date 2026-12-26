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
async function generateImage(prompt,size,refDataUrl){
  const model=wx.cloud.extend.AI.createModel({modelName:config.IMAGE_MODEL,modelPath:'cloudbase/wand/hunyuan-image/v35-generation',extractPath:'choices.0.delta.image'});
  const res=await model.generateText({model:config.IMAGE_MODEL,size:size||'1024x1024',footnote:' ',messages:[{role:'user',content:refDataUrl?[{type:'text',text:prompt},{type:'image_url',image_url:{url:refDataUrl}}]:[{type:'text',text:prompt}]}]});
  const img=res&&res.choices&&res.choices[0]&&res.choices[0].delta&&res.choices[0].delta.image;
  if(!img||!img.url) throw new Error('未返回图片');
  return img;
}
// 二次优化已生成的提示词：保留原意；视频提示词转静态图片提示词；长输入截断+空结果重试
async function refinePrompt(current,style){
  const model=wx.cloud.extend.AI.createModel('cloudbase');
  const ask=async(text)=>{
    const res=await model.generateText({model:config.TEXT_MODEL,messages:[
      {role:'system',content:'你是文生图提示词专家。把用户给的提示词改写成一条静态图片生图提示词：保留主体、场景、人物长相和原意；如果原提示词是视频提示词，删掉时长、帧率、镜头运动、动作过程，只取最有代表性的一帧画面；补齐光影、构图、材质与画质细节，删重复矛盾描述。只输出提示词本身，不要解释，不要引号，250字以内。'},
      {role:'user',content:`原提示词：${text}\n风格：${style||'写实摄影'}`}]});
    const c=res&&res.choices&&res.choices[0];
    return ((c&&c.message&&c.message.content)||(c&&c.delta&&c.delta.content)||(res&&res.text)||'').trim();
  };
  let text=await ask(String(current).slice(0,1200));
  if(!text) text=await ask(String(current).slice(0,500));
  if(!text) throw new Error('优化结果为空，请再点一次');
  return text;
}
module.exports={optimizePrompt,refinePrompt,generateImage};
