# 更好的小黑盒

在小黑盒网页版，**左边看帖子，右边看评论**。刷信息流时就能展开楼中楼、点赞和回复，评论再多也只在右侧滚动。日常浏览无需配置 AI。

**[下载 Chrome / Edge 版](https://github.com/k1m0206/better-XiaoHeiHe/releases/latest/download/better-XiaoHeiHe.zip)** · [Firefox 下载与安装](#firefox) · [更新日志](CHANGELOG.md) · [反馈问题](https://github.com/k1m0206/better-XiaoHeiHe/issues)

![收藏页双栏布局示例，左侧是帖子和取消收藏按钮，右侧可切换评论排序、屏蔽 CY 和回复评论](doc/images/feed-preview.png)

*图中为示例帖子和评论。默认帖子占 60%，评论区占 40%，可在「设置 → 通用」中调整。*

## 安装与升级

### Chrome / Edge

1. 下载上方的 **`better-XiaoHeiHe.zip`**，解压到一个准备长期保留的文件夹。
2. 打开 `chrome://extensions/` 或 `edge://extensions/`，开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择**直接包含 `manifest.json` 的文件夹**。
4. 点击浏览器工具栏中的扩展图标，打开[小黑盒社区](https://www.xiaoheihe.cn/app/bbs/home)。如果页面已经打开，刷新一次即可。

**升级时**，用新版解压文件更新原目录，在扩展管理页点击「重新加载」，再刷新小黑盒页面。

### Firefox

1. 在[最新版本的 Assets](https://github.com/k1m0206/better-XiaoHeiHe/releases/latest) 中下载文件名带有 `firefox` 的 **ZIP** 并解压。
2. 打开 `about:debugging#/runtime/this-firefox`，点击「临时载入附加组件」，选择解压目录中的 `manifest.json`。如果无法选中，可选择 `src/content.js`。
3. 刷新小黑盒页面。重启 Firefox 后需重新临时载入。

发布页中的 `.xpi` 未经 Mozilla 签名，仅供调试。遇到签名提示时，请按上面的 ZIP 方式加载。详见 [Firefox 适配指南](FIREFOX_ADAPTATION.md)。

## 常用操作

评论预览支持社区首页、话题页、个人主页、收藏页和搜索结果页。帖子详情页也采用双栏布局。要调整显示方式，点击**小黑盒网页顶部的齿轮**。

| 想做什么 | 在哪里操作 |
| --- | --- |
| 给评论区多留点空间 | 在「设置 → 通用」里，把「帖子 / 评论区宽度占比」往左拖。想让两栏一起变宽，调大「帖子 + 评论区总宽度」。 |
| 按时间排序或先看作者发言 | 在评论区顶部切换「默认」「最新」「作者优先」。 |
| 参与讨论 | 点击评论可回复，点击底部的「评论」可发主评论。支持小黑盒表情，也可以直接给帖子和评论点赞。 |
| 过滤不想看的内容 | 在「设置 → 屏蔽」中分别设置帖子和评论的关键词、用户等级。帖子可单独屏蔽视频，评论区可直接开启「屏蔽 CY」。 |
| 快速屏蔽分区或话题 | 右键点击分区或话题标签，添加到帖子屏蔽词。可在设置中查看每个关键词的命中次数。 |
| 查看大图 | 点击帖子图片，支持切换多图、滚轮缩放和放大后拖动。 |
| 找回刚刚看过的帖子 | 点击顶部的浏览历史。只记录打开过的帖子详情，本地最多保存 200 条，弹窗展示最近 50 条，可清空。 |
| 关闭热搜或推荐 | 在「设置 → 通用」中分别切换「黑盒热搜」「相似内容」和「为你推荐」。 |

详情页的「返回」「AI 总结」「复制链接」位于顶部搜索框左侧。顶部导航还提供站内搜索、搜索历史、回复和点赞消息。社区目录收进顶部菜单，部分站点链接收进「更多」。全站隐藏「下载 APP」和「下载 PC 版」，保留发布和用户菜单。

### 搜索与取消收藏

点击网页顶部的书签打开收藏弹窗。从收藏或浏览历史进入帖子时，浏览器会新开标签页，原列表仍保留在当前页。

- **搜索范围**　首次打开会加载前 5 页，最多 100 条。下滑或搜索时会继续加载，最多覆盖最近 **240 条**收藏。更早的帖子请到[站内收藏页](https://www.xiaoheihe.cn/app/user/favour/content)查看。
- **组合搜索**　输入 `桌面 显示器`，可以找到标题含「桌面」、摘要含「显示器」的帖子。关键词用空格分隔，必须全部匹配，可分布在标题、摘要、作者和话题中。按 `Esc` 清空搜索。
- **取消收藏**　在收藏弹窗或站内收藏页点击帖子右上角**带减号的书签**，会直接取消当前账号对该帖的收藏。成功后，同一标签页的两个入口会同步更新。若提示超时，请刷新确认结果。

### AI 总结（可选）

1. 打开「设置 → AI 总结 → 接入配置」，选择 OpenAI 兼容接口、OpenAI Responses、Anthropic 或 Gemini。
2. 填写服务商的 Base URL 和 API Key，点击「保存配置」。然后在同一面板点击「拉取模型」或手动填写模型名，再点击「测试连通」。
3. 点击帖子上的「AI」或详情页顶部的「AI 总结」。生成后可以继续追问或重新总结。

<details>
<summary>接入配置无法加载、换服务商或测试失败怎么办？</summary>

- 内嵌表单无法加载时，点击「在扩展选项中打开接入配置」，或从浏览器扩展管理页打开扩展选项。
- 沿用原地址时，密钥留空会保留原值。更换地址时，请重新填写密钥或勾选「清除已保存的密钥」后保存。
- AI 请求不会自动跟随重定向。如果接口依赖跳转，请将 Base URL 改为跳转后的最终地址。

</details>

## 数据与隐私

- **小黑盒账号**　消息、收藏、点赞、评论和回复使用当前网页登录状态。扩展不会保存登录令牌。评论查询优先尝试去除个人标识，失败时回退到当前登录状态。
- **本地数据**　浏览历史、过滤规则和 API Key 保存在浏览器本地。收藏搜索在本地匹配关键词。清空浏览历史不会影响账号收藏。
- **AI 服务**　使用总结时，帖子标题、正文、话题、图片链接和最多 10 条评论文本会发送给你配置的服务商。扩展需要访问自定义服务地址，以拉取模型、测试连接和生成总结。

详见[隐私说明](PRIVACY.md)。反馈问题时，请附上浏览器和扩展版本、出问题的页面类型、复现步骤，截图前请遮住个人信息和密钥。

## 开发与贡献

准备好 PowerShell 和 Node.js，在项目根目录运行下列命令。开发 Chrome / Edge 版时可直接加载项目根目录。修改模块后先重新生成入口，再到浏览器中重新加载扩展并刷新网页。

```powershell
# 生成扩展入口并检查脚本语法
.\scripts\build-source-bundles.ps1

# 运行已有的评论发送与个人动态离线检查
node --test scripts/test-comment-create.cjs scripts/test-profile-events-feed.cjs
```

<details>
<summary>源码目录与打包命令</summary>

| 修改内容 | 源文件 |
| --- | --- |
| 信息流、评论、收藏、设置和导航 | [src/content/](src/content/) |
| 社区样式和全站样式 | [src/content/styles/](src/content/styles/) 按数字前缀拼接，[src/global.css](src/global.css) 由浏览器直接加载 |
| 后台请求和 AI 服务 | [src/background/](src/background/) |
| AI 配置表单与页面通信 | [src/options/](src/options/) 和 [src/ai-bridge/](src/ai-bridge/) |
| 共享常量和数据处理 | [src/shared/](src/shared/) |
| 浏览器清单 | [manifest.json](manifest.json) 和 [manifest-firefox.json](manifest-firefox.json) |

`src/content.js`、`src/background.js` 和 `src/ai-bridge.js` 由脚本生成，请修改对应模块。两个打包脚本都会重新生成入口。

| 目标 | PowerShell 命令 | 输出 |
| --- | --- | --- |
| Chrome / Edge | `.\scripts\build-extension.ps1` | `dist/better-XiaoHeiHe.zip` |
| Firefox | `.\scripts\build-firefox.ps1` | `dist/better-XiaoHeiHe-firefox-v*.zip` 和 `build/better-xiaoheihe-firefox-v*.xpi` |

打包后可直接加载 `build/chrome-package/` 或 `build/firefox-package/`。安装了 `web-ext` 时，Firefox 打包脚本还会执行静态检查。参见 [Chrome 商店资料](CHROME_STORE.md)。

</details>

<details>
<summary>页面匹配与接口文档</summary>

扩展匹配 `https://xiaoheihe.cn/*` 和 `https://www.xiaoheihe.cn/*`。社区布局增强覆盖 `/app/bbs`、`/app/topic/link`、`/app/user/profile`、`/app/user/favour`、`/app/search` 及其子路径。

- [信息流](doc/刷新帖子.md) · [帖子详情和评论区](doc/帖子详情和评论区接口.md) · [评论与回复](doc/对帖子和评论进行回复.md)
- [消息查询](doc/通用消息查询接口.md) · [取消收藏](doc/取消收藏.md)

接口路径集中在 [state.js](src/content/state.js)，请求参数见 [api-signing.js](src/content/api-signing.js)。变更接口时请同步更新 [doc/](doc/) 中的说明。

</details>
