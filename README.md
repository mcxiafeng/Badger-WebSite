# Badger 官网

Badger 的产品官网，单页静态站点，无构建步骤、无外部依赖（字体走系统字体栈，图片、平台图标随站点分发）。

## 目录结构

```
website/
├── index.html            # 全部内容与结构（中文文案）
├── assets/
│   ├── css/style.css     # 产品展示、排版与响应式
│   ├── js/main.js        # 移动菜单 / 四入口导览 / FAQ 定位 / 下载版本弹窗
│   └── img/
│       ├── badger-logo.svg   # 官方 Logo（与 docs/assets 同源）
│       ├── badger-icon.svg   # 圆角图标版（favicon / 导航 / 页脚）
│       ├── platforms/        # 客户端平台标识与品牌字标
│       ├── exhibition-*.webp # 早期展会摄影素材
│       └── app/              # 客户端界面预览及大图
└── README.md
```

## 本地预览

任意静态服务器均可，例如在 `website/` 目录下：

```bash
python -m http.server 8080
```

浏览器打开 `http://localhost:8080`。

## 部署

纯静态文件，可直接托管到 GitHub Pages、Netlify、Vercel 或任意对象存储 / 反向代理；如需并入 Badger Go 服务，将本目录内容放进服务端静态路由即可。

## 内容来源与维护

首页与功能导览按当前 Android 生产路由组织。核对入口时，从[四个底栏标签](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/ui/navigation/MainTab.kt)追到 [App 的页面分发](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/App.kt)，再核实页面按钮和实际读写行为。版本与社区信息见[客户端 README](https://github.com/mcxiafeng/Badger-Android/blob/master/README.md)，下载入口以 Releases 实际产物为准。

| 入口 | 官网展示重点 | 维护时核对 |
| --- | --- | --- |
| 首页 | 本人的平台名片、背景、按平台出示二维码、前台碰一碰、实体标签 | [首页](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/social/SocialPage.kt)、[出码内容](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/social/SocialCardContent.kt)、[NFC 协议和实机证据范围](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/NFC_EXCHANGE_PROTOCOL_V1.md) |
| 联系人 | 姓名与账号检索、详情、标签、平台跳转、扫码新建或附加、QQ 好友导入 | [联系人](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/person/PersonPage.kt)、[添加平台](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/add-platform-page.md)、[拍照结果](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/scanner/PhotoModeDialog.kt)、[QQ 导入](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/qq-friend-import-ui.md) |
| 待办 | 新建与完成、关联多人、日期地点和提醒、自定义类型、搜索排序 | [列表](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/todo/TodoPage.kt)、[编辑器](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/todo/TodoEditorPage.kt)、[系统提醒权限](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/todo/TodoReminderPermission.kt) |
| 我的 | 账号空间与同步、名片夹管理、标签管理、主题和可选服务 | [入口](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/settings/MyPage.kt)、[设置](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/settings/SettingsPage.kt)、[标签](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/tag-manager-redesign.md)、[同步与导入范围](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/account-sync.md)、[名片夹文件字段](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/data/CollectionExporter.kt) |

`#features` 的导览依次展示首页、联系人、待办和我的。首页导览叠放首页与出码两张图，其他三个入口各用三张图。导览预览和原图链接使用同一个文件，所有图片在同一个 400 × 760 dp 的手机视口渲染为 800 × 1520 px，整张等比缩放。窄屏下图组移至说明下方。关闭 JavaScript 后四块内容按相同顺序展现。分享、文件迁移和账号同步各自携带的资料不同。更新文案时，检查[详情分享文本](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/pages/person/contact/ContactDetailPage.kt)、导出字段、同步范围及权限条件。涉及新装后可用的联网 OCR，要从设置入口验证启用路径。

- **平台清单**见 [PlatformFields.kt](https://github.com/mcxiafeng/Badger-Android/blob/master/app/src/main/kotlin/top/mcxiafeng/badger/ocr/PlatformFields.kt)。平台栏展示常用的手动添加项，群链接识别和自定义平台在 FAQ 单列。
- **社区链接**位于页脚。
- **下载版本弹窗**：顶栏、移动菜单、首屏和「下载 Badger」区的下载入口统一打开 `#dl-dialog` 弹窗，展示 Foxfire（每日预览，固定 Tag `foxfire` 滚动更新）、Trail（每周测试，最新 `*-trail.*` Tag）和 Hearth（正式版，最新非预发布）三个渠道，说明三者的发布节奏差异，并提示三个包名相互独立。下载链接由 `assets/js/main.js` 调用 GitHub Releases API 实时解析（`api.github.com` 与 `gh-proxy.com` 镜像两路并发，先通先用；结果在 sessionStorage 缓存 10 分钟）；默认经 `gh-proxy.com` 镜像直下 APK，可切换 GitHub 直连；Foxfire 与 Trail 卡片及页脚保留发布页入口，Hearth 卡片不带发布页链接（未发布时主按钮直接指向 GitHub Releases）。镜像域名在 `main.js` 的 `MIRROR_PREFIX` 常量维护。渠道识别规则以 Badger 仓库 [docs/VERSIONING.md](https://github.com/mcxiafeng/Badger-Android/blob/master/docs/VERSIONING.md) 为准。关闭 JavaScript 时下载入口保持原样跳转 GitHub Releases 页面。
- **展会摄影**取自 Euronewsweek Media 拍摄的 London Book Fair 2023，保留为早期站点素材。当前首屏使用真实应用首页，以及从 `home.webp` 裁出的名片特写 `home-card.webp`。[作品原页](https://unsplash.com/photos/busy-exhibition-hall-with-many-booths-and-attendees-KVvEpFVq_-U) · [Unsplash License](https://unsplash.com/license)
- **平台图标**中的微信、QQ、B站、抖音、微博、GitHub、Telegram、Facebook 和网站取自 Android 客户端 `app/src/main/res/drawable/ic_*.xml` 的矢量路径，转换为深色背景上的单色 SVG。小红书和 X 使用 Simple Icons 14.15.0 的品牌字标。网页在浅色背景上将图标显示为深色。所有品牌标识仅用于指明兼容的平台。[小红书](https://cdn.jsdelivr.net/npm/simple-icons@14.15.0/icons/xiaohongshu.svg) · [X](https://cdn.jsdelivr.net/npm/simple-icons@14.15.0/icons/x.svg) · [品牌与许可说明](https://github.com/simple-icons/simple-icons/blob/14.15.0/DISCLAIMER.md)
- **四个主页面**的 `home.webp`、`contacts.webp`、`todos.webp`、`me.webp` 均为 800 × 1520。它们从提交 `1f634151` 的 `MainActivity` 进入 `App`，沿真实主导航切换后在桌面 JVM 离屏渲染。首页展示平台名片，待办显示待处理和已完成事项；四图均保留对应底栏选中态，使用虚构资料。
- **二级页面与弹窗**与四张主页面使用相同的 800 × 1520 px 视口。重新渲染联系人详情、待办编辑、关联人选择、标签及名片夹管理时，使用每个页面在该视口的实际首屏。`share.webp`、`scan.webp` 分别保留首页与扫描页，以及当时叠在其上的真实弹窗。扫码图用虚构 vCard 和相册回调构造结果，桌面使用 ZXing 解码，无相机帧；出码图使用 `.invalid` 示例链接。图像通过桌面 JVM 离屏渲染并无损转为 WebP。
- **对比度红线**：正文级文字对比度 ≥ 4.5:1；辅助文字使用 CSS 变量 `--soft`，不得再调淡或叠加 opacity。
