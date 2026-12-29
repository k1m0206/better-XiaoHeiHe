# 隐私政策

better-XiaoHeiHe 是一个用于优化小黑盒网页社区首页展示效果的浏览器插件。

## 数据处理

本插件不设置开发者数据服务器，不会把用户数据上传给插件开发者，不出售用户数据，也不将用户数据用于广告或跨站追踪。部分功能会按用户操作把必要数据发送给小黑盒或用户自行选择的第三方 AI 服务商，具体范围如下。

AI 总结入口默认显示。只有用户配置 AI 接口并点击 AI 总结后，插件才会将当前帖子标题、正文、话题、帖子图片链接和评论文本发送到用户选择并填写的 AI 接口服务商，用于生成总结；如果用户开启“允许表情”，还会随请求提供可用小黑盒表情短码列表。用户点击拉取模型时，插件会向该 AI 服务商请求模型列表。

插件在用户访问小黑盒网页社区时用于调整页面布局并展示评论预览。评论数据来自小黑盒网页自身使用的接口；右侧评论区的评论列表和楼中楼回复查询会先使用去除个人标识后的 Cookie 请求，过滤请求头中的 `heybox_id` 和 `user_heybox_id`，且不携带 `heybox_id` URL 参数。如果请求失败或接口未正常返回，会回退到携带当前 Cookie 和 `heybox_id` URL 参数的正常请求。插件不会临时移除或修改浏览器中的 `heybox_id`、`user_heybox_id` Cookie，避免刷新页面时影响小黑盒网页登录态。点赞、评论和回复等用户主动操作请求会携带浏览器当前页面已有的登录态 Cookie，由浏览器直接发送给小黑盒域名。

## 本地存储

本插件使用浏览器扩展本地存储保存用户主动设置的偏好，包括是否屏蔽 CY 评论、视频帖子屏蔽开关、评论/帖子屏蔽关键词列表、等级过滤规则、每个屏蔽关键词在本地生效的次数、AI 总结设置、模型缓存和评论表情使用统计。屏蔽视频帖子、屏蔽关键词和等级过滤规则仅用于当前浏览器内的内容过滤，不会发送到小黑盒或其他服务器。

浏览历史（`better-xiaoheihe-browse-history`）只记录用户真正打开过的帖子详情页，最多保留 200 条，内容为帖子 id、标题、摘要、作者昵称、话题、缩略图链接和浏览时间。它只保存在 `chrome.storage.local`，不会上传给插件开发者，也不会同步到任何服务器；在浏览历史弹层中点击“清空历史”只会删除这一个存储键，不影响 AI 配置、屏蔽词、布局设置和评论设置。

AI 总结设置包括是否开启 AI、服务商类型、Base URL、模型、总结提示词、是否允许表情和 API Key。服务商、Base URL 和 API Key 由扩展自己的表单管理并保存在浏览器扩展本地存储中。该表单可在小黑盒设置面板内嵌使用，也可在扩展选项中单独打开。内嵌表单仅向外层窗口报告高度和未保存状态。扩展会同步服务来源和是否已配置密钥，不向网页回传密钥值。拉取模型、测试连通、生成总结和追问时，扩展后台会按服务商协议将凭据发送到用户指定的接口。

用户可以在插件设置面板中关闭 AI 功能，或在「接入配置」中清除密钥。卸载扩展会删除扩展本地存储中的设置和密钥。

## 网络请求

插件使用以下小黑盒接口读取社区内容、消息和收藏，并提交用户主动触发的操作。

```text
https://api.xiaoheihe.cn/bbs/app/link/tree
https://api.xiaoheihe.cn/bbs/app/comment/sub/comments
https://api.xiaoheihe.cn/bbs/app/api/emojis/list
https://api.xiaoheihe.cn/bbs/app/comment/support
https://api.xiaoheihe.cn/bbs/app/profile/award/link
https://api.xiaoheihe.cn/bbs/app/user/message
https://api.xiaoheihe.cn/bbs/app/feeds
https://api.xiaoheihe.cn/bbs/web/profile/favours
https://api.xiaoheihe.cn/bbs/app/link/favour
https://api.xiaoheihe.cn/bbs/app/comment/create
```

插件通过这些接口获取帖子、评论、楼中楼回复、表情映射、消息和收藏，并向小黑盒提交用户主动触发的点赞、评论、回复或取消收藏操作。

收藏弹窗会分页读取当前账号的收藏。搜索关键词仅用于浏览器内的匹配。点击取消收藏时，浏览器会使用当前登录状态向小黑盒提交帖子 ID 和取消收藏操作，更新该账号的收藏列表。

如果用户配置并使用 AI 总结功能，插件还会请求用户配置的接口：

```text
OpenAI Compatible: {baseUrl}/chat/completions
OpenAI Responses: {baseUrl}/responses
Anthropic: {baseUrl}/messages
Gemini: {baseUrl}/models/{model}:generateContent
```

该请求由扩展后台发起，用于测试连通和生成帖子总结。总结请求内容包含用户当前主动总结的帖子标题、正文、话题、图片链接和最多 10 条评论文本，开启“允许表情”时还包含可用小黑盒表情短码列表。用户点击拉取模型时，插件还会请求对应服务商的模型列表接口，例如 `{baseUrl}/models`。

## 权限说明

扩展在 `https://xiaoheihe.cn/*` 和 `https://www.xiaoheihe.cn/*` 上加载，用于隐藏导航栏下载入口、监听站内路由和支持页面增强。社区布局仅在社区、话题、个人主页、收藏和搜索等指定页面启用。评论查询的临时请求头规则按标签页隔离。

插件申请 `storage` 权限，用于在用户浏览器本地保存 AI 总结设置、视频帖子屏蔽开关、模型缓存、屏蔽关键词、等级过滤规则和相关本地偏好。插件申请 `declarativeNetRequestWithHostAccess` 权限，仅用于右侧评论区读取接口发送前替换请求头 Cookie，去除 `heybox_id` 和 `user_heybox_id`。插件申请主机权限以支持用户自定义 AI Base URL 的模型拉取、连通测试和总结请求。

## 联系方式

如需反馈问题，请通过项目仓库或插件发布页提供的反馈入口联系维护者。

