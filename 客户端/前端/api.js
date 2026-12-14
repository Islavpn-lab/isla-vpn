/* 本地守护进程 API 客户端：后端没起来时全部返回 null，界面继续用假数据 */
const BASE = 'http://127.0.0.1:28900/api';

const withTimeout = async (p, ms = 900) => {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try { return await p(ctl.signal); } catch (_) { return null; } finally { clearTimeout(t); }
};

const jget = (path) => withTimeout(async signal => {
  const r = await fetch(BASE + path, { signal });
  if (!r.ok) return null;
  return r.json();
});

const jpost = (path, body) => withTimeout(async signal => {
  const r = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
    signal
  });
  return r.ok ? (r.headers.get('content-type') || '').includes('json') ? r.json() : {} : null;
});

export const api = {
  async probe() {
    const s = await jget('/status');
    return Boolean(s && typeof s.state === 'string' && !s.error);   /* 引擎没配好就继续用演示数据 */
  },
  status: () => jget('/status'),
  locations: () => jget('/locations'),
  connect: (locationId, line) => jpost('/connect', { locationId, line }),
  disconnect: () => jpost('/disconnect'),
  setLang: (lang) => jpost('/settings/lang', { lang }),
  setMode: (mode) => jpost('/settings/mode', { mode }),
  setProtocol: (protocol) => jpost('/settings/protocol', { protocol }),

  /** 订阅状态推送；后端不支持 SSE 时返回 null */
  subscribe(onStatus) {
    if (typeof EventSource === 'undefined') return null;
    try {
      const es = new EventSource(BASE + '/events');
      es.onmessage = e => { try { onStatus(JSON.parse(e.data)); } catch (_) {} };
      es.onerror = () => {};
      return es;
    } catch (_) { return null; }
  }
};
