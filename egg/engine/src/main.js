// main.js — loads stories/film, exposes window.render(t) for frame-exact capture.
// URL: /engine/index.html?v=long|short|demir[&w=720&h=1280][&nocap=1][&cover=1]
import * as THREE from 'three';
import { Post } from './post.js';
const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 720), H = +(q.get('h') || 1280), V = q.get('v') || 'short', S = q.get('s') || 'film';
const glc = document.getElementById('gl'), out = document.getElementById('out');
glc.width = W; glc.height = H; out.width = W; out.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const g = out.getContext('2d');
const font = new FontFace('Cap', 'url(/fonts/cap.ttf)'); await font.load(); document.fonts.add(font);
const data = await (await fetch(`/stories/${S}/data_${V}.json`)).json();
const story = await import(`/stories/${S}/story.js`);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1b1f4a');
const cam = new THREE.PerspectiveCamera(34, W / H, .2, 500);
const ctx = { THREE, scene, cam, renderer, W, H, data, variant: V, fps: 24, nocap: q.has('nocap'), cover: q.has('cover'), g };
await story.setup(ctx);
const post = new Post(renderer, W, H);
window.render = (t) => {
  const look = story.frame(t, ctx) || {};
  post.render(scene, cam, look);
  g.drawImage(glc, 0, 0);
  story.overlay(g, t, ctx);
};
window.__meta = { DUR: data.DUR, FPS: 24, NAME: V, W, H };
window.__ready = true;
