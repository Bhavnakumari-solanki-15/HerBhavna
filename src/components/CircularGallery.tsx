import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./CircularGallery.css";

type GalleryItem = { image: string; text: string };

type GalleryOptions = {
  items?: GalleryItem[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  scrollSpeed?: number;
  scrollEase?: number;
  spacingFactor?: number;
  cardMaxWidthRatio?: number;
  baseHeightRatio?: number;
  tiltDeg?: number;
  gapRatio?: number;
  onOpenItem?: (item: GalleryItem) => void;
};

function debounce<T extends (...args: any[]) => void>(func: T, wait: number) {
  let timeout: number | undefined;
  return function (this: any, ...args: Parameters<T>) {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => func.apply(this, args), wait);
  };
}

function lerp(p1: number, p2: number, t: number) {
  return p1 + (p2 - p1) * t;
}

function autoBind(instance: any) {
  const proto = Object.getPrototypeOf(instance);
  Object.getOwnPropertyNames(proto).forEach((key) => {
    if (key !== "constructor" && typeof instance[key] === "function") {
      instance[key] = instance[key].bind(instance);
    }
  });
}

function degToRad(deg: number) { return (deg * Math.PI) / 180; }

function createTextTexture(gl: WebGLRenderingContext, text: string, font = "bold 30px monospace", color = "black") {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  context.font = font;
  const metrics = context.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  const textHeight = Math.ceil(parseInt(font, 10) * 1.2);
  canvas.width = textWidth + 20;
  canvas.height = textHeight + 20;
  context.font = font;
  context.fillStyle = color;
  context.textBaseline = "middle";
  context.textAlign = "center";
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new Texture(gl as any, { generateMipmaps: false } as any);
  texture.image = canvas;
  return { texture, width: canvas.width, height: canvas.height };
}

class Title {
  gl: WebGLRenderingContext;
  plane: any;
  renderer: any;
  text: string;
  textColor: string;
  font: string;
  mesh!: any;
  constructor({ gl, plane, renderer, text, textColor = "#545050", font = "30px sans-serif" }: any) {
    autoBind(this);
    this.gl = gl;
    this.plane = plane;
    this.renderer = renderer;
    this.text = text;
    this.textColor = textColor;
    this.font = font;
    this.createMesh();
  }
  createMesh() {
    const { texture, width, height } = createTextTexture(this.gl, this.text, this.font, this.textColor);
    const geometry = new Plane(this.gl as any);
    const program = new Program(this.gl as any, {
      vertex: `
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(tMap, vUv);
          if (color.a < 0.1) discard;
          gl_FragColor = color;
        }
      `,
      uniforms: { tMap: { value: texture } },
      transparent: true,
    } as any);
    this.mesh = new Mesh(this.gl as any, { geometry, program } as any);
    const aspect = width / height;
    const textHeight = this.plane.scale.y * 0.15;
    const textWidth = textHeight * aspect;
    this.mesh.scale.set(textWidth, textHeight, 1);
    this.mesh.position.y = -this.plane.scale.y * 0.5 - textHeight * 0.5 - 0.05;
    this.mesh.setParent(this.plane);
  }
}

class Media {
  extra = 0;
  geometry: any;
  gl: any;
  image: string;
  index: number;
  length: number;
  renderer: any;
  scene: any;
  screen: any;
  text: string;
  viewport: any;
  bend: number;
  textColor: string;
  borderRadius: number;
  font: string;
  program: any;
  plane: any;
  title: any;
  speed = 0;
  width = 0;
  widthTotal = 0;
  x = 0;
  padding = 2;
  imageW = 0;
  imageH = 0;
  isBefore = false;
  isAfter = false;
  scale = 1;
  spacingFactor: number;
  cardMaxWidthRatio: number;
  baseHeightRatio: number;
  tiltRad: number;
  tiltBase: number;
  gapRatio: number;
  constructor({ geometry, gl, image, index, length, renderer, scene, screen, text, viewport, bend, textColor, borderRadius = 0, font, spacingFactor, cardMaxWidthRatio, baseHeightRatio, tiltDeg, gapRatio, }: any) {
    this.geometry = geometry;
    this.gl = gl;
    this.image = image;
    this.index = index;
    this.length = length;
    this.renderer = renderer;
    this.scene = scene;
    this.screen = screen;
    this.text = text;
    this.viewport = viewport;
    this.bend = bend;
    this.textColor = textColor;
    this.borderRadius = borderRadius;
    this.font = font;
    this.spacingFactor = spacingFactor;
    this.cardMaxWidthRatio = cardMaxWidthRatio;
    this.baseHeightRatio = baseHeightRatio;
    this.tiltRad = degToRad(tiltDeg);
    this.tiltBase = (Math.random() * 2 - 1) * this.tiltRad;
    this.gapRatio = gapRatio;
    this.createShader();
    this.createMesh();
    this.createTitle();
    this.onResize({});
  }
  createShader() {
    const texture = new Texture(this.gl, { generateMipmaps: false } as any);
    this.program = new Program(this.gl as any, {
      depthTest: false,
      depthWrite: false,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        varying vec2 vUv;
        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }
        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
          );
          vec2 uv = vec2(
            vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
            vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
          );
          vec4 color = texture2D(tMap, uv);
          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          if(d > 0.0) { discard; }
          gl_FragColor = vec4(color.rgb, 1.0);
        }
      `,
      uniforms: {
        tMap: { value: texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [0, 0] },
        uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() },
        uBorderRadius: { value: this.borderRadius },
      },
      transparent: true,
    } as any);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = this.image;
    img.onload = () => {
      texture.image = img;
      this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
      this.imageW = img.naturalWidth;
      this.imageH = img.naturalHeight;
      this.fitToImage();
    };
  }
  createMesh() {
    this.plane = new Mesh(this.gl as any, { geometry: this.geometry, program: this.program } as any);
    this.plane.setParent(this.scene);
  }
  updateSpacing() {
    const viewportGap = (this.viewport?.width || 0) * this.gapRatio; // absolute min gap
    // Safety margin: include a fraction of height to account for tilt/bend widening
    const heightSafety = this.plane.scale.y * 0.45; // 45% of height as additional gap baseline
    const tiltSafety = Math.abs(this.tiltBase) * 180 / Math.PI; // degrees
    const tiltFactor = 0.02 * tiltSafety; // add up to ~0.1*width extra for higher tilt
    const widthSafety = this.plane.scale.x * (this.spacingFactor + tiltFactor);
    this.padding = Math.max(widthSafety, heightSafety, viewportGap, 16);
    this.width = this.plane.scale.x + this.padding;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }
  fitToImage() {
    if (!this.plane || !this.viewport) return;
    const aspect = this.imageW && this.imageH ? this.imageW / this.imageH : 1;
    const baseY = this.viewport.height * this.baseHeightRatio;
    let scaleY = baseY;
    let scaleX = baseY * aspect;
    const maxX = this.viewport.width * this.cardMaxWidthRatio;
    if (scaleX > maxX) {
      const r = maxX / scaleX;
      scaleX *= r;
      scaleY *= r;
    }
    this.plane.scale.y = scaleY;
    this.plane.scale.x = scaleX;
    this.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    this.updateSpacing();
  }
  createTitle() {
    this.title = new Title({ gl: this.gl, plane: this.plane, renderer: this.renderer, text: this.text, textColor: this.textColor, font: this.font });
  }
  update(scroll: any, direction: "left" | "right") {
    this.plane.position.x = this.x - scroll.current - this.extra;
    const x = this.plane.position.x;
    const H = this.viewport.width / 2;
    if (this.bend === 0) {
      this.plane.position.y = 0;
      this.plane.rotation.z = this.tiltBase;
    } else {
      const B_abs = Math.abs(this.bend);
      const R = (H * H + B_abs * B_abs) / (2 * B_abs);
      const effectiveX = Math.min(Math.abs(x), H);
      const arc = R - Math.sqrt(R * R - effectiveX * effectiveX);
      if (this.bend > 0) {
        this.plane.position.y = -arc;
        this.plane.rotation.z = -Math.sign(x) * Math.asin(effectiveX / R) + this.tiltBase;
      } else {
        this.plane.position.y = arc;
        this.plane.rotation.z = Math.sign(x) * Math.asin(effectiveX / R) + this.tiltBase;
      }
    }
    this.speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04;
    this.program.uniforms.uSpeed.value = this.speed;
    const planeOffset = this.plane.scale.x / 2;
    const viewportOffset = this.viewport.width / 2;
    const isBefore = this.plane.position.x + planeOffset < -viewportOffset;
    const isAfter = this.plane.position.x - planeOffset > viewportOffset;
    if (direction === "right" && isBefore) {
      this.extra -= this.widthTotal;
    }
    if (direction === "left" && isAfter) {
      this.extra += this.widthTotal;
    }
  }
  onResize({ screen, viewport }: any = {}) {
    if (screen) this.screen = screen;
    if (viewport) {
      this.viewport = viewport;
      if ((this.plane as any)?.program?.uniforms?.uViewportSizes) {
        (this.plane as any).program.uniforms.uViewportSizes.value = [this.viewport.width, this.viewport.height];
      }
    }
    this.scale = this.screen.height / 1500;
    this.fitToImage();
  }
}

class App {
  container: HTMLElement;
  scrollSpeed: number;
  scroll: { ease: number; current: number; target: number; last: number; position?: number };
  onCheckDebounce: () => void;
  renderer: any;
  gl: any;
  camera: any;
  scene: any;
  planeGeometry: any;
  mediasImages: GalleryItem[] = [];
  medias: Media[] = [];
  baseCount = 0;
  screen: any;
  viewport: any;
  raf = 0;
  boundOnResize!: () => void;
  boundOnWheel!: (e: WheelEvent) => void;
  boundOnTouchDown!: (e: any) => void;
  boundOnTouchMove!: (e: any) => void;
  boundOnTouchUp!: (e: any) => void;
  boundOnClick!: (e: MouseEvent) => void;
  bend = 1;
  textColor = "#ffffff";
  borderRadius = 0;
  font = "bold 30px Figtree";
  spacingFactor = 0.38;
  cardMaxWidthRatio = 0.22;
  baseHeightRatio = 0.56;
  tiltDeg = 6;
  gapRatio = 0.08;
  onOpenItem?: (item: GalleryItem) => void;
  private lastPointerDownX = 0;
  private lastPointerDownY = 0;
  private dragDistance = 0;
  // defaults from props
  defaultSpacingFactor = this.spacingFactor;
  defaultCardMaxWidthRatio = this.cardMaxWidthRatio;
  defaultBaseHeightRatio = this.baseHeightRatio;
  defaultTiltDeg = this.tiltDeg;
  defaultGapRatio = this.gapRatio;
  constructor(container: HTMLElement, opts: GalleryOptions = {}) {
    document.documentElement.classList.remove("no-js");
    this.container = container;
    this.scrollSpeed = opts.scrollSpeed ?? 2;
    this.scroll = { ease: opts.scrollEase ?? 0.05, current: 0, target: 0, last: 0 };
    this.onCheckDebounce = debounce(this.onCheck.bind(this), 200);
    this.bend = opts.bend ?? 3;
    this.textColor = opts.textColor ?? "#ffffff";
    this.borderRadius = opts.borderRadius ?? 0.05;
    this.font = opts.font ?? "bold 30px Figtree";
    this.spacingFactor = opts.spacingFactor ?? this.spacingFactor;
    this.cardMaxWidthRatio = opts.cardMaxWidthRatio ?? this.cardMaxWidthRatio;
    this.baseHeightRatio = opts.baseHeightRatio ?? this.baseHeightRatio;
    this.tiltDeg = opts.tiltDeg ?? this.tiltDeg;
    this.gapRatio = opts.gapRatio ?? this.gapRatio;
    this.onOpenItem = opts.onOpenItem;

    this.createRenderer();
    this.createCamera();
    this.createScene();
    this.onResize();
    this.createGeometry();
    this.createMedias(opts.items, this.bend, this.textColor, this.borderRadius, this.font);
    this.update();
    this.addEventListeners();
  }
  createRenderer() {
    this.renderer = new Renderer({ alpha: true } as any);
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    this.container.appendChild(this.gl.canvas);
  }
  createCamera() {
    this.camera = new Camera(this.gl as any);
    this.camera.fov = 45;
    this.camera.position.z = 20;
  }
  createScene() { this.scene = new Transform(); }
  createGeometry() { this.planeGeometry = new Plane(this.gl as any, { heightSegments: 50, widthSegments: 100 } as any); }
  createMedias(items?: GalleryItem[], bend = 1, textColor?: string, borderRadius?: number, font?: string) {
    const galleryItems = items && items.length > 0 ? items : [];
    this.baseCount = galleryItems.length;
    if (galleryItems.length === 0) {
      this.mediasImages = [];
      this.medias = [];
      return;
    }
    this.mediasImages = galleryItems.concat(galleryItems);
    this.medias = this.mediasImages.map((data, index) => new Media({
      geometry: this.planeGeometry,
      gl: this.gl,
      image: data.image,
      index,
      length: this.mediasImages.length,
      renderer: this.renderer,
      scene: this.scene,
      screen: this.screen,
      text: data.text,
      viewport: this.viewport,
      bend,
      textColor,
      borderRadius,
      font,
      spacingFactor: this.spacingFactor,
      cardMaxWidthRatio: this.cardMaxWidthRatio,
      baseHeightRatio: this.baseHeightRatio,
      tiltDeg: this.tiltDeg,
      gapRatio: this.gapRatio,
    }));
  }
  onTouchDown(e: any) {
    (this as any).isDown = true;
    (this.scroll as any).position = this.scroll.current;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    this.lastPointerDownX = x;
    this.lastPointerDownY = y;
    (this as any).start = x;
  }
  onTouchMove(e: any) {
    if (!(this as any).isDown) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const distance = ((this as any).start - x) * (this.scrollSpeed * 0.025);
    this.scroll.target = (this.scroll as any).position! + distance;
    this.dragDistance = Math.max(this.dragDistance, Math.hypot(x - this.lastPointerDownX, y - this.lastPointerDownY));
  }
  onTouchUp(e?: any) { (this as any).isDown = false; this.onCheck(); if (e) this.maybeHandleClick(e as MouseEvent); }
  onWheel(e: WheelEvent) {
    const delta = (e as any).deltaY || (e as any).wheelDelta || (e as any).detail;
    this.scroll.target += (delta > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2;
    this.onCheckDebounce();
  }
  maybeHandleClick(e: MouseEvent) {
    const moved = this.dragDistance > 6; // pixels
    this.dragDistance = 0;
    if (moved) return;
    if (!this.medias || this.medias.length === 0) return;

    // Convert pointer to world space
    const rect = this.container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = px / rect.width; // 0..1
    const ny = py / rect.height; // 0..1
    const worldX = (nx - 0.5) * this.viewport.width;
    const worldY = (0.5 - ny) * this.viewport.height; // invert Y

    // Strict hit test: inside any plane bounds (axis-aligned approximation)
    let hitIndex: number | null = null;
    this.medias.forEach((m, i) => {
      const halfW = m.plane.scale.x * 0.5;
      const halfH = m.plane.scale.y * 0.5;
      const minX = m.plane.position.x - halfW;
      const maxX = m.plane.position.x + halfW;
      const minY = m.plane.position.y - halfH;
      const maxY = m.plane.position.y + halfH;
      if (worldX >= minX && worldX <= maxX && worldY >= minY && worldY <= maxY) {
        // Choose the closest in X if multiple
        if (hitIndex == null) hitIndex = i; else {
          const prev = this.medias[hitIndex];
          if (Math.abs(prev.plane.position.x - worldX) > Math.abs(m.plane.position.x - worldX)) hitIndex = i;
        }
      }
    });

    if (hitIndex == null) return; // clicked outside cards

    if (this.onOpenItem && this.baseCount > 0) {
      const baseIndex = hitIndex % this.baseCount;
      const item = this.mediasImages[baseIndex];
      if (item) this.onOpenItem(item);
    }
  }
  onCheck() {
    if (!this.medias || !this.medias[0]) return;
    const width = (this.medias[0] as any).width;
    const itemIndex = Math.round(Math.abs(this.scroll.target) / width);
    const item = width * itemIndex;
    this.scroll.target = this.scroll.target < 0 ? -item : item;
  }
  private applyResponsiveTuning() {
    // Adjust visual knobs based on viewport width for better mobile fit
    const w = this.viewport?.width || 0;
    let spacing = this.defaultSpacingFactor;
    let cardMax = this.defaultCardMaxWidthRatio;
    let baseH = this.defaultBaseHeightRatio;
    let tilt = this.defaultTiltDeg;
    let gap = this.defaultGapRatio;

    if (w <= 420) {
      // very small phones
      cardMax = 0.82;
      baseH = 0.46;
      spacing = 0.18;
      tilt = Math.min(tilt, 2);
      gap = 0.06;
    } else if (w <= 640) {
      // phones
      cardMax = 0.72;
      baseH = 0.48;
      spacing = 0.22;
      tilt = Math.min(tilt, 3);
      gap = 0.07;
    } else if (w <= 900) {
      // tablets
      cardMax = 0.38;
      baseH = 0.52;
      spacing = 0.28;
      tilt = Math.min(tilt, 4);
      gap = 0.08;
    } else {
      // desktop - keep defaults
    }

    const changed = spacing !== this.spacingFactor || cardMax !== this.cardMaxWidthRatio || baseH !== this.baseHeightRatio || tilt !== this.tiltDeg || gap !== this.gapRatio;
    if (!changed) return;

    this.spacingFactor = spacing;
    this.cardMaxWidthRatio = cardMax;
    this.baseHeightRatio = baseH;
    this.tiltDeg = tilt;
    this.gapRatio = gap;

    // apply to each media and recompute sizes
    this.medias.forEach((m) => {
      m.spacingFactor = this.spacingFactor;
      m.cardMaxWidthRatio = this.cardMaxWidthRatio;
      m.baseHeightRatio = this.baseHeightRatio;
      m.tiltRad = degToRad(this.tiltDeg);
      // clamp existing random tilt within new range
      m.tiltBase = Math.max(-m.tiltRad, Math.min(m.tiltBase, m.tiltRad));
      m.gapRatio = this.gapRatio;
      m.fitToImage();
    });
  }
  onResize() {
    this.screen = { width: this.container.clientWidth, height: this.container.clientHeight };
    this.renderer.setSize(this.screen.width, this.screen.height);
    this.camera.perspective({ aspect: this.screen.width / this.screen.height });
    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;
    this.viewport = { width, height };
    this.applyResponsiveTuning();
    if (this.medias) {
      this.medias.forEach((media) => media.onResize({ screen: this.screen, viewport: this.viewport }));
    }
  }
  update() {
    this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease);
    const direction: "left" | "right" = this.scroll.current > this.scroll.last ? "right" : "left";
    if (this.medias) this.medias.forEach((media) => media.update(this.scroll, direction));
    this.renderer.render({ scene: this.scene, camera: this.camera });
    this.scroll.last = this.scroll.current;
    this.raf = window.requestAnimationFrame(this.update.bind(this));
  }
  addEventListeners() {
    this.boundOnResize = this.onResize.bind(this);
    this.boundOnWheel = this.onWheel.bind(this);
    this.boundOnTouchDown = this.onTouchDown.bind(this);
    this.boundOnTouchMove = this.onTouchMove.bind(this);
    this.boundOnTouchUp = this.onTouchUp.bind(this);
    this.boundOnClick = this.maybeHandleClick.bind(this);
    window.addEventListener("resize", this.boundOnResize);
    window.addEventListener("mousewheel", this.boundOnWheel as any);
    window.addEventListener("wheel", this.boundOnWheel as any);
    this.container.addEventListener("mousedown", this.boundOnTouchDown as any);
    window.addEventListener("mousemove", this.boundOnTouchMove as any);
    window.addEventListener("mouseup", this.boundOnTouchUp as any);
    this.container.addEventListener("click", this.boundOnClick as any);
    this.container.addEventListener("touchstart", this.boundOnTouchDown as any, { passive: true } as any);
    window.addEventListener("touchmove", this.boundOnTouchMove as any, { passive: true } as any);
    window.addEventListener("touchend", this.boundOnTouchUp as any);
  }
  destroy() {
    window.cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.boundOnResize);
    window.removeEventListener("mousewheel", this.boundOnWheel as any);
    window.removeEventListener("wheel", this.boundOnWheel as any);
    this.container.removeEventListener("mousedown", this.boundOnTouchDown as any);
    window.removeEventListener("mousemove", this.boundOnTouchMove as any);
    window.removeEventListener("mouseup", this.boundOnTouchUp as any);
    this.container.removeEventListener("click", this.boundOnClick as any);
    this.container.removeEventListener("touchstart", this.boundOnTouchDown as any);
    window.removeEventListener("touchmove", this.boundOnTouchMove as any);
    window.removeEventListener("touchend", this.boundOnTouchUp as any);
    if (this.renderer && this.renderer.gl && this.renderer.gl.canvas.parentNode) {
      (this.renderer.gl.canvas.parentNode as HTMLElement).removeChild(this.renderer.gl.canvas);
    }
  }
}

export default function CircularGallery({
  items,
  bend = 3,
  textColor = "#ffffff",
  borderRadius = 0.05,
  font = "bold 30px Figtree",
  scrollSpeed = 2,
  scrollEase = 0.05,
  spacingFactor = 0.48,
  cardMaxWidthRatio = 0.20,
  baseHeightRatio = 0.54,
  tiltDeg = 4,
  gapRatio = 0.12,
}: GalleryOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [openItem, setOpenItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const app = new App(containerRef.current, { items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase, spacingFactor, cardMaxWidthRatio, baseHeightRatio, tiltDeg, gapRatio, onOpenItem: (item) => setOpenItem(item) });
    return () => { app.destroy(); };
  }, [items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase, spacingFactor, cardMaxWidthRatio, baseHeightRatio, tiltDeg, gapRatio]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenItem(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Lock body scroll when lightbox open
  useEffect(() => {
    if (openItem) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [openItem]);

  return (
    <>
      <div className="circular-gallery" ref={containerRef} />
      {openItem && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4" onClick={() => setOpenItem(null)}>
          <div className="relative max-w-[95vw] max-h-[95vh]" onClick={(e) => e.stopPropagation()}>
            <button aria-label="Close" onClick={() => setOpenItem(null)} className="absolute -top-3 -right-3 bg-white text-black rounded-full w-8 h-8 font-bold">×</button>
            <img src={openItem.image} alt={openItem.text} className="max-w-[95vw] max-h-[90vh] object-contain rounded-md" />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}



