import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs';
import * as faceapi from 'face-api.js';

// Singleton AI model manager
class AIModelManager {
  private cocoModel: cocoSsd.ObjectDetection | null = null;
  private loaded = false;
  private loading = false;
  private loadPromise: Promise<void> | null = null;

  async load(onProgress?: (msg: string) => void): Promise<void> {
    if (this.loaded) return;
    if (this.loading && this.loadPromise) return this.loadPromise;

    this.loading = true;
    this.loadPromise = this._doLoad(onProgress);
    await this.loadPromise;
  }

  private async _doLoad(onProgress?: (msg: string) => void) {
    try {
      onProgress?.('Inicializando TensorFlow.js...');
      await tf.ready();

      onProgress?.('Carregando modelo de detecção de objetos...');
      this.cocoModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });

      onProgress?.('Carregando modelo de detecção facial...');
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model/';
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL);

      onProgress?.('Sistema de segurança pronto!');
      this.loaded = true;
    } catch (err) {
      console.error('Error loading AI models:', err);
      throw err;
    } finally {
      this.loading = false;
    }
  }

  isReady() {
    return this.loaded;
  }

  async detectFaces(video: HTMLVideoElement) {
    if (!this.loaded) return [];
    try {
      const results = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.3 }))
        .withFaceLandmarks(true);
      console.log('[Proctoring] Faces detected:', results.length);
      return results;
    } catch (e) {
      console.warn('[Proctoring] Face detection error:', e);
      return [];
    }
  }

  async detectObjects(video: HTMLVideoElement) {
    if (!this.cocoModel) return [];
    try {
      const results = await this.cocoModel.detect(video);
      const interesting = results.filter(r => r.score > 0.3);
      if (interesting.length > 0) {
        console.log('[Proctoring] Objects detected:', interesting.map(r => `${r.class}(${(r.score*100).toFixed(0)}%)`).join(', '));
      }
      return results;
    } catch (e) {
      console.warn('[Proctoring] Object detection error:', e);
      return [];
    }
  }

  isHeadTurned(landmarks: faceapi.FaceLandmarks68): boolean {
    const nose = landmarks.getNose();
    const jaw = landmarks.getJawOutline();
    if (nose.length === 0 || jaw.length < 17) return false;

    const noseTip = nose[3];
    const leftJaw = jaw[0];
    const rightJaw = jaw[16];
    const faceWidth = rightJaw.x - leftJaw.x;
    const noseCenterOffset = noseTip.x - (leftJaw.x + faceWidth / 2);
    const ratio = Math.abs(noseCenterOffset) / faceWidth;
    console.log('[Proctoring] Head turn ratio:', ratio.toFixed(3));
    return ratio > 0.15;
  }
}

export const aiModels = new AIModelManager();
