import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { loadFont, loadFontTexture } from 'lettra/three';
import type { MSDFFont } from 'lettra';

// Initialize Draco loader pointing to local public/draco
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
dracoLoader.setDecoderConfig({ type: 'wasm' });

// Initialize GLTF loader
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

// Initialize Texture loader
const textureLoader = new THREE.TextureLoader();

// Font asset cache
const fontCache = new Map<string, { font: MSDFFont; map: THREE.Texture }>();

export const FONT_PATHS = {
  display500: {
    json: '/lettra-assets/fonts/roboto-serif-display-500.json',
    map: '/lettra-assets/fonts/compressed/roboto-serif-display-500.webp',
  },
  regular400: {
    json: '/lettra-assets/fonts/roboto-serif-400.json',
    map: '/lettra-assets/fonts/compressed/roboto-serif-400.webp',
  },
  italic400: {
    json: '/lettra-assets/fonts/roboto-serif-italic-400.json',
    map: '/lettra-assets/fonts/compressed/roboto-serif-italic-400.webp',
  },
  text500: {
    json: '/lettra-assets/fonts/roboto-serif-text-500.json',
    map: '/lettra-assets/fonts/compressed/roboto-serif-text-500.webp',
  },
  textItalic500: {
    json: '/lettra-assets/fonts/roboto-serif-text-italic-500.json',
    map: '/lettra-assets/fonts/compressed/roboto-serif-text-italic-500.webp',
  },
};

export async function getLettraFont(key: keyof typeof FONT_PATHS = 'display500') {
  if (fontCache.has(key)) {
    return fontCache.get(key)!;
  }
  const entry = FONT_PATHS[key];
  const [font, map] = await Promise.all([
    loadFont(entry.json),
    loadFontTexture(entry.map),
  ]);
  const result = { font: font as unknown as MSDFFont, map };
  fontCache.set(key, result);
  return result;
}

// GLTF model cache
const modelCache = new Map<string, THREE.Group>();

export function loadGLTF(url: string): Promise<THREE.Group> {
  if (modelCache.has(url)) {
    return Promise.resolve(modelCache.get(url)!.clone());
  }
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        modelCache.set(url, gltf.scene);
        resolve(gltf.scene.clone());
      },
      undefined,
      (err) => reject(err)
    );
  });
}

// Texture cache
const texCache = new Map<string, THREE.Texture>();

export function loadTex(url: string): Promise<THREE.Texture> {
  if (texCache.has(url)) {
    return Promise.resolve(texCache.get(url)!);
  }
  return new Promise((resolve, reject) => {
    textureLoader.load(
      url,
      (tex) => {
        texCache.set(url, tex);
        resolve(tex);
      },
      undefined,
      (err) => reject(err)
    );
  });
}
