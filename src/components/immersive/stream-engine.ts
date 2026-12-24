/**
 * The home hero's picture, drawn with WebGL and nothing else: a slow wind of
 * points that loops round a planet. The planet is the same navy as the sky, so
 * only its faint edge and what it hides give it away. The wind passes in front
 * of it along the bottom and behind it at the top. `order` tightens the wind
 * from a loose cloud into ordered lanes; `focus` lights one fifth of it.
 */
export type StreamHandle = {
  setOrder(value: number): void;
  setFocus(segment: number): void;
  setPointer(x: number, y: number): void;
  setRunning(running: boolean): void;
  /** Draw one frame at the target order, with nothing moving. For reduced motion. */
  drawStill(): void;
  dispose(): void;
};

const VERTEX = `
attribute float aU; attribute vec2 aV; attribute float aLane; attribute float aSeed;
uniform float uTime, uOrder, uFocus, uScale, uStar, uRadius;
uniform vec3 uC, uE1, uE2, uN, uEye; uniform mat4 uProj, uView;
varying vec3 vCol; varying float vA;
const float RO = 5.9; const float AMP = 0.7; const float K = 3.0; const float W = 0.5;
void main() {
  vec3 p; float size;
  float big = step(0.988, aSeed);
  if (uStar > 0.5) {
    /* Far stars. The planet hides the ones behind it. */
    p = vec3((aU - 0.5) * 150.0, (fract(aSeed * 91.7) - 0.5) * 90.0, -60.0 - fract(aSeed * 37.3) * 30.0);
    size = uScale * 150.0;
    vCol = vec3(0.56, 0.64, 0.81);
    vA = 0.55;
  } else {
    float halo = pow(fract(aSeed * 7.13 + 0.31), 2.6);
    /* A slow drift forward, with a long breath back and forward again. */
    float u = fract(aU + uTime * 0.0045 * (0.75 + 0.5 * aSeed) + 0.012 * sin(uTime * 0.21 + aSeed * 1.2));
    float th = u * 6.28318;
    vec3 rad = cos(th) * uE1 + sin(th) * uE2;
    float wave = AMP * sin(K * th + uTime * 0.035) + AMP * 0.35 * sin(K * 2.3 * th - uTime * 0.05);
    float w = W * mix(0.3, 3.0, halo) * mix(1.35, 0.75, uOrder);
    float tidy = uOrder * (1.0 - halo) * 0.85;
    float wob = sin(uTime * 0.5 + aSeed * 40.0) * 0.08 * (1.0 - tidy);
    float across = mix(aV.x * w * 2.2 + wob, aLane * W * 0.42, tidy);
    float lift = max(aV.y * w * 1.1 + halo * W * 0.5, -0.25 * W) * (1.0 - tidy * 0.8);
    p = uC + rad * (RO + lift) + uN * (wave + across);
    float tw = 0.78 + 0.22 * sin(uTime * (0.8 + aSeed * 2.0) + aSeed * 90.0);
    size = uScale * 1.2 * (1.2 + aSeed * 1.7 + big * 4.0) * tw * 30.0;
    vec3 cold = mix(vec3(0.70, 0.80, 1.0), vec3(1.0), aSeed * aSeed);
    vec3 green = mix(vec3(0.42, 0.80, 0.67), vec3(0.85, 1.0, 0.93), big);
    vCol = mix(cold, green, (0.25 + 0.75 * uOrder) * (1.0 - halo) * (0.5 + 0.5 * aSeed));
    float seg = floor(aLane * 2.49 + 2.5);
    float lit = uFocus < 0.0 ? 1.0 : mix(0.3, 1.7, 1.0 - step(0.5, abs(seg - uFocus)));
    vA = mix(1.25, 0.42, halo) * (0.5 + 0.6 * aSeed) * lit;
  }
  /* Hidden when the planet sits between the eye and the point. */
  vec3 d = p - uEye; vec3 m = uEye - uC;
  float a = dot(d, d); float b = 2.0 * dot(d, m); float c = dot(m, m) - uRadius * uRadius;
  float disc = b * b - 4.0 * a * c;
  if (disc > 0.0) { float s = (-b - sqrt(disc)) / (2.0 * a); if (s > 0.0 && s < 1.0) { vA = 0.0; } }
  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;
  gl_PointSize = min(size / -mv.z, 16.0 * uScale);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 vCol; varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.08, d);
  gl_FragColor = vec4(vCol * a * vA, a * vA);
}`;

/* The planet's edge: one triangle over the whole canvas, a ray for each pixel. */
const RIM_VERTEX = `
attribute vec2 aP; varying vec2 vP;
void main() { vP = aP; gl_Position = vec4(aP, 0.0, 1.0); }`;

const RIM_FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vP;
uniform vec3 uEye, uRight, uUp, uFwd, uC, uLight; uniform float uTan, uAspect, uRadius;
void main() {
  vec3 dir = normalize(uFwd + vP.x * uAspect * uTan * uRight + vP.y * uTan * uUp);
  vec3 m = uEye - uC;
  float b = dot(dir, m); float c = dot(m, m) - uRadius * uRadius;
  float disc = b * b - c;
  if (disc <= 0.0) { discard; }
  vec3 n = normalize(m + dir * (-b - sqrt(disc)));
  float f = 1.0 - max(dot(n, -dir), 0.0);
  float side = 0.25 + 0.75 * smoothstep(-0.5, 0.9, dot(n, uLight));
  float glow = (smoothstep(0.90, 0.985, f) * 0.75 + pow(f, 5.0) * 0.35) * side;
  gl_FragColor = vec4(vec3(0.55, 0.70, 0.95) * glow, 1.0);
}`;

/** The page's navy, as the canvas clear colour: #0A1530. */
const NAVY = [10 / 255, 21 / 255, 48 / 255] as const;

type Vec3 = [number, number, number];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

/* The planet, and the tilted loop the wind follows round it. */
const CENTRE: Vec3 = [0, -0.1, -4];
const RADIUS = 4.3;
const E1 = unit([0.96, 0.28, 0]);
const E2 = (() => {
  const raw: Vec3 = [0.1, -0.36, 0.93];
  const along = dot(raw, E1);
  return unit([raw[0] - E1[0] * along, raw[1] - E1[1] * along, raw[2] - E1[2] * along]);
})();
const NORMAL = cross(E1, E2);
const LIGHT = unit([-0.7, -0.3, 0.6]);
const STARS = 2600;
const TAN = Math.tan((19 * Math.PI) / 180);

function random(seed: number) {
  const x = Math.sin(seed * 127.1 + 11.3) * 43758.5453;
  return x - Math.floor(x);
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error("shader");
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
  }
  return shader;
}

function link(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  if (!program) {
    throw new Error("program");
  }
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "link");
  }
  return program;
}

/** Column-major 4x4: perspective, from the tangent of half the vertical angle. */
function perspective(tan: number, aspect: number, near: number, far: number) {
  const f = 1 / tan;
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

export function createStream(canvas: HTMLCanvasElement, count: number): StreamHandle {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    throw new Error("webgl");
  }
  const program = link(gl, VERTEX, FRAGMENT);
  const rim = link(gl, RIM_VERTEX, RIM_FRAGMENT);

  const lanes = 9;
  const stride = 5;
  const total = Math.max(count, STARS);
  const data = new Float32Array(total * stride);
  const gauss = (seed: number) => (random(seed) + random(seed + 0.37) + random(seed + 0.71) - 1.5) / 1.5;
  for (let i = 0; i < total; i++) {
    data[i * stride] = random(i);
    data[i * stride + 1] = gauss(i + 2);
    data[i * stride + 2] = gauss(i + 5);
    data[i * stride + 3] = ((Math.floor(random(i + 9) * lanes) + 0.5) / lanes) * 2 - 1;
    data[i * stride + 4] = random(i + 13);
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const cover = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cover);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const pointAttributes: [number, number, number][] = [
    [gl.getAttribLocation(program, "aU"), 1, 0],
    [gl.getAttribLocation(program, "aV"), 2, 1],
    [gl.getAttribLocation(program, "aLane"), 1, 3],
    [gl.getAttribLocation(program, "aSeed"), 1, 4],
  ];
  const rimAttribute = gl.getAttribLocation(rim, "aP");
  const at = (name: string) => gl.getUniformLocation(program, name);
  const rimAt = (name: string) => gl.getUniformLocation(rim, name);
  const u = {
    time: at("uTime"), order: at("uOrder"), focus: at("uFocus"), scale: at("uScale"), star: at("uStar"), radius: at("uRadius"),
    centre: at("uC"), e1: at("uE1"), e2: at("uE2"), normal: at("uN"), eye: at("uEye"), proj: at("uProj"), view: at("uView"),
  };
  const r = {
    eye: rimAt("uEye"), right: rimAt("uRight"), up: rimAt("uUp"), fwd: rimAt("uFwd"), centre: rimAt("uC"), light: rimAt("uLight"),
    tan: rimAt("uTan"), aspect: rimAt("uAspect"), radius: rimAt("uRadius"),
  };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(NAVY[0], NAVY[1], NAVY[2], 1);

  let order = 0.5;
  let orderTarget = 0.5;
  let focus = -1;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;
  let time = 40;
  let last = 0;
  let frame = 0;
  let running = false;
  let width = 0;
  let height = 0;
  let aspect = 1;
  let tan = TAN;
  let scale = 1;

  const size = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * ratio);
    const h = Math.floor(canvas.clientHeight * ratio);
    if (w === width && h === height) {
      return;
    }
    width = w;
    height = h;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    aspect = w / Math.max(1, h);
    /* On a tall, narrow screen, widen the view so the whole loop still fits across. */
    tan = TAN * Math.max(1, 1.25 / aspect);
    scale = ratio * Math.min(1.1, Math.max(0.7, canvas.clientHeight / 800)) * (TAN / tan) ** 0.5;
  };

  const draw = () => {
    size();
    if (!width || !height) {
      return;
    }
    const eye: Vec3 = [leanX * 0.5, 0.4 - leanY * 0.3, 11];
    const fwd = unit(sub([0, 0.2, 0], eye));
    const right = unit(cross(fwd, [0, 1, 0]));
    const up = cross(right, fwd);
    const view = new Float32Array([
      right[0], up[0], -fwd[0], 0,
      right[1], up[1], -fwd[1], 0,
      right[2], up[2], -fwd[2], 0,
      -dot(right, eye), -dot(up, eye), dot(fwd, eye), 1,
    ]);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(rim);
    gl.bindBuffer(gl.ARRAY_BUFFER, cover);
    gl.enableVertexAttribArray(rimAttribute);
    gl.vertexAttribPointer(rimAttribute, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(r.eye, eye);
    gl.uniform3fv(r.right, right);
    gl.uniform3fv(r.up, up);
    gl.uniform3fv(r.fwd, fwd);
    gl.uniform3fv(r.centre, CENTRE);
    gl.uniform3fv(r.light, LIGHT);
    gl.uniform1f(r.tan, tan);
    gl.uniform1f(r.aspect, aspect);
    gl.uniform1f(r.radius, RADIUS);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [location, length, offset] of pointAttributes) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, length, gl.FLOAT, false, stride * 4, offset * 4);
    }
    gl.uniformMatrix4fv(u.proj, false, perspective(tan, aspect, 0.1, 200));
    gl.uniformMatrix4fv(u.view, false, view);
    gl.uniform3fv(u.eye, eye);
    gl.uniform3fv(u.centre, CENTRE);
    gl.uniform3fv(u.e1, E1);
    gl.uniform3fv(u.e2, E2);
    gl.uniform3fv(u.normal, NORMAL);
    gl.uniform1f(u.radius, RADIUS);
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.order, order);
    gl.uniform1f(u.focus, focus);
    gl.uniform1f(u.star, 1);
    gl.drawArrays(gl.POINTS, 0, STARS);
    gl.uniform1f(u.star, 0);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  const tick = (now: number) => {
    const delta = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    time += delta;
    order += (orderTarget - order) * 0.04;
    leanX += (pointerX - leanX) * 0.04;
    leanY += (pointerY - leanY) * 0.04;
    draw();
    frame = requestAnimationFrame(tick);
  };

  return {
    setOrder(value) {
      orderTarget = Math.min(1, Math.max(0, value));
    },
    setFocus(segment) {
      focus = segment;
    },
    setPointer(x, y) {
      pointerX = x;
      pointerY = y;
    },
    setRunning(next) {
      if (next === running) {
        return;
      }
      running = next;
      cancelAnimationFrame(frame);
      if (running) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    },
    drawStill() {
      order = orderTarget;
      draw();
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(cover);
      gl.deleteProgram(program);
      gl.deleteProgram(rim);
    },
  };
}
