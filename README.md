# 更好的小黑盒

用于优化小黑盒网页社区浏览体验的浏览器扩展，主要增强信息流、评论预览、顶部导航、内容过滤和 AI 总结。

[下载最新版本](https://github.com/k1m0206/better-XiaoHeiHe/releases/latest) · [查看更新日志](CHANGELOG.md)

## 主要功能

### 信息流与详情页

- 在社区首页、话题页、个人主页、收藏页和搜索页的信息流右侧展示评论预览。
- 在站内收藏页或顶部收藏弹层，点击帖子右上角带减号的书签即可取消收藏。操作失败时保留帖子并提示原因。
- 可在通用设置中统一调整信息流和帖子详情页“帖子 + 评论区”的浏览器宽度占比，以及帖子与评论区的内部宽度比例。
- 评论预览高度跟随帖子内容，评论较多时在预览区域内滚动，不额外撑高信息流。
- 帖子底部显示发布时间，并支持直接点赞帖子。
- 支持评论图片、楼中楼回复、用户等级、作者标识、发布时间、IP 属地和点赞数展示。
- 支持在评论预览中直接发布主评论、回复评论、插入小黑盒表情以及点赞评论。
- 评论支持“默认”“最新”“作者优先”三种排序方式。
- 帖子详情页使用左右分栏布局，并在右侧提供评论排序和“屏蔽 CY”工具栏。
- 帖子图片支持大图预览、多图切换、滚轮缩放和放大后拖动查看。
- 帖子详情页把“返回”“AI 总结”“复制链接”三个操作移到顶部搜索框左侧，页面内不再保留重复入口。

### 顶部导航

- 全站隐藏导航栏的「下载 APP」和「下载 PC 版」，保留发布与用户菜单。
- 提供全局搜索框，并读取 `website:bbs-search-history` 展示搜索历史。
- 搜索框支持历史筛选、点击历史项搜索，以及保存新搜索关键词。
- 提供回复消息和点赞消息入口，支持分页加载。
- 顶部收藏弹层自动加载前五页（最多 100 条），支持搜索、继续下滑加载和直接取消收藏。可从弹层跳转到站内收藏页。
- 提供浏览历史入口，按最近浏览时间倒序展示打开过的帖子；历史只保存在本地，可一键清空。
- 从浏览历史和收藏列表打开的帖子使用新标签页，不替换当前页面。
- 将“小黑盒加速器”“黑盒语音”“黑盒工坊”“开放平台”“加入我们”收纳到“更多”二级菜单。
- 将社区左侧目录折叠到顶部菜单，点击页面其他区域可关闭。
- 点击扩展图标会打开小黑盒社区首页。

### 热搜

- 社区首页和搜索页左侧提供悬浮的黑盒热搜入口。
- 支持展开、收回、榜单切换和点击外部关闭。
- 原生热搜不可用时，会通过搜索欢迎页接口加载备用热搜数据。
- 热搜展开页底部和通用设置均可永久关闭热搜，并可从通用设置恢复显示。

### 内容过滤

- 支持分别管理帖子和评论屏蔽关键词。
- 帖子关键词可匹配标题、正文、分区、话题和话题入口。
- 支持单独屏蔽视频帖子。
- 支持按用户等级过滤评论。
- 支持屏蔽插眼/CY 评论。
- 支持在分区或话题标签上右键，快速添加帖子屏蔽关键词。
- 本地记录每个屏蔽关键词的生效次数。

### AI 总结

- 信息流帖子和帖子详情页均可使用 AI 总结。
- 支持继续追问、重新总结、表情渲染和耗时展示。
- 支持以下接口类型：
  - OpenAI Compatible
  - OpenAI Responses
  - Anthropic
  - Gemini
- 在「设置 → AI 总结 → 接入配置」中填写服务商、Base URL 和 API Key，点击「保存配置」，然后在同一面板中拉取或填写模型并测试连通。内嵌表单无法加载时，可从扩展选项页配置。
- 已有配置可直接沿用。密钥留空会保留原值，勾选清除后保存可删除密钥。更换服务地址时需要重新填写密钥或明确清除。

## 支持页面

扩展匹配 `https://xiaoheihe.cn/*` 和 `https://www.xiaoheihe.cn/*`。隐藏下载入口适用于全站，社区布局和评论预览适用于以下路径及其子路径。

```text
https://www.xiaoheihe.cn/app/bbs
https://www.xiaoheihe.cn/app/topic/link
https://www.xiaoheihe.cn/app/user/profile
https://www.xiaoheihe.cn/app/user/favour
https://www.xiaoheihe.cn/app/search
```

## 安装调试

1. 打开 Chrome 或 Edge 的扩展管理页面。
2. 开启“开发者模式”。
3. 点击“加载解压缩的扩展程序”。
4. 选择本项目根目录。
5. 打开小黑盒社区页面进行测试。

修改代码后，需要在扩展管理页面重新加载扩展，并刷新小黑盒页面。

## 开发说明

### 模块与入口

以下文件是生成后的扩展入口，不应直接修改：

```text
src/content.js
src/background.js
src/ai-bridge.js
```

日常开发应修改对应模块目录：

```text
src/content/
src/background/
src/ai-bridge/
src/shared/
```

社区样式位于 `src/content/styles/`。构建按文件名的数字前缀顺序拼接 CSS 模板，并保留类名变量插值。`src/global.css` 由浏览器直接加载。构建需要 PowerShell 和支持现代 JS 语法的 Node.js，生成后会自动检查入口脚本语法。

使用以下命令重新生成入口。

```powershell
.\scripts\build-source-bundles.ps1
```

评论发送和个人动态的离线回归测试（需要 Node.js，不会发送网络请求）：

```powershell
node --test scripts/test-comment-create.cjs scripts/test-profile-events-feed.cjs
```

### 打包

生成 Chrome/Edge 上传包：

```powershell
.\scripts\build-extension.ps1
```

输出文件：

```text
dist/better-XiaoHeiHe.zip
```

生成 Firefox 测试包和 AMO 上传包：

```powershell
.\scripts\build-firefox.ps1
```

输出文件：

```text
build/better-xiaoheihe-firefox-v*.xpi
dist/better-XiaoHeiHe-firefox-v*.zip
```

Firefox 本地调试与签名说明见 `FIREFOX_ADAPTATION.md`。

商店资料和隐私说明见：

- `CHROME_STORE.md`
- `PRIVACY.md`

## 项目结构

```text
better-XiaoHeiHe/
  _locales/               本地化文案
  assets/                 图标等静态资源
  doc/                    小黑盒接口说明
  scripts/                构建与打包脚本
  src/
    ai-bridge/            页面与扩展之间的 AI 设置桥接
    background/           后台请求和 AI 服务
    content/              页面布局、信息流、评论和顶部导航
      styles/             按顺序拼接的社区样式模板
    global.css            全站导航样式
    options/              AI 服务商和密钥配置页面
    shared/               前后台共享常量与归一化逻辑
    ai-bridge.js           生成入口
    background.js          生成入口
    content.js             生成入口
  manifest.json
```

## 数据与接口

评论、消息、收藏、表情和信息流数据来自小黑盒网页接口，主要包括：

```text
GET  /bbs/app/link/tree
GET  /bbs/app/comment/sub/comments
GET  /bbs/app/api/emojis/list
GET  /bbs/app/user/message
GET  /bbs/app/feeds
GET  /bbs/web/profile/favours
POST /bbs/app/link/favour
POST /bbs/app/comment/support
POST /bbs/app/profile/award/link
POST /bbs/app/comment/create
```

收藏弹层通过 `/bbs/web/profile/favours` 分页读取帖子，最多缓存 240 条。取消收藏通过 `/bbs/app/link/favour` 提交，服务端确认成功后，同一标签页的收藏列表和弹层同步更新。详见[取消收藏接口](doc/取消收藏.md)。收藏夹分组、CY 收藏和创建收藏夹暂未接入。

评论创建接口使用 `https://api.xiaoheihe.cn/bbs/app/comment/create`，通过当前网页登录 Cookie 鉴权，并在 URL 中携带当前用户的 `heybox_id`。

扩展会复用页面请求中已经出现的网页环境参数，并按请求实时生成 `hkey`、`_time`、`nonce`；评论创建接口使用版本 16 的 `_rnd` 附加签名和 `web_version=3.0`。修改接口参数或签名逻辑时，应同步更新对应代码注释和 `doc/` 中的接口文档。

评论列表和楼中楼查询会优先尝试去除个人标识的请求；失败时回退到当前网页登录态。扩展不会临时移除或修改浏览器中的小黑盒登录 Cookie。

点赞、评论、回复和消息查询依赖当前小黑盒网页登录状态。

## AI 数据说明

- AI 总结使用用户自行配置的 AI 服务商。
- API Key 保存在扩展本地存储中。
- 生成总结时，帖子正文、图片链接和相关评论会发送给所选 AI 服务商。
- 插件不会保存用户 Cookie、`user_pkey`、`x_xhh_tokenid` 等登录令牌。

详细隐私说明请阅读 `PRIVACY.md`。

## 注意事项

- 小黑盒网页结构或接口发生变化时，扩展可能需要重新适配。
- 未配置 AI 服务时，普通的信息流、评论预览、搜索、热搜和过滤功能仍可使用。
