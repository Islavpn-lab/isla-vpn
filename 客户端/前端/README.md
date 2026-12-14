# Isla vpn · 前端雏形

本地网页，先用假数据跑界面。`http://127.0.0.1:8899/`

Windows 正式版由同级的 `../win壳/` 官方 VpnHood desktop host 加载页面，并由官方本地 API 提供连接、状态、设置与更新功能；不再存在 Python 守护进程、自定义 `28900` API 或自制引擎桥。

`api.js` 的官方 API 接线由前端维护者单独调整；不要把 access key、token、私钥或本机服务地址中的认证信息写入前端文件。

- `?demo=connected` 直接进已连接状态
- `?view=settings|account|about|support` 直接打开某一页

## 跑

```bash
cd 客户端/前端 && python3 -m http.server 8899 --bind 127.0.0.1
```

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 界面结构，主页 + 四个页面 |
| `styles.css` | 全部样式，色值集中在 `:root`，取自 `视觉/色卡-样张-v3.png` |
| `globe.js` | 自研 WebGL 着色器 + 256×128 陆地掩膜；球体只露地平线弧；不可拖动，选节点转到哪 |
| `app.js` | 状态机、节点切换、官方 API 接线；没有 API 时用演示数据 |
| `api.js` | 官方本地 API 客户端（同源 `/api`，Bearer 令牌，每秒轮询） |
| `assets/vendor/` | 旧的 cobe/phenomenon 残留，已不使用 |
| `assets/fonts/` | Montserrat 400/600/700 |

主页是**地平线式地球铺底、卡片悬浮**：球体大到只露一条地平线弧，陆地按掩膜填色；左列状态 / 本次流量 / 速度，右列虚拟位置 / 模式，连接按钮压在最底正中。

卡片用 `rgba(16,17,26,.62)` + 背景模糊，所以球面会从卡片后面透出来。

交互：位置弹层选节点 → 地球转过去；连接/断开、协议、语言、模式、接入码、检查更新都走官方本地 API；没有官方 API 的本地预览用演示数据。

## 颜色（融合版 v3）

v1 的中性底 + v2 的紫，取两张色卡 accent 的中点当唯一高亮。

```
--ink     #0A0B10   页面底（中性，只留一丝蓝）
--surface #13141B   卡片
--raised  #1B1D26   悬浮、选中
--divider #282B36   分割线
--text2   #AFB2C2   次要文字
--accent  #8A93C9   辅助
--bright  #7D96F8   连接态、高亮（= #2EA7F9 与 #CC85F8 的中点）
--btn     #46518F   进度条底、按钮
```

侧栏、开关、分段控件、弹层、进度条底也都走中性灰（`#0D0E14` / `#20222B` / `#272932`），不掺紫；整屏只有连接态一处用彩。

旧的整屏紫还留着，`?theme=purple` 可以随时对比。

## 接官方本地 API

页面和 API 同源，`api.js` 是唯一请求层：

| 用途 | 官方接口 |
|---|---|
| 状态（每秒轮询） | `GET /api/app/state` |
| 设置、节点、应用信息 | `GET /api/app/info` |
| 连接 / 断开 | `POST /api/app/connect?vpnProfileId=…&serverLocation=…&planId=Normal`、`POST /api/app/disconnect` |
| 协议、语言、模式、开关 | `PUT /api/app/user-settings` |
| 接入码 | `PUT /api/vpn-profiles/access-keys?accessKey=…`（key 不落浏览器存储） |
| 检查更新 / 开始更新 | `POST /api/app/version-check`、`POST /api/app/start-update` |
| 诊断日志 | `GET /api/app/log.txt` |

映射：

- 连接状态 `connectionState` → `connected` / `connecting` / `idle`；时长按 `sessionInfo.createdTime` 算。
- 节点来自当前 key 的 `locationInfos`；自动位置是 `*/*`；没有延迟数据。
- “协议”显示 `channelProtocol`；“本次流量”用 `sessionStatus.sessionTraffic`；速度用 `sessionStatus.speed`。
- 首页“模式”走官方分流：全局=关闭分流，规则=排除本机所在国，直连=仅包含列表为空。
- 套餐/设备用量来自 `sessionInfo.accessInfo`，连接后才有。
- 首次启动：`descriptor.isLicenseAgreementRequired` 为 true 且 `isLicenseAccepted` 不为 true 时，显示 `legal/consent-zh|en.md` 的隐私同意；同意后写 `userSettings.isLicenseAccepted`。
- “即将上线”：前端固定预告日本、印度；如果 Server Farm 里已有该国家的真实位置，就不再追加预告。

本地预览：`?demo=connected`、`?view=settings|account|about|support`。
