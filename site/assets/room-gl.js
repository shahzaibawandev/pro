// Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence
// The stage: one WebGL shader that draws the room (or the door) as a picture laid over the screen, with two states of
// it mixed by a crossfade or a wipe of light, a painted mask that reveals the second state (the clean), the view in
// the window replaced by any season, the room tilted by its depth map under the pointer, a soft spotlight, a tint for
// the light of the season and a fade to the brand colour. Without WebGL a plain 2D canvas draws the crossfade alone.

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision mediump float;
varying vec2 vUv;
uniform sampler2D uA, uB, uDepth, uWin, uV0, uV1, uMask;
uniform vec4 uFit, uWinBox, uTint, uFade, uSpot;
uniform vec3 uCam;
uniform vec2 uPar;
uniform float uMix, uWipe, uMaskOn, uVOn, uVMix, uHasDepth, uHasWin, uWinAspect, uViewAspect;
void main() {
  vec2 uv = uFit.xy + vUv * uFit.zw;
  uv = uCam.xy + (uv - uCam.xy) / uCam.z;
  float d = uHasDepth > 0.5 ? texture2D(uDepth, uv).r : 0.4;
  vec2 ruv = clamp(uv - uPar * (d - 0.4), vec2(0.0015), vec2(0.9985));
  vec3 a = texture2D(uA, ruv).rgb;
  vec3 b = texture2D(uB, ruv).rgb;
  float m = uMix, band = 0.0;
  if (uWipe > 0.5) {
    float x = ruv.x + (0.5 - ruv.y) * 0.18;
    float e = mix(-0.2, 1.2, uMix);
    m = 1.0 - smoothstep(e - 0.05, e + 0.05, x);
    band = exp(-pow((x - e) / 0.05, 2.0)) * step(0.001, uMix) * step(uMix, 0.999);
  }
  if (uMaskOn > 0.5) m = max(m, texture2D(uMask, ruv).r);
  vec3 c = mix(a, b, m);
  if (uVOn > 0.001 && uHasWin > 0.5) {
    float w = texture2D(uWin, ruv).r;
    vec2 q = (ruv - uWinBox.xy) / (uWinBox.zw - uWinBox.xy);
    vec2 vq = q;
    if (uWinAspect < uViewAspect) vq.x = 0.5 + (q.x - 0.5) * (uWinAspect / uViewAspect);
    else vq.y = 0.5 + (q.y - 0.5) * (uViewAspect / uWinAspect);
    vq = clamp(0.5 + (vq - 0.5) * 0.88 + uPar * 0.7, vec2(0.002), vec2(0.998));
    vec3 v = mix(texture2D(uV0, vq).rgb, texture2D(uV1, vq).rgb, uVMix);
    c = mix(c, v * 0.97, w * uVOn);
  }
  if (uSpot.w > 0.001) {
    vec2 sd = (ruv - uSpot.xy) * vec2(uWinAspect > 0.0 ? 1.0 : 1.0, 1.0);
    float s = exp(-dot(sd, sd) / (uSpot.z * uSpot.z));
    c *= mix(1.0, 0.72 + 0.5 * s, uSpot.w);
  }
  c *= mix(vec3(1.0), uTint.rgb, uTint.a);
  c += band * vec3(1.0, 0.92, 0.76) * 0.6;
  vec2 cv = vUv - 0.5;
  c *= 1.0 - 0.32 * dot(cv, cv);
  c = mix(c, uFade.rgb, uFade.a);
  gl_FragColor = vec4(c, 1.0);
}`;

/** Loads a picture so a canvas or WebGL may read it (a demo runs on an opaque origin, so it must ask with CORS). */
export function loadPicture(url) {
  const im = document.createElement("img");
  im.crossOrigin = "anonymous";
  im.decoding = "async";
  im.src = url;
  return im.decode().then(() => im, () => null);
}

export function createStage(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const pics = new Map();
  let maskCanvas = null, maskDirty = false;
  const stage = { ok: Boolean(gl), pics, w: 1, h: 1 };

  stage.add = (name, im) => { if (im) { pics.set(name, { im, tex: null }); } };
  stage.has = (name) => pics.has(name);
  stage.useMask = (c) => { maskCanvas = c; maskDirty = true; };
  stage.maskChanged = () => { maskDirty = true; };
  stage.size = (w, h, dpr) => {
    stage.w = w; stage.h = h;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
  };

  if (!gl) {
    const ctx = canvas.getContext("2d");
    stage.draw = (pl) => {
      const A = pics.get(pl.a), B = pics.get(pl.b);
      if (!A) return;
      const cw = canvas.width, ch = canvas.height;
      const draw = (im, alpha) => {
        const [ox, oy, sx, sy] = pl.fit, [cx, cy, z] = pl.cam;
        const u0 = cx + (ox - cx) / z, v0 = cy + (oy - cy) / z;
        ctx.globalAlpha = alpha;
        ctx.drawImage(im, u0 * im.naturalWidth, v0 * im.naturalHeight, (sx / z) * im.naturalWidth, (sy / z) * im.naturalHeight, 0, 0, cw, ch);
      };
      draw(A.im, 1);
      if (B && pl.mix > 0) draw(B.im, pl.mix);
      ctx.globalAlpha = pl.fade[3];
      ctx.fillStyle = `rgb(${pl.fade.slice(0, 3).map((v) => Math.round(v * 255)).join(",")})`;
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalAlpha = 1;
    };
    return stage;
  }

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { stage.ok = false; stage.draw = () => {}; return stage; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const n of ["uA", "uB", "uDepth", "uWin", "uV0", "uV1", "uMask", "uFit", "uWinBox", "uTint", "uFade", "uSpot", "uCam", "uPar", "uMix", "uWipe", "uMaskOn", "uVOn", "uVMix", "uHasDepth", "uHasWin", "uWinAspect", "uViewAspect"]) U[n] = gl.getUniformLocation(prog, n);

  // Textures are made and refilled on a unit of their own, so making one never changes what another unit holds.
  const SCRATCH = 7;
  const makeTex = (src) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + SCRATCH);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    return t;
  };
  const blank = (() => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + SCRATCH);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return t;
  })();
  let maskTex = null;
  const tex = (name) => {
    const p = name && pics.get(name);
    if (!p) return blank;
    if (!p.tex) p.tex = makeTex(p.im);
    return p.tex;
  };
  const bind = (unit, uniform, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(uniform, unit); };

  stage.draw = (pl) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Every texture this draw needs is made first, then each is bound to its unit.
    for (const n of [pl.a, pl.b, pl.depth, pl.win, pl.v0, pl.v1]) tex(n);
    if (maskCanvas && (maskDirty || !maskTex)) {
      if (!maskTex) maskTex = makeTex(maskCanvas);
      else { gl.activeTexture(gl.TEXTURE0 + SCRATCH); gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas); }
      maskDirty = false;
    }
    bind(0, U.uA, tex(pl.a));
    bind(1, U.uB, tex(pl.b || pl.a));
    bind(2, U.uDepth, tex(pl.depth));
    bind(3, U.uWin, tex(pl.win));
    bind(4, U.uV0, tex(pl.v0));
    bind(5, U.uV1, tex(pl.v1 || pl.v0));
    bind(6, U.uMask, maskTex || blank);
    gl.uniform4fv(U.uFit, pl.fit);
    gl.uniform3fv(U.uCam, pl.cam);
    gl.uniform2fv(U.uPar, pl.par);
    gl.uniform1f(U.uMix, pl.mix);
    gl.uniform1f(U.uWipe, pl.wipe ? 1 : 0);
    gl.uniform1f(U.uMaskOn, pl.maskOn ? 1 : 0);
    gl.uniform1f(U.uVOn, pl.von || 0);
    gl.uniform1f(U.uVMix, pl.vmix || 0);
    gl.uniform1f(U.uHasDepth, pl.depth && pics.has(pl.depth) ? 1 : 0);
    gl.uniform1f(U.uHasWin, pl.win && pics.has(pl.win) ? 1 : 0);
    gl.uniform4fv(U.uWinBox, pl.winBox || [0, 0, 1, 1]);
    gl.uniform1f(U.uWinAspect, pl.winAspect || 1);
    gl.uniform1f(U.uViewAspect, pl.viewAspect || 1.5);
    gl.uniform4fv(U.uTint, pl.tint || [1, 1, 1, 0]);
    gl.uniform4fv(U.uFade, pl.fade || [0, 0, 0, 0]);
    gl.uniform4fv(U.uSpot, pl.spot || [0.5, 0.5, 0.2, 0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return stage;
}
