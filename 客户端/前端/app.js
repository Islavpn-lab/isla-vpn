import { createGlobe } from './globe.js';
import { api } from './api.js';


/* ---------- 语言 ---------- */
const EN = {
  '主页': 'Home', '账户': 'Account', '关于': 'About', '支持': 'Support', '设置': 'Settings',
  '未连接': 'Disconnected', '已连接': 'Connected', '正在连接…': 'Connecting…',
  '连接状态': 'Status', '时长': 'Duration', '负载': 'Load',
  '今日流量': 'Today', '速度': 'Speed', '虚拟位置': 'Location', '模式': 'Mode',
  '全局': 'Global', '规则': 'Rules', '直连': 'Direct',
  '简单 · 安全 · 互联': 'Simple · Secure · Connected',
  '检查更新': 'Check for updates', '隐私政策': 'Privacy Policy', '服务条款': 'Terms of Service',
  '邮件支持': 'Email support', '使用文档': 'User guide', '导出诊断日志': 'Export diagnostics',
  '最近 7 天': 'Last 7 days',
  '连接': 'Connection', '开机自动连接': 'Connect at launch', '断线自动重连': 'Reconnect automatically',
  '克隆模式': 'Cloak mode', '语言': 'Language', '协议': 'Protocol', '自动': 'Automatic',
  '隐私': 'Privacy', '阻止 WebRTC 泄漏': 'Block WebRTC leaks', '发送匿名诊断': 'Send anonymous diagnostics',
  '套餐': 'Plan', '未开通': 'Not activated', '配置': 'Configuration',
  '添加配置': 'Add configuration', '修改': 'Edit', '修改配置': 'Edit configuration',
  '设备': 'Devices', '本机 · MacBook Pro': 'This Mac · MacBook Pro',
  '已激活': 'Activated', '已用设备': 'Devices in use',
  '首选': 'Primary', '备选': 'Backup', '即将上线': 'Coming soon', '最快': 'Fastest',
  '取消': 'Cancel', '保存': 'Save', '好的': 'OK', '前往下载': 'Download', '断开连接': 'Disconnect',
  '发现新版本': 'Update available', '已是最新版本': 'Up to date',
  '中文简体': '简体中文', '英语': 'English',
  '由 Isla 提供支持': 'Powered by Isla', '由 Isla 提供支持 · 0.1.1': 'Powered by Isla · 0.1.1',
  '添加配置后显示套餐与用量': 'Plan and usage appear after you add a configuration',
  '接入码无效：应以 vh: 开头，且长度不少于 12 位。': 'Invalid key: it must start with vh: and be at least 12 characters.',
  '本月已用 12.4 GB': '12.4 GB used this month',
  '新加坡': 'Singapore', '美国': 'United States', '东京': 'Tokyo', '伦敦': 'London',
  '日本': 'Japan', '英国': 'United Kingdom', '加拿大': 'Canada', '澳大利亚': 'Australia',
  '德国': 'Germany', '法国': 'France', '荷兰': 'Netherlands', '韩国': 'South Korea',
  '香港': 'Hong Kong', '台湾': 'Taiwan', '印度': 'India', '巴西': 'Brazil',
  '意大利': 'Italy', '西班牙': 'Spain', '俄罗斯': 'Russia', '土耳其': 'Turkey',
  '阿联酋': 'United Arab Emirates', '马来西亚': 'Malaysia', '泰国': 'Thailand',
  '越南': 'Vietnam', '菲律宾': 'Philippines', '印度尼西亚': 'Indonesia',
  '本次流量': 'This session', '免费': 'Free', '自动选择': 'Automatic',
  '连接后显示用量': 'Usage appears after connecting', '本次已用': 'Used this session',
  '本机': 'This device', '检查更新失败': 'Update check failed',
  '隐私提示': 'Privacy notice', '同意并继续': 'Agree and continue', '不可用': 'Unavailable'
};
let LANG = '中文简体';
const t = zh => (LANG === '英语' ? (EN[zh] || zh) : zh);
const zhNodes = new WeakMap();
function translateDom() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const out = [];
  while (walker.nextNode()) out.push(walker.currentNode);
  out.forEach(node => {
    const raw = node.nodeValue;
    const key = raw.trim();
    if (!key) return;
    if (LANG === '英语') {
      if (EN[key]) { if (!zhNodes.has(node)) zhNodes.set(node, raw); node.nodeValue = raw.replace(key, EN[key]); }
    } else if (zhNodes.has(node)) {
      node.nodeValue = zhNodes.get(node); zhNodes.delete(node);
    }
  });
}


/* 设计稿 1180×780，等比缩放到实际窗口，居中 */
function fitWindow() {
  const win = document.querySelector('.window');
  const app = win && win.querySelector('.app');
  if (!app) return;
  if (window.innerWidth <= 700) { app.style.transform = 'none'; return; }
  const k = Math.min(win.clientWidth / 1180, win.clientHeight / 780);
  app.style.transform = `translate(${(win.clientWidth - 1180 * k) / 2}px, ${(win.clientHeight - 780 * k) / 2}px) scale(${k})`;
}
window.addEventListener('resize', fitWindow);
document.addEventListener('DOMContentLoaded', fitWindow);

/* 启动：黑底字标划出 → 主页自下而上展开 → 拿走遮罩 */
const isWindowsDesktop = /Windows NT/i.test(navigator.userAgent);
if (isWindowsDesktop) document.body.classList.add('desktop-shell');

function playIntro() {
  const splash = document.getElementById('splash');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.body.classList.remove('intro'); splash?.remove(); return; }
  setTimeout(() => {
    document.body.classList.remove('intro');      // 主页开始自下而上展开
    document.body.classList.add('splash-done');   // 黑底淡出
    setTimeout(() => splash?.remove(), isWindowsDesktop ? 850 : 600);
  }, isWindowsDesktop ? 2200 : 1450);
}
playIntro();

if (location.search.includes('dbg')) {
  setTimeout(() => {
    const r = el => el ? Math.round(el.getBoundingClientRect().width) : -1;
    const nav = document.getElementById('nav');
    const app = document.querySelector('.window > .app');
    document.title = `DBG app=${r(app)} nav=${r(nav)} btn=${r(nav && nav.firstElementChild)} win=${r(document.querySelector('.window'))} vw=${innerWidth}`;
  }, 900);
}

(() => {
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- 状态 ---------- */
  const state = {
    phase: 'idle',            // idle | connecting | connected
    seconds: 0,
    ip: null,
    down: 0,                  // GB，本次会话
    up: 0,                    // MB，本次会话
    speed: 0,                 // Mbps
    protocol: 'UDP',          // TCP | UDP | QUIC
    nodes: [
      { id: '*/*', flag: '⚡', name: '最快', sub: '', countryName: '', region: '', ready: true, auto: true },
      { id: 'sg', flag: '🇸🇬', name: '新加坡', sub: 'Singapore', countryName: 'Singapore', region: 'Singapore', lon: 103.8, lat: 1.35, ready: true },
      { id: 'us', flag: '🇺🇸', name: '美国', sub: 'United States', countryName: 'United States', region: '', lon: -122.4, lat: 37.8, ready: true },
      { id: 'planned-JP', flag: '🇯🇵', name: '日本', sub: 'Japan', countryName: 'Japan', countryCode: 'JP', region: '', lon: 139.7, lat: 35.7, ready: false, planned: true },
      { id: 'planned-IN', flag: '🇮🇳', name: '印度', sub: 'India', countryName: 'India', countryCode: 'IN', region: '', lon: 78.0, lat: 20.6, ready: false, planned: true }
    ],
    node: 1,
    profile: null, profileId: null, profiles: [],
    settings: null, descriptor: null,
    session: null, sessionStatus: null, splitState: null, updater: null,
    sessionKey: null
  };

  const els = {
    pill: $('#pill'), pillText: $('#pill-text'),
    connect: $('#connect'), connectLabel: $('#connect-label'),
    state: $('#state'), stateText: $('#state-text'),
    ip: $('#ip'), duration: $('#duration'), speed: $('#speed'), today: $('#today'), metaDuration: $('#meta-duration'),
    protocol: $('#protocol'), metaProtocol: $('#meta-protocol'),
    chart: $('#chart'), meter: $('#meter'), down: $('#down'), up: $('#up'),
    locBtn: $('#loc-btn'), locFlag: $('#loc-flag'), locName: $('#loc-name'), locSub: $('#loc-sub'),
    pop: $('#loc-pop'), globe: $('#globe'), marker: $('#marker')
  };

  /* ---------- 本次流量柱状图 ---------- */
  const shape = [.10,.07,.06,.09,.18,.26,.21,.16,.24,.32,.27,.38,.33,.44,.37,.48,.41,.55,.47,.60,.52,.72,.92,.78];
  const bars = (els.chart ? shape.map((v, i) => {
    const el = document.createElement('i');
    el.className = 'bar' + (i >= 21 ? ' hi' : '');
    el.style.height = Math.max(8, v * 100) + '%';
    els.chart.appendChild(el);
    return el;
  }) : []);

  /* ---------- 渲染 ---------- */
  const pad = n => String(n).padStart(2, '0');
  const hms = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;

  function render() {
    const { phase } = state;
    els.connect.dataset.state = phase;
    els.pill.classList.toggle('on', phase === 'connected');
    els.pillText.textContent = phase === 'connected' ? t('已连接') : phase === 'connecting' ? t('正在连接…') : t('未连接');
    els.state.classList.toggle('on', phase === 'connected');
    els.stateText.textContent = phase === 'connected' ? t('已连接') : phase === 'connecting' ? t('正在连接…') : t('未连接');
    if (els.connectLabel) els.connectLabel.textContent = els.stateText.textContent;
    els.connect.setAttribute('aria-label', phase === 'connected' ? (LANG === '英语' ? 'Disconnect' : '断开连接') : (LANG === '英语' ? 'Connect' : '连接'));
    if (els.ip) els.ip.textContent = phase === 'connected' ? state.ip : '—';
    els.stateText.title = stError || '';
    els.duration.textContent = phase === 'connected' ? hms(state.seconds) : '--:--:--';
    if (els.metaDuration) els.metaDuration.textContent = els.duration.textContent;
    if (els.protocol) els.protocol.textContent = state.protocol || '—';
    if (els.metaProtocol) els.metaProtocol.textContent = state.protocol || '—';
    els.speed.textContent = state.speed.toFixed(1);
    els.meter.style.width = Math.min(100, state.speed) + '%';
    els.today.textContent = state.down.toFixed(1);
    els.down.textContent = state.down.toFixed(1) + ' GB';
    els.up.textContent = Math.round(state.up) + ' MB';
  }

  /* ---------- 计时 ---------- */
  let timer = null;
  function startClock() {
    stopClock();
    // 官方 API 每秒轮询，时长按 sessionInfo.createdTime 算；这里只给演示数据计时。
    if (live) return;
    timer = setInterval(() => {
      state.seconds++;
      const base = 46 + Math.sin(state.seconds / 9) * 12;
      state.speed = Math.max(4, base + (Math.random() - .5) * 16);
      state.down += state.speed / 8 / 1024;
      state.up += state.speed / 40 / 1024;
      if (state.seconds % 3 === 0 && bars.length) {
        const last = bars[bars.length - 1];
        last.style.height = Math.min(100, parseFloat(last.style.height) + 3) + '%';
      }
      render();
    }, 1450);
  }
  function stopClock() { clearInterval(timer); timer = null; }

  /* ---------- 地球 ---------- */
  let globe = null;
  let stError = '';

  const bootGlobe = () => {
    const n0 = state.nodes[state.node] || state.nodes[0];
    if (!n0 || !els.globe) return;
    globe = createGlobe(els.globe, { lon: n0.lon ?? 0, lat: n0.lat ?? 0, markerEl: els.marker });
    if (state.phase === 'connected') globe.setActive(true);
    window.__globe = globe;
  };
  if (document.readyState === 'complete') requestAnimationFrame(() => requestAnimationFrame(bootGlobe));
  else window.addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(bootGlobe)));

  const COUNTRY_NAMES = {
    SG: '新加坡', US: '美国', JP: '日本', GB: '英国', CA: '加拿大', AU: '澳大利亚',
    DE: '德国', FR: '法国', NL: '荷兰', KR: '韩国', HK: '香港', TW: '台湾',
    IN: '印度', BR: '巴西', IT: '意大利', ES: '西班牙', RU: '俄罗斯', TR: '土耳其',
    AE: '阿联酋', MY: '马来西亚', TH: '泰国', VN: '越南', PH: '菲律宾', ID: '印度尼西亚'
  };
  const COUNTRY_COORDS = {
    SG: [103.8, 1.35], US: [-98.5, 39.8], JP: [139.7, 35.7], GB: [-0.12, 51.5],
    CA: [-106.3, 56.1], AU: [133.8, -25.3], DE: [10.4, 51.2], FR: [2.2, 46.2],
    NL: [5.3, 52.1], KR: [127.8, 36.5], HK: [114.2, 22.3], TW: [121.0, 23.7],
    IN: [78.0, 20.6], BR: [-51.9, -14.2], IT: [12.6, 41.9], ES: [-3.7, 40.4],
    RU: [90.0, 61.5], TR: [35.2, 39.0], AE: [54.0, 24.0], MY: [101.9, 4.2],
    TH: [101.0, 15.9], VN: [108.3, 14.1], PH: [121.8, 12.9], ID: [113.9, -0.8]
  };
  const countryFlag = code => {
    if (!code || code === '*' || code.length !== 2) return '🌐';
    return String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
  };

  const COMING_SOON = [
    { countryCode: 'JP', name: '日本', countryName: 'Japan', lon: 139.7, lat: 35.7 },
    { countryCode: 'IN', name: '印度', countryName: 'India', lon: 78.0, lat: 20.6 }
  ];

  function buildNodes(locations) {
    if (!Array.isArray(locations)) return [];
    const nodes = locations.map(l => {
      const auto = Boolean(l.isAuto) || l.countryCode === '*';
      const o = l.options || {};
      const coords = COUNTRY_COORDS[l.countryCode];
      const region = !auto && l.regionName && l.regionName !== '*' ? l.regionName : '';
      const countryName = l.countryName || l.countryCode || '';
      return {
        id: l.serverLocation,
        flag: auto ? '⚡' : countryFlag(l.countryCode),
        name: auto ? '最快' : (COUNTRY_NAMES[l.countryCode] || countryName || l.countryCode),
        sub: auto ? '' : [countryName, region && region !== countryName ? region : ''].filter(Boolean).join(' · '),
        countryName, region, auto, countryCode: l.countryCode, premium: Boolean(o.hasPremium),
        ready: o.normal !== null && o.normal !== undefined,
        lon: coords ? coords[0] : null,
        lat: coords ? coords[1] : null
      };
    });
    nodes.sort((a, b) => Number(b.auto) - Number(a.auto));

    // 还没上线的地区：只做预告，不能连接；已经在 Server Farm 里出现的不再重复
    const have = new Set(nodes.map(n => n.countryCode));
    for (const p of COMING_SOON) {
      if (have.has(p.countryCode)) continue;
      nodes.push({
        id: 'planned-' + p.countryCode, flag: countryFlag(p.countryCode), name: p.name, sub: p.countryName,
        countryName: p.countryName, region: '', countryCode: p.countryCode, auto: false, planned: true,
        ready: false, lon: p.lon, lat: p.lat
      });
    }
    return nodes;
  }

  function selectNode(i, connectNow = false) {
    const n = state.nodes[i];
    if (!n || !n.ready) return;
    state.node = i;
    updateLocLabel();
    renderPopover();
    if (globe && n.lon !== null && n.lat !== null) { globe.marker = [n.lon, n.lat]; globe.rotateTo(n.lon, n.lat); }
    if (live && connectNow) {
      api.connect({ vpnProfileId: state.profileId, serverLocation: n.id, planId: 'Normal' })
        .catch(e => { stError = e.message; render(); });
    }
  }

  function updateLocLabel() {
    if (!state.nodes.length) {
      els.locFlag.textContent = '';
      els.locName.textContent = t('未开通');
      els.locSub.textContent = '';
      return;
    }
    const n = state.nodes[state.node] || state.nodes[0];
    els.locFlag.textContent = n.flag;
    els.locName.textContent = t(n.name);
    els.locSub.textContent = n.auto ? t('自动选择') : (n.sub || '');
  }

  function renderPopover() {
    if (!state.nodes.length) { els.pop.innerHTML = ''; return; }
    els.pop.innerHTML = state.nodes.map((n, i) => {
      if (!n.ready) {
        const tag = n.planned ? t('即将上线') : (n.premium ? 'Premium' : t('不可用'));
        return `<div class="loc-cell off" aria-disabled="true"><span>${n.flag}</span><b>${t(n.name)}</b><em>${tag}</em></div>`;
      }
      const on = i === state.node;
      const flag = n.auto ? '<span class="bolt">⚡</span>' : `<span>${n.flag}</span>`;
      const extra = n.auto ? t('自动选择') : (n.region && n.region !== n.countryName ? n.region : '');
      return `<button class="loc-cell ${n.auto ? 'auto ' : ''}${on ? 'on' : ''}" data-i="${i}">
        ${flag}<b>${t(n.name)}</b><em>${extra ? '（' + extra + '）' : ''}</em></button>`;
    }).join('');
  }

  /* ---------- 连接 / 断开 ---------- */
  /* ---------- 官方本地 API（VpnHood 9.1.893） ---------- */
  let live = false;
  let apiBroken = false;
  let lastConfigTime = null;
  let lastTraffic = null;
  let trafficHistory = [];

  function phaseOf(cs) {
    if (cs === 'Connected' || cs === 'Unstable') return 'connected';
    if (['Initializing', 'WaitingForVpnPermission', 'Waiting', 'WaitingForAd', 'Diagnosing',
         'ValidatingProxies', 'FindingReachableServer', 'FindingBestServer', 'Connecting'].includes(cs)) return 'connecting';
    return 'idle';
  }

  function pushTraffic(received, sent, sessionKey) {
    if (sessionKey !== state.sessionKey) {
      state.sessionKey = sessionKey;
      lastTraffic = null;
      trafficHistory = [];
      bars.forEach(b => { b.style.height = '8%'; b.classList.remove('hi'); });
    }
    const total = received + sent;
    if (lastTraffic === null || total < lastTraffic) { lastTraffic = total; return; }
    const delta = total - lastTraffic;
    lastTraffic = total;
    trafficHistory.push(delta);
    if (trafficHistory.length > bars.length) trafficHistory.shift();
    const max = Math.max(...trafficHistory, 1);
    bars.forEach((bar, i) => {
      const v = trafficHistory[i] || 0;
      bar.style.height = Math.max(6, Math.round(v / max * 100)) + '%';
      bar.classList.toggle('hi', v > 0 && i >= trafficHistory.length - 2);
    });
  }

  function applyModeUi(split) {
    if (!split) return;
    const seg = document.querySelector('[data-mode-seg]');
    if (!seg) return;
    const anySplit = split.isCountrySplit || split.isAppSplit || split.isDomainSplit ||
      split.isIpViaAppSplit || split.isIpViaDeviceSplit || split.isLocalNetworkSplit;
    let mode = 'global';
    if (split.isEnabled && anySplit) {
      mode = 'rules';
      if (split.isCountrySplit && split.countryMode === 'IncludeList' && !(split.countries || []).length &&
          !split.isAppSplit && !split.isDomainSplit && !split.isIpViaAppSplit && !split.isIpViaDeviceSplit && !split.isLocalNetworkSplit)
        mode = 'direct';
    }
    seg.querySelectorAll('button').forEach(b => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  function applySettingsUi(info) {
    const s = info.userSettings || {};
    const proto = String(s.channelProtocol || 'Tcp').toLowerCase();
    const protoSeg = document.querySelector('[data-protocol-seg]');
    if (protoSeg) protoSeg.querySelectorAll('button').forEach(b => {
      const on = b.dataset.protocol === proto;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.switch[data-setting]').forEach(sw => {
      const on = Boolean(s[sw.dataset.setting]);
      sw.classList.toggle('on', on);
      sw.setAttribute('aria-checked', String(on));
    });
    const d = info.descriptor || {};
    const quicBtn = document.querySelector('[data-protocol="quic"]');
    if (quicBtn) quicBtn.disabled = !d.isQuicSupported;
    const alwaysOn = document.querySelector('.switch[data-setting="alwaysOn"]');
    if (alwaysOn) alwaysOn.disabled = !(d.alwaysOnSupport && d.alwaysOnSupport !== 'None');
    const tracker = document.querySelector('.switch[data-setting="allowAnonymousTracker"]');
    if (tracker) tracker.disabled = !d.isAnonymousTrackerSupported;
  }

  function applyState(st) {
    if (!st) return;
    stError = st.lastError?.message ? String(st.lastError.message) : '';
    state.session = st.sessionInfo || null;
    state.sessionStatus = st.sessionStatus || null;
    state.splitState = st.splitTunnelingState || null;
    state.updater = st.updaterStatus || null;
    if (st.channelProtocol) state.protocol = String(st.channelProtocol).toUpperCase();

    const phase = phaseOf(st.connectionState);
    if (phase !== state.phase) {
      state.phase = phase;
      if (phase === 'connected') { startClock(); if (globe) globe.setActive(true); }
      else { stopClock(); if (globe) globe.setActive(false); }
    }

    if (st.sessionInfo?.createdTime) {
      const created = Date.parse(st.sessionInfo.createdTime);
      state.seconds = Number.isFinite(created) ? Math.max(0, Math.floor((Date.now() - created) / 1000)) : state.seconds;
    } else if (phase !== 'connected') state.seconds = 0;

    if (st.sessionInfo?.clientPublicIpAddress) state.ip = st.sessionInfo.clientPublicIpAddress;

    const traffic = st.sessionStatus?.sessionTraffic;
    if (traffic) {
      state.down = (traffic.received || 0) / 1073741824;
      state.up = (traffic.sent || 0) / 1048576;
      pushTraffic(traffic.received || 0, traffic.sent || 0, st.sessionInfo?.createdTime || null);
      const speed = st.sessionStatus.speed?.received;
      state.speed = typeof speed === 'number' ? speed * 8 / 1e6 : 0;
    } else {
      state.down = 0; state.up = 0; state.speed = 0;
    }

    applyModeUi(st.splitTunnelingState);
    renderAccount();
    render();
  }

  function onStatePoll(st) {
    if (!st) return;
    if (lastConfigTime && st.configTime && st.configTime !== lastConfigTime) {
      lastConfigTime = st.configTime;
      refreshInfo().catch(() => {});
    }
    applyState(st);
  }

  async function refreshInfo() {
    const info = await api.info();
    state.settings = info.userSettings || null;
    state.descriptor = info.descriptor || null;
    const profiles = Array.isArray(info.vpnProfileInfos) ? info.vpnProfileInfos : [];
    state.profiles = profiles;
    const currentId = info.userSettings?.vpnProfileId || info.state?.vpnProfile?.vpnProfileId || null;
    const profile = profiles.find(p => p.vpnProfileId === currentId) || profiles[0] || null;
    state.profile = profile;
    state.profileId = profile?.vpnProfileId || null;
    state.nodes = profile ? buildNodes(profile.locationInfos || []) : [];
    const sel = profile?.selectedLocationInfo?.serverLocation || info.state?.serverLocationInfo?.serverLocation;
    let idx = state.nodes.findIndex(n => n.id === sel);
    if (idx < 0) idx = state.nodes.findIndex(n => n.ready);
    state.node = idx >= 0 ? idx : 0;
    const pick = state.nodes[state.node];
    if (globe && pick && pick.lon !== null && pick.lat !== null) {
      globe.marker = [pick.lon, pick.lat];
      globe.rotateTo(pick.lon, pick.lat);
    }

    const code = info.userSettings?.cultureCode;
    if (code) {
      const lang = /^en/i.test(code) ? '英语' : /^zh/i.test(code) ? '中文简体' : null;
      if (lang && lang !== LANG) applyLang(lang, false);
    }

    applySettingsUi(info);
    renderVersion();
    renderConfig();
    updateLocLabel();
    renderPopover();
    render();
    checkConsent(info);
    lastConfigTime = info.state?.configTime || lastConfigTime;
  }

  async function initBackend() {
    live = await api.probe();
    if (!live) {
      await new Promise(resolve => setTimeout(resolve, 600));
      live = await api.probe();
    }
    if (!live) {
      if (/(?:^#|&)token=/.test(location.hash)) {
        apiBroken = true;
        stError = LANG === '英语' ? 'Cannot reach the local service.' : '无法连接本机服务。';
        render();
      }
      return;
    }
    try { await api.configure({ availableCultures: ['zh-CN', 'en'] }); } catch (_) {}
    await refreshInfo();
    applyState(await api.state());
    api.subscribe(onStatePoll, 1000);
  }

  async function putSettings(mutate) {
    if (!live || !state.settings) return false;
    const next = JSON.parse(JSON.stringify(state.settings));
    mutate(next);
    try {
      await api.setUserSettings(next);
      state.settings = next;
      return true;
    } catch (e) {
      stError = e.message;
      render();
      return false;
    }
  }

  function setProtocol(proto) {
    const map = { tcp: 'Tcp', udp: 'Udp', quic: 'Quic' };
    return putSettings(s => { s.channelProtocol = map[proto] || 'Udp'; });
  }

  function setMode(mode) {
    return putSettings(s => {
      const sp = s.splitTunneling || (s.splitTunneling = {});
      if (mode === 'global') { sp.enabled = false; }
      else if (mode === 'rules') { sp.enabled = true; sp.countryMode = 'ExcludeMyCountry'; sp.countries = []; }
      else if (mode === 'direct') { sp.enabled = true; sp.countryMode = 'IncludeList'; sp.countries = []; }
    });
  }

  function connect() {
    if (state.phase !== 'idle' || apiBroken || consentPending) return;
    if (live && !state.profile) {
      document.querySelector('#nav button[data-view="account"]')?.click();
      openCfg('添加配置');
      return;
    }
    state.phase = 'connecting';
    render();
    if (live) {
      const n = state.nodes[state.node];
      if (!n) { state.phase = 'idle'; render(); return; }
      api.connect({ vpnProfileId: state.profileId, serverLocation: n.id, planId: 'Normal' })
        .catch(e => { stError = e.message; state.phase = 'idle'; render(); });
      return;
    }
    setTimeout(() => {
      state.phase = 'connected';
      state.seconds = 0;
      state.speed = 0;
      render();
      startClock();
      if (globe) globe.setActive(true);
    }, 1200);
  }

  function disconnect() {
    if (state.phase !== 'connected') return;
    if (live) {
      state.phase = 'idle'; stopClock(); state.speed = 0; render(); if (globe) globe.setActive(false);
      api.disconnect().catch(e => { stError = e.message; render(); });
      return;
    }
    state.phase = 'idle';
    stopClock();
    state.speed = 0;
    state.seconds = 0;
    render();
    if (globe) globe.setActive(false);
  }

  els.connect.addEventListener('click', () => {
    state.phase === 'connected' ? disconnect() : connect();
  });

  /* ---------- 手机端：左上角三条杠 / 抽屉 ---------- */
  const menuBtn = $('#menu-btn');
  const scrim = $('#scrim');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn?.setAttribute('aria-expanded', String(open));
  }
  menuBtn?.addEventListener('click', e => {
    e.stopPropagation();
    setMenu(!document.body.classList.contains('menu-open'));
  });
  $('#nav-close')?.addEventListener('click', () => setMenu(false));
  scrim?.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- 导航 ---------- */
  $('#nav').addEventListener('click', e => {
    const btn = e.target.closest('button[data-view]');
    if (!btn) return;
    document.querySelectorAll('#nav button[data-view]').forEach(b => {
      b.classList.toggle('active', b === btn);
      if (b === btn) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.view').forEach(v => {
      v.hidden = v.id !== 'view-' + btn.dataset.view;
    });
    document.body.classList.toggle('subpage', btn.dataset.view !== 'home');
    setMenu(false);

  });

  $('#back-btn')?.addEventListener('click', () => {
    document.querySelector('#nav button[data-view="home"]').click();
  });

  /* ---------- 隐私政策 / 服务条款（直接打开 PDF） ---------- */
  function openDoc(kind) {
    const lang = LANG === '英语' ? 'en' : 'zh';
    window.open(`legal/${kind}-${lang}.pdf`, '_blank');
  }
  document.querySelectorAll('[data-doc]').forEach(btn => {
    btn.addEventListener('click', () => openDoc(btn.dataset.doc));
  });

  /* ---------- 检查更新（官方 updater） ---------- */
  const sheet = $('#update-sheet');
  function openUpdateSheet(available, version, failed = false) {
    if (!sheet) return;
    $('#sheet-title').textContent = failed ? t('检查更新失败') : available ? t('发现新版本') : t('已是最新版本');
    $('#sheet-ver').textContent = version ? 'v' + String(version).replace(/^v/i, '') : '';
    $('#sheet-notes').innerHTML = failed && stError ? `<p>${escapeHtml(stError)}</p>` : '';
    $('#update-cancel').hidden = !available;
    $('#update-go').textContent = available ? t('前往下载') : t('好的');
    sheet.dataset.update = available ? 'run' : '';
    sheet.hidden = false;
  }
  function openUpdateDemo(mode) {
    if (!sheet) return;
    const isNew = mode === 'new';
    $('#sheet-title').textContent = isNew ? '发现新版本' : '已是最新版本';
    $('#sheet-ver').textContent = isNew ? 'v0.1.2' : 'v0.1.1';
    $('#sheet-notes').innerHTML = isNew
      ? (LANG === '英语'
        ? '<p>– More regions in the location list</p><p>– Fixed an occasional reconnect failure</p><p>– Faster launch</p>'
        : '<p>– 节点列表支持更多地区</p><p>– 修复断开后重连偶发失败</p><p>– 启动速度优化</p>')
      : '';
    $('#update-cancel').hidden = !isNew;
    $('#update-go').textContent = isNew ? '前往下载' : '好的';
    sheet.dataset.update = '';
    sheet.hidden = false;
  }
  async function checkUpdate() {
    if (!live) { openUpdateDemo('latest'); return; }
    let result = 'Failed';
    try { result = await api.versionCheck(); } catch (e) { stError = e.message; render(); }
    try { applyState(await api.state()); } catch (_) {}
    const failed = result === 'Failed';
    const available = result === 'UpdateAvailable' || (!failed && Boolean(state.updater?.prompt));
    const version = available ? (state.updater?.publishInfo?.version || '') : (result === 'Latest' ? (state.descriptor?.version || '') : '');
    openUpdateSheet(available, version, failed);
  }
  if (sheet) {
    $('#go-update')?.addEventListener('click', () => { checkUpdate(); });
    $('#update-cancel')?.addEventListener('click', () => { sheet.hidden = true; });
    $('#update-go')?.addEventListener('click', () => {
      if (sheet.dataset.update === 'run' && live)
        api.startUpdate().catch(e => { stError = e.message; render(); });
      sheet.hidden = true;
    });
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.hidden = true; });
    const up = new URLSearchParams(location.search).get('update');
    if (up) openUpdateDemo(up === 'latest' ? 'latest' : 'new');
  }

  /* ---------- 首次启动隐私同意 ---------- */
  const consentSheet = $('#consent-sheet');
  const consentBody = $('#consent-body');
  let consentPending = false;

  function consentMarkdownToHtml(md) {
    const lines = String(md).replace(/\{appName\}/g, 'Isla vpn').split(/\r?\n/);
    let title = '';
    const paras = [];
    let cur = [];
    for (const raw of lines) {
      const line = raw.trim();
      if (/^#\s+/.test(line)) { if (!title) { title = line.replace(/^#\s+/, ''); continue; } }
      if (!line) { if (cur.length) { paras.push(cur.join(' ')); cur = []; } continue; }
      cur.push(line);
    }
    if (cur.length) paras.push(cur.join(' '));
    return { title, html: paras.map(p => `<p>${escapeHtml(p)}</p>`).join('') };
  }
  async function loadConsent() {
    const lang = LANG === '英语' ? 'en' : 'zh';
    let title = lang === 'en' ? 'Privacy notice' : '隐私提示';
    let html = lang === 'en'
      ? "<p>Isla vpn stores imported VPN profiles and the connection settings on this device so that it can establish a VPN connection. Your access key is handled by the VPN service on this device and is not embedded in this application package.</p><p>Before connecting, review Isla's Privacy Policy and Terms of Service in the application.</p>"
      : '<p>Isla vpn 会在这台设备上保存已导入的 VPN 配置和连接设置，以便建立 VPN 连接。接入码由本机 VPN 服务处理，不会被写入本应用安装包。</p><p>连接前，请在应用中阅读 Isla 的隐私政策和服务条款。</p>';
    try {
      const r = await fetch(`legal/consent-${lang}.md?v=3`);
      if (r.ok) {
        const parsed = consentMarkdownToHtml(await r.text());
        if (parsed.title) title = parsed.title;
        if (parsed.html) html = parsed.html;
      }
    } catch (_) { /* 保持内嵌文案 */ }
    const titleEl = $('#consent-title');
    if (titleEl) titleEl.textContent = title;
    if (consentBody) consentBody.innerHTML = html;
  }
  function checkConsent(info) {
    const required = Boolean(info?.descriptor?.isLicenseAgreementRequired) && info?.userSettings?.isLicenseAccepted !== true;
    if (required) loadConsent();
    consentPending = required;
    if (consentSheet) consentSheet.hidden = !required;
  }
  $('#consent-accept')?.addEventListener('click', async () => {
    if (!live) { consentPending = false; if (consentSheet) consentSheet.hidden = true; return; }
    const ok = await putSettings(s => { s.isLicenseAccepted = true; });
    if (ok) { consentPending = false; if (consentSheet) consentSheet.hidden = true; }
  });
  consentSheet?.querySelectorAll('[data-consent-doc]').forEach(btn => {
    btn.addEventListener('click', () => openDoc(btn.dataset.consentDoc));
  });

  /* ---------- 语言 ---------- */
  const langSheet = $('#lang-sheet');
  const langValue = $('#open-lang');
  const LANG_KEY = 'isla-lang';
  function renderLang(cur) {
    document.querySelectorAll('#lang-list .lang-row').forEach(b => b.classList.toggle('on', b.dataset.lang === cur));
    if (langValue) langValue.textContent = cur;
  }
  function renderVersion() {
    const v = state.descriptor?.version;
    if (!v) return;
    document.querySelectorAll('.nav-foot,.side-foot').forEach(el => { el.textContent = 'Isla vpn · ' + v; });
    const af = document.querySelector('.about-foot');
    if (af) af.textContent = (LANG === '英语' ? 'Powered by Isla' : '由 Isla 提供支持') + ' · ' + v;
  }
  function applyLang(lang, persist = true) {
    curLang = lang;
    LANG = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    renderLang(lang);
    translateDom();
    renderVersion();
    render();
    renderPopover();
    updateLocLabel();
    renderConfig();
    if (consentPending) loadConsent();
    if (persist && live && state.settings) {
      const code = lang === '英语' ? 'en' : 'zh-CN';
      if (state.settings.cultureCode !== code)
        putSettings(s => { s.cultureCode = code; });
    }
  }
  let curLang = '中文简体';
  try { curLang = localStorage.getItem(LANG_KEY) || '中文简体'; } catch (_) {}
  if (new URLSearchParams(location.search).get('lang') === 'en') { curLang = '英语'; }
  LANG = curLang;
  renderLang(curLang);
  $('#open-lang')?.addEventListener('click', () => { langSheet.hidden = false; });
  langSheet?.addEventListener('click', e => {
    if (e.target === langSheet) { langSheet.hidden = true; return; }
    const row = e.target.closest('.lang-row');
    if (!row) return;
    applyLang(row.dataset.lang);
    langSheet.hidden = true;
  });
  if (new URLSearchParams(location.search).get('lang') === '1') langSheet.hidden = false;

  /* ---------- 支持 ---------- */
  $('#mail-support')?.addEventListener('click', () => { location.href = 'mailto:support@isla.vpn'; });
  $('#export-log')?.addEventListener('click', async () => {
    if (!live) return;
    try {
      const text = await api.log();
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'isla-vpn-log.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    } catch (e) { stError = e.message; render(); }
  });

  /* ---------- 配置（接入码） ---------- */
  const cfgKey = 'isla-config';
  const cfgSlot = $('#config-slot');
  const cfgSheet = $('#config-sheet');
  const cfgInput = $('#config-input');
  const mask = v => v.length > 9 ? v.slice(0, 7) + '•'.repeat(Math.min(14, v.length - 7)) : v;
  const CFG_RE = /^(?:vh:(?:\/\/)?|vhkey:)[A-Za-z0-9+/=_-]{9,}$/;
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtBytes = n => {
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1073741824) return (n / 1073741824).toFixed(1) + ' GB';
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return Math.round(n) + ' B';
  };
  const fmtDate = iso => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const getCfg = () => {
    try {
      const v = localStorage.getItem(cfgKey) || '';
      if (v && !CFG_RE.test(v)) { localStorage.removeItem(cfgKey); return ''; }   /* 存进去的脏值一律当没配置 */
      return v;
    } catch (_) { return ''; }
  };
  const showCfgError = msg => {
    const err = $('#config-err');
    if (!err) return;
    err.textContent = msg || t('接入码无效：应以 vh: 开头，且长度不少于 12 位。');
    err.hidden = false;
  };
  const hideCfgError = () => { const err = $('#config-err'); if (err) err.hidden = true; };

  function renderConfig() {
    if (live) {
      const p = state.profile;
      if (p) {
        const label = [p.vpnProfileName, (p.hostNames || []).join(', ')].filter(Boolean).join(' · ');
        cfgSlot.innerHTML = `<div class="config-row"><code>${escapeHtml(label)}</code><button class="btn-ghost" id="edit-config">${t('修改')}</button></div>`;
        $('#edit-config').addEventListener('click', () => openCfg('修改配置'));
      } else {
        cfgSlot.innerHTML = `<button class="config-empty" id="add-config"><span>${t('添加配置')}</span><i>＋</i></button>`;
        $('#add-config').addEventListener('click', () => openCfg('添加配置'));
      }
      renderAccount();
      return;
    }
    const v = getCfg();
    const planName = $('#plan-name'), planExp = $('#plan-exp'), planUse = $('#plan-usage'), dev = $('#device-card');
    if (planName) {
      planName.textContent = v ? 'Premium' : t('未开通');
      planName.style.color = v ? '' : 'var(--text3)';
      planExp.textContent = v ? '2026-10-05 到期' : '';
      planUse.textContent = v ? t('本月已用 12.4 GB') : t('添加配置后显示套餐与用量');
      if (dev) dev.hidden = !v;
    }
    if (v) {
      cfgSlot.innerHTML = '<div class="config-row"><code>' + escapeHtml(mask(v)) + '</code><button class="btn-ghost" id="edit-config">' + t('修改') + '</button></div>';
      $('#edit-config').addEventListener('click', () => openCfg('修改配置'));
    } else {
      cfgSlot.innerHTML = '<button class="config-empty" id="add-config"><span>' + t('添加配置') + '</span><i>＋</i></button>';
      $('#add-config').addEventListener('click', () => openCfg('添加配置'));
    }
  }

  function renderAccount() {
    if (!live) return;
    const planName = $('#plan-name'), planExp = $('#plan-exp'), planUse = $('#plan-usage'), dev = $('#device-card');
    const p = state.profile;
    const ai = state.session?.accessInfo || null;
    if (planName) {
      planName.textContent = p ? (p.isPremium ? 'Premium' : t('免费')) : t('未开通');
      planName.style.color = p ? '' : 'var(--text3)';
    }
    if (planExp) planExp.textContent = p && ai?.expirationTime ? `${fmtDate(ai.expirationTime)} ${LANG === '英语' ? 'expires' : '到期'}` : '';
    if (planUse) {
      if (!p) planUse.textContent = t('添加配置后显示套餐与用量');
      else if (ai && state.sessionStatus?.cycleTraffic) {
        const cy = state.sessionStatus.cycleTraffic;
        const used = (cy.received || 0) + (cy.sent || 0);
        planUse.textContent = ai.maxCycleTraffic ? `${fmtBytes(used)} / ${fmtBytes(ai.maxCycleTraffic)}` : `${t('本次已用')} ${fmtBytes(used)}`;
      } else planUse.textContent = t('连接后显示用量');
    }
    if (dev) {
      const summary = ai?.devicesSummary;
      dev.hidden = !(p && summary);
      if (summary) {
        const used = $('#device-used');
        if (used) used.textContent = `${summary.deviceCount || 0} / ${ai.maxDeviceCount || 0}`;
        const name = $('#device-name');
        if (name) name.textContent = t('本机');
        const stateEl = $('#device-state');
        if (stateEl) stateEl.textContent = t('已激活');
      }
    }
  }

  function openCfg(title) {
    $('#config-title').textContent = t(title);
    cfgInput.value = live ? '' : getCfg();
    cfgInput.classList.remove('invalid');
    hideCfgError();
    cfgSheet.hidden = false;
    setTimeout(() => cfgInput.focus(), 30);
  }
  $('#config-cancel')?.addEventListener('click', () => { cfgSheet.hidden = true; });
  async function saveConfig() {
    const v = cfgInput.value.trim();
    if (!CFG_RE.test(v)) {
      cfgInput.classList.add('invalid');
      showCfgError(t('接入码无效：应以 vh: 开头，且长度不少于 12 位。'));
      return;
    }
    cfgInput.classList.remove('invalid');
    hideCfgError();
    if (live) {
      try {
        const oldId = state.profileId;
        const added = await api.addAccessKey(v);
        cfgInput.value = '';
        if (oldId && added?.vpnProfileId && oldId !== added.vpnProfileId) {
          try { await api.deleteProfile(oldId); } catch (_) {}
        }
        const settings = JSON.parse(JSON.stringify(state.settings || {}));
        if (added?.vpnProfileId) settings.vpnProfileId = added.vpnProfileId;
        try { await api.setUserSettings(settings); state.settings = settings; } catch (_) {}
        cfgSheet.hidden = true;
        await refreshInfo();
        const row = document.querySelector('.config-row');
        if (row) { row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 900); }
      } catch (e) {
        showCfgError(e.message || '');
      }
      return;
    }
    try { localStorage.setItem(cfgKey, v); } catch (_) {}
    cfgSheet.hidden = true;
    renderConfig();
    const row = document.querySelector('.config-row');
    if (row) { row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 900); }
  }
  $('#config-save')?.addEventListener('click', saveConfig);
  cfgInput?.addEventListener('keydown', e => { if (e.key === 'Enter') saveConfig(); });
  cfgInput?.addEventListener('input', () => { cfgInput.classList.remove('invalid'); hideCfgError(); });
  cfgSheet?.addEventListener('click', e => { if (e.target === cfgSheet) cfgSheet.hidden = true; });
  renderConfig();
  const qp = new URLSearchParams(location.search);
  const inHost = qp.get('shell') === '1' || /(?:^#|&)token=/.test(location.hash) || Boolean(window.chrome?.webview);
  if (inHost) document.body.classList.add('shell');
  if (qp.get('reset')) { try { localStorage.removeItem(cfgKey); } catch (_) {} }
  if (qp.get('node') !== null) setTimeout(() => selectNode(Number(qp.get('node'))), 2600);
  if (qp.get('loc')) setTimeout(() => { const pop = document.getElementById('loc-pop'); if (pop) pop.hidden = false; }, 2400);
  if (qp.get('cfgopen')) openCfg(getCfg() ? '修改配置' : '添加配置');
  if (qp.get('cfgbad')) { openCfg('添加配置'); cfgInput.value = 'abc123'; setTimeout(saveConfig, 60); }
  if (new URLSearchParams(location.search).get('config')) { try { localStorage.setItem(cfgKey, 'vh:8f3c92d1e4c7b0a5f63d'); } catch (_) {} renderConfig(); }

  /* ---------- 位置弹层 ---------- */
  const setLocOpen = open => { els.pop.hidden = !open; els.locBtn.setAttribute('aria-expanded', String(open)); };
  els.locBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (live && !state.nodes.length) {
      document.querySelector('#nav button[data-view="account"]')?.click();
      openCfg('添加配置');
      return;
    }
    setLocOpen(els.pop.hidden);
  });
  document.addEventListener('click', () => setLocOpen(false));
  els.pop.addEventListener('click', e => {
    e.stopPropagation();
    const cell = e.target.closest('.loc-cell[data-i]');
    if (!cell) return;
    selectNode(Number(cell.dataset.i), true);
    setLocOpen(false);
  });

  /* ---------- 开关 / 分段 ---------- */
  document.addEventListener('click', e => {
    const sw = e.target.closest('.switch');
    if (sw) {
      if (sw.disabled) return;
      if (live && !sw.dataset.setting) return;
      sw.classList.toggle('on');
      sw.setAttribute('aria-checked', sw.classList.contains('on') ? 'true' : 'false');
      if (live && sw.dataset.setting) {
        const key = sw.dataset.setting;
        const on = sw.classList.contains('on');
        putSettings(s => { s[key] = on; }).then(ok => {
          if (!ok) {
            sw.classList.toggle('on', !on);
            sw.setAttribute('aria-checked', String(!on));
          }
        });
      }
      return;
    }
    const seg = e.target.closest('[data-seg] button');
    if (seg) {
      if (seg.disabled) return;
      const parent = seg.parentElement;
      parent.querySelectorAll('button').forEach(b => {
        const on = b === seg;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (live) {
        if (seg.dataset.protocol) setProtocol(seg.dataset.protocol);
        else if (seg.dataset.mode) setMode(seg.dataset.mode);
      }
    }
  });

  /* ---------- 演示参数 ---------- */
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  const startView = params.get('view');
  if (params.get('theme') === 'purple') document.documentElement.dataset.theme = 'purple';
  if (startView) {
    const btn = document.querySelector(`#nav button[data-view="${startView}"]`);
    if (btn) btn.click();
  }

  fitWindow();
  initBackend();
  document.querySelectorAll('.seg').forEach(seg => {
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'));
  });
  document.querySelectorAll('.switch').forEach(sw => {
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', sw.classList.contains('on') ? 'true' : 'false');
  });
  renderPopover();
  render();
  translateDom();
  if (typeof updateLocLabel === 'function') updateLocLabel();


  if (demo === 'connected') {
    state.phase = 'connected';
    state.seconds = 3749;
    state.speed = 82.6;
    state.down = 2.0;
    state.up = 537;
    render();
    startClock();
    setTimeout(() => globe && globe.setActive(true), 1200);
  }

  // 本地预览隐私同意页：?consent=1
  if (params.get('consent') === '1') {
    consentPending = true;
    if (consentSheet) consentSheet.hidden = false;
    loadConsent();
  }
})();
