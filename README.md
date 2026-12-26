# AI 文生图小程序（微信小程序成长计划）

用微信「小程序成长计划」免费额度做文生图：混元文本模型优化提示词 + 混元生图模型出图。
成长计划二期（报名至 2026-12-31）：**10 亿 Token + 10 万张生图**，申请成功起 6 个月有效，个人主体也能参加。

![功能](https://img.shields.io/badge/功能-文生图%20%2F%20图生图%20%2F%20提示词库-orange)

## 功能

- **一句话描述 → AI 优化提示词**（可编辑，优化按钮在输入框内）
- **已生成提示词二次优化**（视频提示词自动转静态图片提示词）
- **文生图 / 图生图**（选参考图），5 种画幅，8 种风格
- **提示词库 132 条**：图片提示词 12 条 + 视频转图片 120 条，搜索/专题筛选，点选载入
- **保存到相册**（云函数转存云存储，绕开 downloadFile 域名白名单）
- **我的作品**：编辑提示词、载入重做、复制、保存、删除

提示词数据来源：[museaigen/awesome-muse-prompts](https://github.com/museaigen/awesome-muse-prompts)（MIT）

## 给 AI Agent 一键使用（复制即用）

把下面这段话整段发给你的 AI Agent（Muse、Cursor、Codex、WorkBuddy 等能操作电脑/文件的 Agent 都行），它会自己克隆、配置、部署，你只需要在它问的时候给 AppID 和云环境 ID，最后扫码预览：

```text
帮我把这个开源小程序跑起来：https://github.com/zengxiaoqi/wechat-ai-image-miniprogram
要求：
1. 先克隆仓库到本地，不要改功能代码。
2. 问我要两个值：报名了微信小程序成长计划的那个小程序的 AppID、云开发环境完整 ID（形如 cloud1-xxxxxx）。我没领额度的话，先带我去 mp.weixin.qq.com → 行业能力 → 小程序成长计划 报名领取（10亿Token+10万张生图，2026-12-31截止）。
3. 把 AppID 写进 project.config.json 的 appid，把云环境完整 ID 写进 utils/config.js 的 ENV_ID；确认 libVersion >= 3.17.4、cloudfunctionRoot 为 cloudfunctions/。
4. 定位微信开发者工具的 cli（Windows 常见在 D:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat，macOS 在 /Applications/wechatwebdevtools.app/Contents/MacOS/cli），先 cli islogin 确认已登录，没登录就生成登录二维码给我扫。
5. 部署保存图片云函数：cli cloud functions deploy --env <云环境完整ID> --names saveImage --remote-npm-install --project <项目目录>；如果报函数 Creating 状态，等一会儿重试一次。
6. 生成真机预览码：cli preview --project <项目目录> --qr-format image --qr-output <项目目录>/preview-qr.png，把二维码图片发给我扫。
7. 全程不要提交审核、不要发布、不要覆盖我线上已有的小程序；不要把我的真实 AppID 和云环境 ID 提交到任何公开仓库。
完成后告诉我：预览码在哪、云函数部署是否成功、我扫码后该测什么。
```

Agent 注意事项（仓库根目录的 `AGENTS.md` 里也写了同一套规则，Agent 克隆后会自动读到）：

- 额度绑在正式小程序上，测试号/touristappid 扣不了成长计划额度，必须用报名小程序的 AppID。
- 文本模型用 `hy4-flash`（旧 `hy3` 已下线），生图模型 `hy-image-v3.5-preview`，不要乱改模型名。
- 保存相册走 `saveImage` 云函数转存，不要改回 `wx.downloadFile` 直下图片 URL（域名不在白名单会失败）。
- 开发者工具 CLI 卡住（IDE 端口超时）时，杀掉开发者工具进程后用 `cli open --project <目录>` 重启，再查 `cli islogin`。

## 第一步：领取成长计划额度

1. 有一个小程序账号（没有就去 [mp.weixin.qq.com](https://mp.weixin.qq.com) 注册个人小程序，实名微信即可，不用营业执照、不用 300 元认证）。
2. 登录公众平台，左侧 **行业能力 → 小程序成长计划 → 参与计划**，填介绍、勾使用须知。
3. 按提示一键创建/关联腾讯云账号，新建云开发环境（名字随意，如 `cloud1`）。
4. 报名成功即到账：10 亿 Token + 10 万张生图，挂在该云环境下，6 个月有效。一个小程序账号只能参加一次。

## 第二步：导入本项目

1. 安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)，微信扫码登录。
2. 克隆或下载本仓库，开发者工具 → 导入项目 → 选择本文件夹。
3. AppID 填**你报名成长计划的那个小程序**的 AppID（公众平台 → 开发管理 → 开发设置）。额度绑在正式小程序上，测试号扣不了。
4. 基础库选 **3.17.4 或更高**（详情 → 本地设置），生图接口要求。
5. 打开 `utils/config.js`，把 `ENV_ID` 改成你的云环境**完整 ID**（云开发控制台顶部可见，形如 `cloud1-xxxxxx`）。
6. 部署保存图片云函数：开发者工具里右键 `cloudfunctions/saveImage` → 上传并部署（云端安装依赖）；或命令行 `cli cloud functions deploy --env <环境ID> --names saveImage --remote-npm-install`。
7. 编译 → 真机预览扫码：写一句话 → 点框内「优化」→ 生成图片。

## 模型说明

- 文本：`hy4-flash`（可抵扣成长计划额度；旧 `hy3` 已下线）。可抵扣的还有 `hy4`、`deepseek-v4.1-flash` 等，改 `utils/config.js` 的 `TEXT_MODEL`。
- 生图：`hy-image-v3.5-preview`，图片 URL 12 小时有效，喜欢及时保存。
- 额度只能在小程序基础库 / 小程序调用的云函数 / 云开发控制台三类来源使用，**不是通用 API Key**，转外部调用不扣免费额度且有封号风险。

## 注意

- 本项目未提交审核；要正式发布需走类目与审核（个人主体注意 AI 类目限制），先自用体验版即可。
- 已有小程序在用的，不要直接覆盖发布；先预览/体验版测试，或新建独立小程序。
- 生成图片带「AI 生成」标识是平台要求，正式发布请保留。

## License

MIT
