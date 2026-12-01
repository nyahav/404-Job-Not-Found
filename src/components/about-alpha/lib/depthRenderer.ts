import { DEPTH_STRENGTH, IMAGE_ASPECT, SPIN } from '../config';
import { createProgram, createQuad, fitCanvas, FULLSCREEN_VERTEX, loseContext } from './gl';
import type { Frame } from './sequence';

const FRAGMENT = `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform vec2 uStrength;
uniform vec2 uCoverScale;
uniform float uSpin;
uniform vec2 uSpinCenter;
uniform float uSpinRadius;
uniform float uImageAspect;
varying vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCoverScale + 0.5;
  float depth = texture2D(uDepth, uv).r;
  vec2 displaced = uv + uPointer * uStrength * (depth - 0.5) * 2.0;
  displaced = clamp(displaced, vec2(0.008), vec2(0.992));
  vec4 color = texture2D(uColor, displaced);
  // Spin a soft-edged disc around the ice symbol (final frame only; uSpin is 0 otherwise).
  if (uSpin != 0.0) {
    vec2 p = (displaced - uSpinCenter) * vec2(uImageAspect, 1.0);
    float inside = 1.0 - smoothstep(uSpinRadius * 0.84, uSpinRadius, length(p));
    if (inside > 0.0) {
      float c = cos(uSpin);
      float s = sin(uSpin);
      vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
      vec2 spun = uSpinCenter + q / vec2(uImageAspect, 1.0);
      color = mix(color, texture2D(uColor, spun), inside);
    }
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
  uSpin: WebGLUniformLocation | null;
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
    gl.uniform1i(gl.getUniformLocation(this.program, 'uColor'), 0);
    gl.uniform1i(gl.getUniformLocation(this.program, 'uDepth'), 1);
    gl.uniform2f(
      gl.getUniformLocation(this.program, 'uStrength'),
      DEPTH_STRENGTH.x,
      DEPTH_STRENGTH.y,
    );
    this.uPointer = gl.getUniformLocation(this.program, 'uPointer');
    this.uCoverScale = gl.getUniformLocation(this.program, 'uCoverScale');
    this.uSpin = gl.getUniformLocation(this.program, 'uSpin');
    gl.uniform2f(gl.getUniformLocation(this.program, 'uSpinCenter'), SPIN.center.x, SPIN.center.y);
    gl.uniform1f(gl.getUniformLocation(this.program, 'uSpinRadius'), SPIN.radius);
    gl.uniform1f(gl.getUniformLocation(this.program, 'uImageAspect'), IMAGE_ASPECT);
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

  /** spin: rotation of the symbol disc in radians (0 = untouched). */
  draw(frame: Frame, pointerX: number, pointerY: number, spin = 0) {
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
    gl.uniform1f(this.uSpin, spin);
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
