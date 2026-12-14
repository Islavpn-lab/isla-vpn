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
  '新加坡': 'Singapore', '美国': 'United States', '东京': 'Tokyo', '伦敦': 'London'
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
function playIntro() {
  const splash = document.getElementById('splash');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.body.classList.remove('intro'); splash?.remove(); return; }
  setTimeout(() => {
    document.body.classList.remove('intro');      // 主页开始自下而上展开
    document.body.classList.add('splash-done');   // 黑底淡出
    setTimeout(() => splash?.remove(), 600);
  }, 1450);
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
    ip: '206.189.91.251',
    down: 2.0,                // GB 今日累计
    up: 537,                  // MB 今日累计
    speed: 0,
    lines: [{ key: 'main', label: '首选', proto: 'UDP' }, { key: 'backup', label: '备选', proto: 'TCP' }],
    line: 'main',
    auto: false,
    nodes: [
      { id: 'sg', flag: '🇸🇬', name: '新加坡', sub: 'Singapore', lon: 103.8, lat: 1.35, ready: true, latency: 42 },
      { id: 'us', flag: '🇺🇸', name: '美国', sub: 'United States', lon: -122.4, lat: 37.8, ready: true, latency: 168 },
      { id: 'jp', flag: '🇯🇵', name: '东京', sub: 'Tokyo', lon: 139.7, lat: 35.7, ready: false },
      { id: 'uk', flag: '🇬🇧', name: '伦敦', sub: 'London', lon: -0.12, lat: 51.5, ready: false }
    ],
    node: 0
  };

  const els = {
    pill: $('#pill'), pillText: $('#pill-text'),
    connect: $('#connect'), connectLabel: $('#connect-label'),
    state: $('#state'), stateText: $('#state-text'),
    ip: $('#ip'), duration: $('#duration'), speed: $('#speed'), today: $('#today'), metaDuration: $('#meta-duration'),
    chart: $('#chart'), meter: $('#meter'), down: $('#down'), up: $('#up'),
    locBtn: $('#loc-btn'), locFlag: $('#loc-flag'), locName: $('#loc-name'), locSub: $('#loc-sub'),
    pop: $('#loc-pop'), globe: $('#globe'), marker: $('#marker')
  };

  /* ---------- 今日流量柱状图 ---------- */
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
    // With the daemon online, traffic and speed are engine measurements.  Only
    // bridge the tiny gap between one-second SSE updates; never fabricate them.
    if (live) {
      timer = setInterval(() => { state.seconds++; render(); }, 1000);
      return;
    }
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
    const n0 = state.nodes[state.node];
    globe = createGlobe(els.globe, { lon: n0.lon, lat: n0.lat, markerEl: els.marker });
    if (state.phase === 'connected') globe.setActive(true);
    window.__globe = globe;
  };
  if (document.readyState === 'complete') requestAnimationFrame(() => requestAnimationFrame(bootGlobe));
  else window.addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(bootGlobe)));

  function linesFor(node) {
    return node?.lines?.length ? node.lines : state.lines;
  }

  function selectNode(i, line, connectNow = false) {
    const n = state.nodes[i];
    if (!n || !n.ready) return;
    state.node = i;
    if (line) state.line = line;
    updateLocLabel();
    renderPopover();
    if (globe) { globe.marker = [n.lon, n.lat]; globe.rotateTo(n.lon, n.lat); }
    if (live && connectNow) api.connect(n.id, state.line);
  }

  function updateLocLabel() {
    const n = state.nodes[state.node];
    if (!n) return;
    const ln = linesFor(n).find(l => l.key === state.line);
    els.locFlag.textContent = n.flag;
    els.locName.textContent = t(n.name);
    const line = ln ? (LANG === '英语' ? t(ln.label) + ' line' : t(ln.label) + '线路') : '';
    els.locSub.textContent = [n.sub, line].filter(Boolean).join(' · ');
  }

  function renderPopover() {
    const best = state.nodes.filter(n => n.ready).sort((a, b) => a.latency - b.latency)[0];
    const cells = [{ auto: true, best }];
    state.nodes.forEach((n, i) => {
      if (!n.ready) { cells.push({ i, n, line: null }); return; }
      linesFor(n).forEach(l => cells.push({ i, n, line: l }));
    });
    els.pop.innerHTML = cells.map(c => {
      if (c.auto) {
        return `<button class="loc-cell auto ${state.auto ? 'on' : ''}" data-auto="1">
          <span class="bolt">⚡</span><b>${t('最快')}</b><em>（${LANG === '英语' ? 'recommended' : '推荐'}）</em></button>`;
      }
      const { n, i, line } = c;
      if (!line) return `<div class="loc-cell off" aria-disabled="true"><span>${n.flag}</span><b>${n.name}</b><em>${t('即将上线')}</em></div>`;
      const on = !state.auto && i === state.node && line.key === state.line;
      return `<button class="loc-cell ${on ? 'on' : ''}" data-i="${i}" data-line="${line.key}">
        <span>${n.flag}</span><b>${t(n.name)}</b><em>（${t(line.label)}）</em></button>`;
    }).join('');
  }

  /* ---------- 连接 / 断开 ---------- */
  /* ---------- 本地守护进程（后端起来后自动接管） ---------- */
  let live = false;
  let sse = null;
  function applyStatus(st) {
    if (!st) return;
    stError = typeof st.error === 'string' ? st.error : '';
    const phase = st.state === 'connected' ? 'connected' : st.state === 'connecting' ? 'connecting' : 'idle';
    if (phase !== state.phase) {
      state.phase = phase;
      if (phase === 'connected') { startClock(); if (globe) globe.setActive(true); }
      else { stopClock(); if (globe) globe.setActive(false); }
    }
    if (typeof st.durationSec === 'number') state.seconds = Math.floor(st.durationSec);
    if (typeof st.speedMbps === 'number') state.speed = st.speedMbps;
    if (typeof st.bytesDown === 'number') state.down = st.bytesDown / 1073741824;
    if (typeof st.bytesUp === 'number') state.up = st.bytesUp / 1048576;
    if (st.ip) state.ip = st.ip;
    if (st.locationId) {
      const i = state.nodes.findIndex(n => n.id === st.locationId);
      if (i >= 0 && i !== state.node) { state.node = i; updateLocLabel(); renderPopover(); if (globe) globe.rotateTo(state.nodes[i].lon, state.nodes[i].lat); }
    }
    render();
  }

  function applyLocations(locations) {
    if (!Array.isArray(locations) || !locations.length) return;
    const nodes = locations
      .filter(n => n && typeof n.id === 'string')
      .map(n => ({
        id: n.id, flag: n.flag || '🌐', name: n.name || n.nameEn || n.id,
        sub: n.nameEn || n.name || n.id, lon: Number(n.lon) || 0,
        lat: Number(n.lat) || 0, ready: Boolean(n.ready),
        latency: Number(n.latency) || 0, lines: Array.isArray(n.lines) ? n.lines : []
      }));
    if (!nodes.length) return;
    const selectedId = state.nodes[state.node]?.id;
    state.nodes = nodes;
    const selected = nodes.findIndex(n => n.id === selectedId);
    state.node = selected >= 0 ? selected : Math.max(0, nodes.findIndex(n => n.ready));
    state.line = linesFor(nodes[state.node])[0]?.key || 'main';
    updateLocLabel();
    renderPopover();
  }
  async function initBackend() {
    live = await api.probe();
    if (!live) return;
    const [status, locations] = await Promise.all([api.status(), api.locations()]);
    applyLocations(locations);
    applyStatus(status);
    sse = api.subscribe(applyStatus);
  }

  function connect() {
    if (state.phase !== 'idle') return;
    state.phase = 'connecting';
    render();
    if (live) { api.connect(state.nodes[state.node].id, state.line); return; }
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
    if (live) { api.disconnect(); state.phase = 'idle'; stopClock(); state.speed = 0; render(); if (globe) globe.setActive(false); return; }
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

  /* ---------- 检查更新（展示用，真实版本走后端接口） ---------- */
  const sheet = $('#update-sheet');
  const NOTES_NEW = () => LANG === '英语'
    ? '<p>– More regions in the location list</p><p>– Fixed an occasional reconnect failure</p><p>– Faster launch</p>'
    : '<p>– 节点列表支持更多地区</p><p>– 修复断开后重连偶发失败</p><p>– 启动速度优化</p>';
  const NOTES_LATEST = '<p>你正在使用最新版本，没有需要更新的内容。</p>';
  function openUpdate(mode) {
    if (!sheet) return;
    const isNew = mode === 'new';
    $('#sheet-title').textContent = isNew ? '发现新版本' : '已是最新版本';
    $('#sheet-ver').textContent = isNew ? 'v0.1.2' : 'v0.1.1';
    $('#sheet-notes').innerHTML = isNew ? NOTES_NEW() : '';
    $('#update-cancel').hidden = !isNew;
    $('#update-go').textContent = isNew ? '前往下载' : '好的';
    sheet.hidden = false;
  }
  if (sheet) {
    $('#go-update')?.addEventListener('click', () => openUpdate('latest'));
    $('#update-cancel')?.addEventListener('click', () => { sheet.hidden = true; });
    $('#update-go')?.addEventListener('click', () => { sheet.hidden = true; });
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.hidden = true; });
    const up = new URLSearchParams(location.search).get('update');
    if (up) openUpdate(up === 'latest' ? 'latest' : 'new');
  }

  /* ---------- 语言 ---------- */
  const langSheet = $('#lang-sheet');
  const langValue = $('#open-lang');
  const LANG_KEY = 'isla-lang';
  function renderLang(cur) {
    document.querySelectorAll('#lang-list .lang-row').forEach(b => b.classList.toggle('on', b.dataset.lang === cur));
    if (langValue) langValue.textContent = cur;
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
    curLang = row.dataset.lang;
    try { localStorage.setItem(LANG_KEY, curLang); } catch (_) {}
    if (live) api.setLang(curLang === '英语' ? 'en' : 'zh');
    renderLang(curLang);
    if (new URLSearchParams(location.search).get('lang') === 'en') { curLang = '英语'; }
  LANG = curLang;
    translateDom();
    render();
    renderPopover();
    langSheet.hidden = true;
  });
  if (new URLSearchParams(location.search).get('lang') === '1') langSheet.hidden = false;

  /* ---------- 支持 ---------- */
  $('#mail-support')?.addEventListener('click', () => { location.href = 'mailto:support@isla.vpn'; });
  $('#export-log')?.addEventListener('click', () => { /* 接守护进程导出日志 */ });

  /* ---------- 配置（接入码） ---------- */
  const cfgKey = 'isla-config';
  const cfgSlot = $('#config-slot');
  const cfgSheet = $('#config-sheet');
  const cfgInput = $('#config-input');
  const mask = v => v.length > 9 ? v.slice(0, 7) + '•'.repeat(Math.min(14, v.length - 7)) : v;
  const CFG_RE = /^vh:[A-Za-z0-9_-]{9,}$/;
  const getCfg = () => {
    try {
      const v = localStorage.getItem(cfgKey) || '';
      if (v && !CFG_RE.test(v)) { localStorage.removeItem(cfgKey); return ''; }   /* 存进去的脏值一律当没配置 */
      return v;
    } catch (_) { return ''; }
  };
  function renderConfig() {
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
      cfgSlot.innerHTML = '<div class="config-row"><code>' + mask(v) + '</code><button class="btn-ghost" id="edit-config">修改</button></div>';
      $('#edit-config').addEventListener('click', () => openCfg('修改配置'));
    } else {
      cfgSlot.innerHTML = '<button class="config-empty" id="add-config"><span>添加配置</span><i>＋</i></button>';
      $('#add-config').addEventListener('click', () => openCfg('添加配置'));
    }
  }
  function openCfg(title) {
    $('#config-title').textContent = t(title);
    cfgInput.value = getCfg();
    cfgSheet.hidden = false;
    setTimeout(() => cfgInput.focus(), 30);
  }
  $('#config-cancel')?.addEventListener('click', () => { cfgSheet.hidden = true; });
  function saveConfig() {
    const v = cfgInput.value.trim();
    const ok = CFG_RE.test(v);
    if (v && !ok) {
      cfgInput.classList.add('invalid');
      $('#config-err').hidden = false;
      return;
    }
    cfgInput.classList.remove('invalid');
    $('#config-err').hidden = true;
    try { v ? localStorage.setItem(cfgKey, v) : localStorage.removeItem(cfgKey); } catch (_) {}
    cfgSheet.hidden = true;
    renderConfig();
    const row = document.querySelector('.config-row');
    if (row) { row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 900); }
  }
  $('#config-save')?.addEventListener('click', saveConfig);
  cfgInput?.addEventListener('keydown', e => { if (e.key === 'Enter') saveConfig(); });
  cfgInput?.addEventListener('input', () => { cfgInput.classList.remove('invalid'); $('#config-err').hidden = true; });
  cfgSheet?.addEventListener('click', e => { if (e.target === cfgSheet) cfgSheet.hidden = true; });
  renderConfig();
  const qp = new URLSearchParams(location.search);
  if (qp.get('shell') === '1') document.body.classList.add('shell');
  if (qp.get('reset')) { try { localStorage.removeItem(cfgKey); } catch (_) {} }
  if (qp.get('node') !== null) setTimeout(() => selectNode(Number(qp.get('node')), 'main'), 2600);
  if (qp.get('loc')) setTimeout(() => { const pop = document.getElementById('loc-pop'); if (pop) pop.hidden = false; }, 2400);
  if (qp.get('cfgopen')) openCfg(getCfg() ? '修改配置' : '添加配置');
  if (qp.get('cfgbad')) { openCfg('添加配置'); cfgInput.value = 'abc123'; setTimeout(saveConfig, 60); }
  if (new URLSearchParams(location.search).get('config')) { try { localStorage.setItem(cfgKey, 'vh:8f3c92d1e4c7b0a5f63d'); } catch (_) {} renderConfig(); }

  /* ---------- 位置弹层 ---------- */
  const setLocOpen = open => { els.pop.hidden = !open; els.locBtn.setAttribute('aria-expanded', String(open)); };
  els.locBtn.addEventListener('click', e => { e.stopPropagation(); setLocOpen(els.pop.hidden); });
  document.addEventListener('click', () => setLocOpen(false));
  els.pop.addEventListener('click', e => {
    e.stopPropagation();
    const auto = e.target.closest('.loc-cell[data-auto]');
    if (auto) {
      const best = state.nodes.filter(n => n.ready).sort((a, b) => a.latency - b.latency)[0];
      const idx = state.nodes.indexOf(best);
      selectNode(idx, 'main', true);
      state.auto = true;
      els.locSub.textContent = LANG === '英语' ? 'Auto' : '自动';
      renderPopover();
      setLocOpen(false);
      return;
    }
    const cell = e.target.closest('.loc-cell[data-i]');
    if (!cell) return;
    selectNode(Number(cell.dataset.i), cell.dataset.line, true);
    state.auto = false;
    setLocOpen(false);
  });

  /* ---------- 开关 / 分段 ---------- */
  document.addEventListener('click', e => {
    const sw = e.target.closest('.switch');
    if (sw) { sw.classList.toggle('on'); sw.setAttribute('aria-checked', sw.classList.contains('on') ? 'true' : 'false'); return; }
    const seg = e.target.closest('[data-seg] button');
    if (seg) {
      seg.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === seg); b.setAttribute('aria-pressed', b === seg ? 'true' : 'false'); });
      if (live) {
        const buttons = [...seg.parentElement.querySelectorAll('button')];
        const isMode = buttons.some(b => ['全局', '规则', '直连'].includes(b.textContent.trim()));
        if (isMode) api.setMode({ '全局': 'global', '规则': 'rules', '直连': 'direct' }[seg.textContent.trim()]);
        else api.setProtocol(seg.textContent.trim().toLowerCase());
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
    render();
    startClock();
    setTimeout(() => globe && globe.setActive(true), 1200);
  }
})();
