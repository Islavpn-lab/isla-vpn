/* VpnHood 官方本地 API 客户端。
   页面由本机 Web Host 提供，API 同源在 /api 下；本地调用要带页面地址 #token=… 里的令牌，
   官方要求放在 Authorization: Bearer 头里（不发 Cookie）。
   没有官方 API（本地静态预览）时 probe() 返回 false，界面继续用演示数据。 */

const BASE = '/api';

function localToken() {
  const m = /(?:^#|&)token=([^&]+)/.exec(location.hash || '');
  return m ? decodeURIComponent(m[1]) : '';
}

function queryString(query) {
  if (!query) return '';
  const parts = [];
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v));
  }
  return parts.length ? '?' + parts.join('&') : '';
}

async function request(method, path, { query, body, timeout = 12000, text = false } = {}) {
  const headers = { Accept: 'application/json' };
  const token = localToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(BASE + '/' + path + queryString(query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: 'same-origin'
    });
    if (!response.ok) {
      let apiError = null;
      try { apiError = await response.json(); } catch (_) { /* 非 JSON 错误体 */ }
      const error = new Error((apiError && apiError.message) || ('HTTP ' + response.status));
      error.status = response.status;
      error.apiError = apiError;
      throw error;
    }
    if (response.status === 204) return null;
    if (text) return response.text();
    const contentType = response.headers.get('content-type') || '';
    return contentType.includes('json') ? response.json() : response.text();
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  async probe() {
    try { await request('GET', 'app/info'); return true; } catch (_) { return false; }
  },
  info: () => request('GET', 'app/info'),
  state: () => request('GET', 'app/state'),
  configure: (params) => request('PATCH', 'app/configure', { body: params }),

  connect: ({ vpnProfileId, serverLocation, planId = 'Normal' } = {}) =>
    request('POST', 'app/connect', { query: { vpnProfileId, serverLocation, planId } }),
  disconnect: () => request('POST', 'app/disconnect'),

  setUserSettings: (settings) => request('PUT', 'app/user-settings', { body: settings }),
  versionCheck: () => request('POST', 'app/version-check'),
  startUpdate: () => request('POST', 'app/start-update'),

  addAccessKey: (accessKey) => request('PUT', 'vpn-profiles/access-keys', { query: { accessKey } }),
  deleteProfile: (id) => request('DELETE', 'vpn-profiles/' + encodeURIComponent(id)),

  log: () => request('GET', 'app/log.txt', { text: true, timeout: 20000 }),

  /** 官方 API 没有推送：官方界面也是每秒读一次状态。返回停止函数。 */
  subscribe(onState, intervalMs = 1000) {
    let stopped = false;
    let timer = null;
    const tick = async () => {
      if (stopped) return;
      try {
        const state = await request('GET', 'app/state');
        if (!stopped) onState(state);
      } catch (_) { /* API 暂时不可达时下一拍再试 */ }
      if (!stopped) timer = setTimeout(tick, intervalMs);
    };
    tick();
    return () => { stopped = true; if (timer) clearTimeout(timer); };
  }
};
