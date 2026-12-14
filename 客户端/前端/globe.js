const D2R = Math.PI / 180;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* 球面坐标（与地图掩膜的经纬度对应） */
const toSphere = (latDeg, lonDeg) => {
  const la = latDeg * D2R, lo = lonDeg * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
};

/* 物体方向 → 视线方向 */
function rotate(phi, theta, s) {
  const c = Math.cos(theta), e = Math.sin(theta);
  const d = Math.cos(phi), f = Math.sin(phi);
  const [sx, sy, sz] = s;
  return [
    d * sx + f * sz,
    f * e * sx + c * sy - d * e * sz,
    -f * c * sx + e * sy + d * c * sz
  ];
}

/* 解出把节点转到目标视线方向的 phi / theta */
function solve(s, target) {
  const p0 = Math.atan2(-s[2], s[0]);
  const t0 = Math.asin(Math.max(-1, Math.min(1, s[1])));
  const f = (p, t) => {
    const v = rotate(p, t, s);
    const err = (v[0] - target[0]) ** 2 + (v[1] - target[1]) ** 2 + (v[2] - target[2]) ** 2;
    return err + 2e-3 * (wrap(p - p0) ** 2 + (t - t0) ** 2);
  };
  let p = p0, t = t0, sp = 0.4, st = 0.4, e0 = f(p, t);
  for (let i = 0; i < 3000 && e0 > 1e-13; i++) {
    const ep = f(p + sp, t);
    if (ep < e0) { p += sp; e0 = ep; } else { const em = f(p - sp, t); if (em < e0) { p -= sp; e0 = em; } }
    const et = f(p, t + st);
    if (et < e0) { t += st; e0 = et; } else { const em = f(p, t - st); if (em < e0) { t -= st; e0 = em; } }
    sp *= 0.996; st *= 0.996;
  }
  return { phi: p, theta: t };
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform mat3 uRotT;
uniform sampler2D uMask;
uniform vec3 uLand;
uniform vec3 uOcean;

const float PI = 3.14159265;

void main(){
  vec2 b = vUv * 2.0 - 1.0;
  float c = dot(b, b);
  if (c > 0.64) { gl_FragColor = vec4(0.0); return; }

  float z = sqrt(0.64 - c);
  vec3 view = normalize(vec3(b, z));
  vec3 obj = uRotT * view;

  float lat = asin(clamp(obj.y, -1.0, 1.0));
  float lon = atan(-obj.z, obj.x);
  vec2 uv = vec2(lon / (2.0 * PI) + 0.5, 0.5 - lat / PI);

  float land = texture2D(uMask, uv).r;

  vec3 light = normalize(vec3(-0.45, 0.55, 0.70));
  float lam = clamp(dot(view, light), 0.0, 1.0);
  vec3 col = mix(uOcean, uLand, step(0.45, land));
  col *= (0.70 + 0.55 * lam);

  float edge = smoothstep(0.64, 0.63, c);
  gl_FragColor = vec4(col, edge);
}`;

export function createGlobe(canvas, { lon, lat, markerEl }) {
  const bg = canvas.parentElement;
  const w = bg.clientWidth || 900;
  const h = bg.clientHeight || 600;

  const mobile = w < 700;
  const R = mobile ? Math.max(w * .95, h * .62) : Math.max(w * .62, h * 1.05);
  const size = Math.round(R * 2);
  const cx = w / 2;
  const anchorY = mobile ? h * 0.78 : h - 150;
  const cy = anchorY + (mobile ? 0.55 : 0.4) * R;

  canvas.style.position = 'absolute';
  canvas.style.left = Math.round(cx - R) + 'px';
  canvas.style.top = Math.round(cy - R) + 'px';
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  canvas.width = size;
  canvas.height = size;

  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: true });

  /* 锚点在球面上的视线方向 */
  const bY = 1 - 2 * ((anchorY - (cy - R)) / size);
  const bz = Math.sqrt(Math.max(0, 0.64 - bY * bY));
  const target = [0, bY / 0.8, bz / 0.8];

  let node = [lat, lon];
  let s = toSphere(lat, lon);
  let cur = solve(s, target);
  let phi = cur.phi, theta = cur.theta;
  let from = null, to = null, t0 = 0, dur = 1100;
  let active = false, spinUntil = 0;

  const prog = gl.createProgram();
  const mk = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(sh));
    return sh;
  };
  gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRotT = gl.getUniformLocation(prog, 'uRotT');
  const uMask = gl.getUniformLocation(prog, 'uMask');
  gl.uniform3fv(gl.getUniformLocation(prog, 'uLand'), [0x2B / 255, 0x2F / 255, 0x3A / 255]);
  gl.uniform3fv(gl.getUniformLocation(prog, 'uOcean'), [0x0B / 255, 0x0C / 255, 0x11 / 255]);
  gl.uniform1i(uMask, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  };
  img.src = 'assets/land-mask.png';

  /* 每帧把旋转矩阵转置后传给着色器：object = Lᵀ · view */
  const frame = () => {
    const c = Math.cos(theta), e = Math.sin(theta);
    const d = Math.cos(phi), f = Math.sin(phi);
    /* L 的行 */
    /* L 的行（作为列传入，得到的就是 Lᵀ） */
    const m = [
      d, 0, f,
      f * e, c, -d * e,
      -f * c, e, d * c
    ];
    gl.uniformMatrix3fv(uRotT, false, m);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const place = () => {
    if (!markerEl) return;
    const v = rotate(phi, theta, s);
    if (!active || v[2] < 0.04) { markerEl.style.opacity = 0; return; }
    const px = (0.8 * v[0] + 1) * size / 2;
    const py = (1 - 0.8 * v[1]) * size / 2;
    markerEl.style.opacity = 1;
    markerEl.style.transform = `translate(${Math.round(cx - R + px)}px, ${Math.round(cy - R + py)}px)`;
  };

  const loop = () => {
    requestAnimationFrame(loop);
    const now = performance.now();
    if (to) {
      const k = Math.min(1, (now - t0) / dur);
      const e2 = 1 - Math.pow(1 - k, 3);
      phi = from[0] + (to[0] - from[0]) * e2;
      theta = from[1] + (to[1] - from[1]) * e2;
      if (k >= 1) to = null;
    } else if (!active && now > spinUntil) {
      phi += 0.0016;
    }
    frame();
    place();
  };
  loop();

  return {
    rotateTo(lon2, lat2) {
      node = [lat2, lon2];
      s = toSphere(lat2, lon2);
      const goal = solve(s, target);
      from = [phi, theta];
      to = [phi + wrap(goal.phi - phi), goal.theta];
      t0 = performance.now();
      spinUntil = performance.now() + 5000;
    },
    setMarker(lon2, lat2) { node = [lat2, lon2]; },
    setActive(v) {
      active = v;
      if (v) this.rotateTo(node[1], node[0]);
      else spinUntil = performance.now() + 1500;
    }
  };
}
