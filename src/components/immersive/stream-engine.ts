/**
 * The home hero's band of points, drawn with WebGL and nothing else. Points
 * travel along one arch. Where the band is "scattered" they sit in a loose
 * cloud; where it is "trusted" they fall into ordered lanes. `order` moves the
 * whole band between the two, and the band is always more ordered on the
 * right than on the left, so the picture reads as scattered data becoming
 * trusted data without drawing any one feature.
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
uniform float uTime, uOrder, uFocus, uScale; uniform mat4 uProj, uView;
varying vec3 vCol; varying float vA;
void main() {
  float u = fract(aU + uTime * 0.011 * (0.55 + aSeed * 0.9));
  float local = smoothstep(0.0, 1.0, clamp(uOrder * 1.7 - 0.45 + (u - 0.5) * 1.15, 0.0, 1.0));
  float x = (u - 0.5) * 20.0;
  float by = 2.9 - 15.0 * (u - 0.5) * (u - 0.5) + (u - 0.5) * 1.4;
  float bz = -cos((u - 0.5) * 3.14159) * 3.2 + 1.2;
  float wob = sin(uTime * 0.6 + aSeed * 40.0) * 0.22 * (1.0 - local);
  float y = by + mix(aV.x * 1.7 + wob, aLane * 0.95, local);
  float z = bz + mix(aV.y * 2.4, aLane * 0.25, local);
  vec4 mv = uView * vec4(x, y, z, 1.0);
  gl_Position = uProj * mv;
  float big = step(0.985, aSeed);
  float tw = 0.75 + 0.25 * sin(uTime * (1.0 + aSeed * 3.0) + aSeed * 90.0);
  gl_PointSize = uScale * (1.4 + aSeed * 1.8 + big * 4.0) * mix(1.15, 0.85, local) * tw * 30.0 / -mv.z;
  vec3 cold = mix(vec3(0.72, 0.82, 1.0), vec3(1.0), aSeed * aSeed);
  vec3 green = mix(vec3(0.42, 0.80, 0.67), vec3(0.85, 1.0, 0.93), big);
  vCol = mix(cold, green, local * (0.55 + 0.45 * aSeed));
  float seg = floor(u * 5.0);
  float lit = uFocus < 0.0 ? 1.0 : mix(0.28, 1.6, 1.0 - step(0.5, abs(seg - uFocus)));
  float edge = smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.94, u);
  vA = (0.55 + 0.6 * aSeed) * lit * edge * mix(0.85, 1.15, local);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 vCol; varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.08, d);
  gl_FragColor = vec4(vCol * a * vA, a * vA);
}`;

/** The page's navy, as the canvas clear colour: #0A1530. */
const NAVY = [10 / 255, 21 / 255, 48 / 255] as const;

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

/** Column-major 4x4: perspective. */
function perspective(fovY: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovY / 2);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

/** Column-major 4x4: the band turned by rx, ry, rz, then moved back from the camera. */
function view(rx: number, ry: number, rz: number) {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  /* R = Rx * Ry * Rz, written out. */
  const out = new Float32Array(16);
  out[0] = cy * cz;
  out[1] = cx * sz + sx * sy * cz;
  out[2] = sx * sz - cx * sy * cz;
  out[4] = -cy * sz;
  out[5] = cx * cz - sx * sy * sz;
  out[6] = sx * cz + cx * sy * sz;
  out[8] = sy;
  out[9] = -sx * cy;
  out[10] = cx * cy;
  out[13] = 0.5;
  out[14] = -11;
  out[15] = 1;
  return out;
}

export function createStream(canvas: HTMLCanvasElement, count: number): StreamHandle {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    throw new Error("webgl");
  }
  const program = gl.createProgram();
  if (!program) {
    throw new Error("program");
  }
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "link");
  }
  gl.useProgram(program);

  const lanes = 22;
  const stride = 5;
  const data = new Float32Array(count * stride);
  const gauss = (seed: number) => (random(seed) + random(seed + 0.37) + random(seed + 0.71) - 1.5) / 1.5;
  for (let i = 0; i < count; i++) {
    data[i * stride] = random(i);
    data[i * stride + 1] = gauss(i + 2);
    data[i * stride + 2] = gauss(i + 5);
    data[i * stride + 3] = ((Math.floor(random(i + 9) * lanes) + 0.5) / lanes) * 2 - 1;
    data[i * stride + 4] = random(i + 13);
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const attribute = (name: string, size: number, offset: number) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
  };
  attribute("aU", 1, 0);
  attribute("aV", 2, 1);
  attribute("aLane", 1, 3);
  attribute("aSeed", 1, 4);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uTime = uniform("uTime");
  const uOrder = uniform("uOrder");
  const uFocus = uniform("uFocus");
  const uScale = uniform("uScale");
  const uProj = uniform("uProj");
  const uView = uniform("uView");

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(NAVY[0], NAVY[1], NAVY[2], 1);

  let order = 0;
  let orderTarget = 0.5;
  let focus = -1;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;
  let time = 3;
  let last = 0;
  let frame = 0;
  let running = false;
  let width = 0;
  let height = 0;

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
    gl.uniformMatrix4fv(uProj, false, perspective((38 * Math.PI) / 180, w / Math.max(1, h), 0.1, 100));
    gl.uniform1f(uScale, ratio * Math.min(1, Math.max(0.6, canvas.clientWidth / 1400)));
  };

  const draw = () => {
    size();
    if (!width || !height) {
      return;
    }
    gl.uniform1f(uTime, time);
    gl.uniform1f(uOrder, order);
    gl.uniform1f(uFocus, focus);
    gl.uniformMatrix4fv(uView, false, view(-0.12 + leanY * 0.06, leanX * 0.1, -0.1));
    gl.clear(gl.COLOR_BUFFER_BIT);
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
      gl.deleteProgram(program);
    },
  };
}
