# AGENTS.md — 给 AI Agent 的操作规则

本仓库是微信文生图小程序（小程序成长计划额度）。Agent 帮用户部署时遵守：

## 部署流程
1. 向用户要两个值：报名成长计划的小程序 AppID、云开发环境完整 ID（形如 cloud1-xxxxxx）。用户没领额度时，先引导去 mp.weixin.qq.com → 行业能力 → 小程序成长计划 报名（10亿Token+10万张生图，2026-12-31截止，个人主体可参加）。
2. AppID 写 `project.config.json` 的 `appid`，环境完整 ID 写 `utils/config.js` 的 `ENV_ID`。确认 `libVersion >= 3.17.4`、`cloudfunctionRoot: "cloudfunctions/"`。
3. 定位微信开发者工具 cli（Windows: `D:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat`；macOS: `/Applications/wechatwebdevtools.app/Contents/MacOS/cli`）。先 `cli islogin`，未登录生成登录二维码给用户扫，不要让用户把密码发到聊天里。
4. 部署云函数：`cli cloud functions deploy --env <ENV_ID> --names saveImage --remote-npm-install --project <项目目录>`。报 Creating 状态就等一会儿重试。
5. 生成预览码：`cli preview --project <项目目录> --qr-format image --qr-output <项目目录>/preview-qr.png`，把二维码发给用户扫码真机测试。

## 红线
- 不提交审核、不发布、不覆盖用户线上已有小程序，除非用户明确要求。
- 真实 AppID / 云环境 ID 只写本地副本，绝不提交到公开仓库。
- 额度只能小程序内调用，不要试图把额度转成外部 API。

## 已知坑
- 测试号/touristappid 扣不了成长计划额度，必须正式 AppID。
- 文本模型 `hy4-flash`（hy3 已下线），生图 `hy-image-v3.5-preview`，别改模型名。
- 保存相册走 saveImage 云函数转存，不要改回 wx.downloadFile 直下（域名白名单问题）。
- CLI 报 IDE 端口超时：杀开发者工具进程 → `cli open --project <目录>` → 再 `cli islogin`。
- 生成图片 URL 12 小时有效。
