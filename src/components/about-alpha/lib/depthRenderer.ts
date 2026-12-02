import { DEPTH_STRENGTH, IMAGE_ASPECT, SWAY } from '../config';
import { createProgram, createQuad, fitCanvas, FULLSCREEN_VERTEX, loseContext } from './gl';
import type { Frame } from './sequence';

const IMAGE_PX = 'vec2(1920.0, 1080.0)';

const FRAGMENT = `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform vec2 uStrength;
uniform vec2 uCoverScale;
uniform float uSway;
uniform vec2 uPivot;
uniform float uFocal;
uniform vec2 uLobe0;
uniform vec2 uLobe1;
uniform vec2 uLobe2;
uniform float uApothem;
uniform float uMargin;
uniform vec2 uExtrude;
varying vec2 vUv;

// Image pixels (y down) <-> texture UV (y up).
vec2 toPx(vec2 uv) { return vec2(uv.x, 1.0 - uv.y) * ${IMAGE_PX}; }
vec2 toUv(vec2 px) { vec2 t = px / ${IMAGE_PX}; return vec2(t.x, 1.0 - t.y); }

// Flat-top hexagon, signed distance (iq).
float sdHex(vec2 p, float r) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}

// A lobe plus its ice thickness, which shows on the right of the face.
float sdLobe(vec2 p) {
  return min(sdHex(p, uApothem), sdHex(p - uExtrude, uApothem));
}

// 1 on the ice symbol (three hexagon lobes and the star between them), 0 on the cave.
float symbolMask(vec2 px) {
  float d = min(sdLobe(px - uLobe0), min(sdLobe(px - uLobe1), sdLobe(px - uLobe2)));
  vec2 mid = (uLobe0 + uLobe1 + uLobe2) / 3.0;
  d = min(d, length(px - mid) - uApothem * 0.75);
  return 1.0 - smoothstep(uMargin - 4.0, uMargin + 2.0, d);
}

void main() {
  vec2 uv = (vUv - 0.5) * uCoverScale + 0.5;
  float depth = texture2D(uDepth, uv).r;
  vec2 displaced = uv + uPointer * uStrength * (depth - 0.5) * 2.0;
  displaced = clamp(displaced, vec2(0.008), vec2(0.992));
  vec4 color = texture2D(uColor, displaced);

  // Final frame only: turn the symbol about its vertical axis (uSway is 0 otherwise).
  if (uSway != 0.0) {
    vec2 px = toPx(displaced);
    vec2 q = px - uPivot;
    if (abs(q.x) < 420.0 && abs(q.y) < 360.0) {
      float s = sin(uSway);
      float c = cos(uSway);
      // Inverse perspective of a plane turned by uSway: screen point -> point on the symbol.
      float xs = q.x * uFocal / (c * uFocal - q.x * s);
      float ys = q.y * (uFocal + xs * s) / uFocal;
      vec2 src = uPivot + vec2(xs, ys);
      float onSymbol = symbolMask(src);
      float wasSymbol = symbolMask(px);

      // Where the turned symbol no longer covers its old spot, fill with the cave just beside it.
      vec4 cave = color;
      if (wasSymbol > 0.0) {
        float dir = q.x < 0.0 ? -1.0 : 1.0;
        vec2 probe = px;
        for (int i = 0; i < 24; i++) {
          if (symbolMask(probe) <= 0.0) break;
          probe.x += dir * 10.0;
        }
        vec4 fill = texture2D(uColor, toUv(probe + vec2(dir * 6.0, 0.0)));
        fill += texture2D(uColor, toUv(probe + vec2(dir * 6.0, -8.0)));
        fill += texture2D(uColor, toUv(probe + vec2(dir * 6.0, 8.0)));
        cave = mix(color, fill / 3.0, wasSymbol);
      }

      // The side turning toward the light brightens a touch, the far side dims.
      float shade = 1.0 + 0.14 * s * clamp(xs / 220.0, -1.0, 1.0);
      vec4 ice = texture2D(uColor, toUv(src)) * shade;
      color = mix(cave, ice, onSymbol);    }
  }
  gl_FragColor = color;
}`;

/** Draws one cave frame, cover-fitted, with depth-map parallax. */
export class DepthRenderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer | null;
  colorTexture: WebGLTexture | null;
  depthTexture: WebGLTexture | null;
  uPointer: WebGLUniformLocation | null;
  uCoverScale: WebGLUniformLocation | null;
  uSway: WebGLUniformLocation | null;
  current: Frame | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error('WebGL is not available');
    this.gl = gl;
    this.program = createProgram(gl, FULLSCREEN_VERTEX, FRAGMENT);
    gl.useProgram(this.program);
    this.buffer = createQuad(gl, this.program);
    this.colorTexture = this.createTexture(0);
    this.depthTexture = this.createTexture(1);
    const loc = (name: string) => gl.getUniformLocation(this.program, name);
    gl.uniform1i(loc('uColor'), 0);
    gl.uniform1i(loc('uDepth'), 1);
    gl.uniform2f(loc('uStrength'), DEPTH_STRENGTH.x, DEPTH_STRENGTH.y);
    this.uPointer = loc('uPointer');
    this.uCoverScale = loc('uCoverScale');
    this.uSway = loc('uSway');
    gl.uniform2f(loc('uPivot'), SWAY.pivot.x, SWAY.pivot.y);
    gl.uniform1f(loc('uFocal'), SWAY.focal);
    SWAY.lobes.forEach((lobe, i) => gl.uniform2f(loc(`uLobe${i}`), lobe.x, lobe.y));
    gl.uniform1f(loc('uApothem'), SWAY.apothem);
    gl.uniform1f(loc('uMargin'), SWAY.margin);
    gl.uniform2f(loc('uExtrude'), SWAY.extrude.x, SWAY.extrude.y);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  }

  private createTexture(unit: number) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  }

  /** sway: the symbol's turn about its vertical axis in radians (0 = untouched). */
  draw(frame: Frame, pointerX: number, pointerY: number, sway = 0) {
    const gl = this.gl;
    if (gl.isContextLost() || !fitCanvas(this.canvas)) return;
    if (frame !== this.current) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.colorTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame.color);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.depthTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame.depth);
      this.current = frame;
    }
    const { width, height } = this.canvas;
    const view = width / height;
    gl.viewport(0, 0, width, height);
    if (view > IMAGE_ASPECT) gl.uniform2f(this.uCoverScale, 1, IMAGE_ASPECT / view);
    else gl.uniform2f(this.uCoverScale, view / IMAGE_ASPECT, 1);
    gl.uniform2f(this.uPointer, pointerX, pointerY);
    gl.uniform1f(this.uSway, sway);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    const gl = this.gl;
    gl.deleteTexture(this.colorTexture);
    gl.deleteTexture(this.depthTexture);
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
    loseContext(gl);
  }
}
