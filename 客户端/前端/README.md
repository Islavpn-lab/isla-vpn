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
| `globe.js` | 点阵地球，用 **cobe**（WebGL，海岸线点阵）。球体大到只露地平线弧；**不可拖动**：选节点转到哪、未连接自动旋转 |
| `app.js` | 状态机、计时、节点切换；数据全是假的 |
| `assets/vendor/` | cobe + phenomenon（点阵地球），全部本地化 |
| `assets/fonts/` | Montserrat 400/600/700 |

主页是**地平线式地球铺底、卡片悬浮**：球体大到只露一条地平线弧，下面全是球面点阵；左列状态 / 今日流量 / 速度，右列虚拟位置 / 模式，连接按钮压在最底正中。

卡片用 `rgba(16,17,26,.62)` + 背景模糊，所以球面会从卡片后面透出来。

交互只有一处：选节点 → 地球转过去，节点光点固定在连接按钮正上方；未连接时地球自己慢慢转，光点隐藏。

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

## 接后端时只动 `app.js`

界面要的数据就这几样，Codex 那边给到这些就够：

| 用途 | 字段 |
|---|---|
| 状态 | `phase`：idle / connecting / connected |
| 节点 | `name`、`city`、`country`、`latency`、`load` |
| 会话 | `ip`、`connectedAt`、`durationSeconds` |
| 流量 | `downBytes`、`upBytes`、`speedDown`、`speedUp`、`dailyGb`、`monthlyGb`、`quotaGb` |
| 设置 | `autoConnect`、`autoReconnect`、`cloak`、`protocol`、`splitMode`、`dns` |
| 账户 | `plan`、`expiresAt`、`devicesUsed`、`devicesMax`、`accessKeyMasked` |

现在 `app.js` 里的 `state` 就是这份数据的替身，接真接口时把 `connect()`、`startClock()` 换成 API 调用和轮询即可。

地球要的数据只有一份：节点的经纬度（`nodes[].lon / lat`）。加地区就是往 `nodes` 里加一行，再把 `ready` 改成 `true`。
